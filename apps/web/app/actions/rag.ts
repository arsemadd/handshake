"use server"

import { revalidatePath } from "next/cache"
import { extractText } from "unpdf"
import { createClient } from "@/lib/supabase/server"
import {
  asNumberVector,
  chunkText,
  cosineSimilarity,
  embedText,
  isBalanceQuestion,
  isRelevantChunk,
  keywordHit,
  quoteContainsAskedFact,
} from "@/lib/rag"

export type ProjectFileItem = {
  id: string
  title: string
  source_kind: string
  original_filename: string | null
  created_at: string
}

export type RagSource = {
  fileId: string
  fileTitle: string
  chunkIndex: number
  quote: string
  score: number
}

type AskResult =
  | { error: string; answer?: undefined; sources?: undefined }
  | { error: null; answer: string; sources: RagSource[] }

const MAX_FILE_BYTES = 2 * 1024 * 1024

const assertMember = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { supabase, user: null, error: "You must be signed in." }
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!membership) {
    return { supabase, user, error: "You do not belong to this workspace." }
  }

  return { supabase, user, error: null }
}

const extractUploadedText = async (file: File) => {
  const name = file.name.toLowerCase()
  const bytes = new Uint8Array(await file.arrayBuffer())

  if (name.endsWith(".txt")) {
    return {
      sourceKind: "txt" as const,
      text: new TextDecoder().decode(bytes),
    }
  }

  if (name.endsWith(".pdf")) {
    const extracted = await extractText(bytes, { mergePages: true })
    const text = Array.isArray(extracted.text)
      ? extracted.text.join("\n\n")
      : String(extracted.text || "")
    return { sourceKind: "pdf" as const, text }
  }

  return { sourceKind: null, text: "" }
}

export const addProjectFile = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const pasted = String(formData.get("pasted_text") || "").trim()
  const titleInput = String(formData.get("title") || "").trim()
  const upload = formData.get("file")

  if (!orgId || !projectId) {
    return { error: "Missing project." }
  }

  const access = await assertMember(orgId)
  if (access.error || !access.user) return { error: access.error }

  const { data: project } = await access.supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) {
    return { error: "Project not found." }
  }

  let sourceKind: "paste" | "txt" | "pdf" = "paste"
  let extractedText = pasted
  let originalFilename: string | null = null
  let title = titleInput

  if (upload instanceof File && upload.size > 0) {
    if (upload.size > MAX_FILE_BYTES) {
      return { error: "File is too large. Keep it under 2 MB." }
    }
    try {
      const extracted = await extractUploadedText(upload)
      if (!extracted.sourceKind) {
        return { error: "Use a .txt or .pdf file, or paste text." }
      }
      sourceKind = extracted.sourceKind
      extractedText = extracted.text.trim()
      originalFilename = upload.name
      if (!title) title = upload.name
    } catch {
      return { error: "Could not read that file. Try paste text or a simpler PDF." }
    }
  }

  if (extractedText.length < 20) {
    return { error: "Add at least a short paragraph of proposal text." }
  }
  if (extractedText.length > 20000) {
    return { error: "Text is too long. Keep it under 20,000 characters." }
  }
  if (!title) title = "Pasted proposal"

  const chunks = chunkText(extractedText)
  if (chunks.length === 0) {
    return { error: "No readable text found in that file." }
  }

  let vectors: number[][] = []
  try {
    for (const chunk of chunks) {
      vectors.push(await embedText(chunk))
    }
  } catch {
    return {
      error:
        "Local embeddings are not running. Start Ollama with nomic-embed-text, then try again.",
    }
  }

  const { data: fileRow, error: fileError } = await access.supabase
    .from("project_files")
    .insert({
      organization_id: orgId,
      project_id: projectId,
      title,
      source_kind: sourceKind,
      original_filename: originalFilename,
      extracted_text: extractedText,
      created_by: access.user.id,
    })
    .select("id")
    .single()

  if (fileError || !fileRow) {
    return {
      error:
        fileError?.message?.toLowerCase().includes("does not exist") ||
        fileError?.message?.toLowerCase().includes("schema cache") ||
        fileError?.code === "42P01" ||
        fileError?.code === "PGRST205"
          ? "Run supabase/migrations/20261222_project_rag.sql, then try again."
          : fileError?.message || "Could not save the file.",
    }
  }

  const { error: chunkError } = await access.supabase
    .from("project_file_chunks")
    .insert(
      chunks.map((content, index) => ({
        organization_id: orgId,
        project_id: projectId,
        file_id: fileRow.id,
        chunk_index: index,
        content,
        embedding: vectors[index],
      }))
    )

  if (chunkError) {
    await access.supabase.from("project_files").delete().eq("id", fileRow.id)
    return { error: chunkError.message || "Could not save file chunks." }
  }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  return { error: null }
}

