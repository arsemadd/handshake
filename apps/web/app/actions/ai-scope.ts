"use server"

import { createClient } from "@/lib/supabase/server"

export type ScopeDraftLine = {
  title: string
  notes: string
}

type DraftResult =
  | { error: string; deliverables?: undefined }
  | { error: null; deliverables: ScopeDraftLine[] }

const SYSTEM_PROMPT =
  'Draft 1 to 6 project deliverables from the notes. Return JSON only: {"deliverables":[{"title":"Booking page","notes":"Amharic copy included. No payment gateway."}]}. title and notes must be short strings. No price, invoice, payment amount, or extra keys.'

const RETRY_PROMPT =
  'Return JSON only: {"deliverables":[{"title":"...","notes":"..."}]}. Short titles. Short notes. No other keys.'

const assertOwner = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "You must be signed in." }
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!membership) {
    return { error: "You do not belong to this workspace." }
  }

  if (membership.role !== "owner") {
    return { error: "Only the workspace owner can draft scope." }
  }

  return { error: null }
}

const extractJsonObject = (raw: string) => {
  const trimmed = raw.trim().replace(/^```json\s*/i, "").replace(/```$/i, "")
  const objectStart = trimmed.indexOf("{")
  const arrayStart = trimmed.indexOf("[")
  const start =
    objectStart === -1
      ? arrayStart
      : arrayStart === -1
        ? objectStart
        : Math.min(objectStart, arrayStart)
  if (start === -1) return trimmed

  const opener = trimmed[start]
  const closer = opener === "[" ? "]" : "}"
  const end = trimmed.lastIndexOf(closer)
  if (end === -1 || end <= start) return trimmed.slice(start)
  return trimmed.slice(start, end + 1)
}

const asText = (value: unknown): string => {
  if (typeof value === "string") return value.trim()
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }
  if (Array.isArray(value)) {
    return value.map(asText).filter(Boolean).join(" ")
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    return asText(
      record.notes ||
        record.note ||
        record.text ||
        record.description ||
        record.details ||
        ""
    )
  }
  return ""
}

const toLine = (value: unknown): ScopeDraftLine | null => {
  if (typeof value === "string") {
    const title = value.trim()
    return title ? { title, notes: "" } : null
  }
  if (!value || typeof value !== "object") return null

  const record = value as Record<string, unknown>
  const title = asText(
    record.title || record.name || record.deliverable || record.item || record.label
  )
  if (!title) return null

  return {
    title,
    notes: asText(
      record.notes || record.note || record.description || record.details || ""
    ),
  }
}

const uniqueLines = (lines: ScopeDraftLine[]) => {
  const seen = new Set<string>()
  return lines.filter((line) => {
    const key = line.title.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const linesFromUnknown = (value: unknown): ScopeDraftLine[] => {
  if (Array.isArray(value)) {
    return uniqueLines(
      value.map(toLine).filter((line): line is ScopeDraftLine => Boolean(line))
    )
  }
  if (!value || typeof value !== "object") return []

  const record = value as Record<string, unknown>
  const buckets = [
    record.deliverables,
    record.deliverable,
    record.items,
    record.lines,
    record.tasks,
    record.scope,
  ]

  for (const bucket of buckets) {
    const lines = linesFromUnknown(bucket)
    if (lines.length > 0) return lines
  }

  const single = toLine(record)
  return single ? [single] : []
}

const parseLooseTitles = (raw: string): ScopeDraftLine[] | null => {
  const titles = [...raw.matchAll(/"title"\s*:\s*"((?:\\.|[^"\\])*)"/gi)]
    .map((match) => match[1].replace(/\\"/g, '"').trim())
    .filter(Boolean)

  if (titles.length === 0) return null

  return uniqueLines(titles.slice(0, 20).map((title) => ({ title, notes: "" })))
}

const parseDraftJson = (raw: string): ScopeDraftLine[] | null => {
  const extracted = extractJsonObject(raw)
  const attempts = [extracted, extracted.replace(/,\s*([}\]])/g, "$1")]

  for (const attempt of attempts) {
    try {
      const lines = linesFromUnknown(JSON.parse(attempt))
      if (lines.length > 0) return lines.slice(0, 20)
    } catch {
      // Try the next repair, then a title scrape.
    }
  }

  return parseLooseTitles(raw)
}

const askOllama = async (notes: string, systemPrompt: string) => {
  const baseUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434"
  const model = process.env.OLLAMA_MODEL || "tinyllama"

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(90000),
    body: JSON.stringify({
      model,
      stream: false,
      format: "json",
      options: {
        temperature: 0.1,
        num_predict: 700,
      },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: notes },
      ],
    }),
  })

  const payload = (await response.json()) as {
    error?: string
    message?: { content?: string }
  }

  return {
    ok: response.ok,
    content: payload.message?.content || "",
    error: payload.error || null,
  }
}

const draftWithOllama = async (notes: string): Promise<DraftResult> => {
  try {
    const first = await askOllama(notes, SYSTEM_PROMPT)
    let deliverables = first.ok ? parseDraftJson(first.content) : null

    if (!deliverables) {
      const retry = await askOllama(
        `${notes}\n\n${RETRY_PROMPT}`,
        RETRY_PROMPT
      )
      deliverables = retry.ok ? parseDraftJson(retry.content) : null
    }

    if (!deliverables) {
      return {
        error:
          "Local AI returned an unusable draft. Your saved agreement was not changed.",
      }
    }

    return { error: null, deliverables }
  } catch {
    return {
      error:
        "Local AI is not running. Start Ollama, then try again. Your saved agreement was not changed.",
    }
  }
}

export const draftScopeFromNotes = async (
  formData: FormData
): Promise<DraftResult> => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const notes = String(formData.get("notes") || "").trim()

  if (!orgId || !projectId) {
    return { error: "Missing project." }
  }
  if (notes.length < 20) {
    return { error: "Paste at least a short paragraph of notes." }
  }
  if (notes.length > 8000) {
    return { error: "Notes are too long. Keep them under 8,000 characters." }
  }

  const access = await assertOwner(orgId)
  if (access.error) return { error: access.error }

  // Day 18: free local model only. Do not call paid OpenAI.
  return draftWithOllama(notes)
}