export const deleteProjectFile = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const fileId = String(formData.get("file_id") || "")

  if (!orgId || !projectId || !fileId) {
    return { error: "Missing file." }
  }

  const access = await assertMember(orgId)
  if (access.error) return { error: access.error }

  const { error } = await access.supabase
    .from("project_files")
    .delete()
    .eq("id", fileId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)

  if (error) return { error: error.message || "Could not delete the file." }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  return { error: null }
}

export const askProjectFiles = async (formData: FormData): Promise<AskResult> => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const question = String(formData.get("question") || "").trim()

  if (!orgId || !projectId) {
    return { error: "Missing project." }
  }
  if (question.length < 8) {
    return { error: "Ask a short question about this project's files." }
  }

  const access = await assertMember(orgId)
  if (access.error) return { error: access.error }

  if (isBalanceQuestion(question)) {
    return {
      error: null,
      answer:
        "Money totals stay on Invoices. RAG can only quote money text written in this project's files.",
      sources: [],
    }
  }

  const { data: chunkRows, error: chunkError } = await access.supabase
    .from("project_file_chunks")
    .select("id, content, embedding, chunk_index, file_id, project_files(title)")
    .eq("organization_id", orgId)
    .eq("project_id", projectId)

  if (chunkError) {
    return {
      error:
        chunkError.message?.toLowerCase().includes("does not exist") ||
        chunkError.message?.toLowerCase().includes("schema cache") ||
        chunkError.code === "42P01" ||
        chunkError.code === "PGRST205"
          ? "Run supabase/migrations/20261222_project_rag.sql, then try again."
          : chunkError.message || "Could not search project files.",
    }
  }

  if (!chunkRows || chunkRows.length === 0) {
    return {
      error: null,
      answer: "Not enough information. Add a proposal file to this project first.",
      sources: [],
    }
  }

  let queryVector: number[] = []
  try {
    queryVector = await embedText(question)
  } catch {
    return {
      error:
        "Local embeddings are not running. Start Ollama with nomic-embed-text, then try again.",
    }
  }

  const ranked = chunkRows
    .map((row) => {
      const fileValue = row.project_files as
        | { title: string }
        | { title: string }[]
        | null
      const file = Array.isArray(fileValue) ? fileValue[0] : fileValue
      const score = cosineSimilarity(queryVector, asNumberVector(row.embedding))
      return {
        fileId: String(row.file_id),
        fileTitle: file?.title || "Project file",
        chunkIndex: Number(row.chunk_index) || 0,
        quote: String(row.content || ""),
        score,
        keyword: keywordHit(question, String(row.content || "")),
      }
    })
    .filter(
      (row) =>
        isRelevantChunk(row.score, row.keyword) &&
        quoteContainsAskedFact(question, row.quote)
    )
    .sort((left, right) => right.score - left.score)
    .slice(0, 4)

  if (ranked.length === 0) {
    return {
      error: null,
      answer: "Not enough information.",
      sources: [],
    }
  }

  const sources: RagSource[] = ranked.map((row) => ({
    fileId: row.fileId,
    fileTitle: row.fileTitle,
    chunkIndex: row.chunkIndex,
    quote: row.quote,
    score: Number(row.score.toFixed(3)),
  }))

  const uniqueFiles = [...new Set(sources.map((source) => source.fileId))]
  const answer =
    uniqueFiles.length > 1
      ? "Two or more files in this project match. Both sources are shown. RAG does not pick a winner."
      : `Found in ${sources[0].fileTitle}.`

  return { error: null, answer, sources }
}
