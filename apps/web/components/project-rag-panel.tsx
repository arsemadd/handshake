"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  addProjectFile,
  askProjectFiles,
  deleteProjectFile,
  type ProjectFileItem,
  type RagSource,
} from "@/app/actions/rag"
import {
  SIMULATED_HABESHA_CONFLICT,
  SIMULATED_HABESHA_PROPOSAL,
} from "@/lib/rag"

type ProjectRagPanelProps = {
  organizationId: string
  projectId: string
  canManage: boolean
  files: ProjectFileItem[]
}

export const ProjectRagPanel = ({
  organizationId,
  projectId,
  canManage,
  files,
}: ProjectRagPanelProps) => {
  const router = useRouter()
  const [title, setTitle] = useState("Simulated Habesha proposal")
  const [pastedText, setPastedText] = useState("")
  const [question, setQuestion] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"save" | "ask" | "delete" | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)
  const [sources, setSources] = useState<RagSource[]>([])

  const handleLoadSimulated = (kind: "proposal" | "conflict") => {
    if (kind === "proposal") {
      setTitle("Simulated Habesha proposal")
      setPastedText(SIMULATED_HABESHA_PROPOSAL)
      return
    }
    setTitle("Simulated Habesha revised note")
    setPastedText(SIMULATED_HABESHA_CONFLICT)
  }

  const handleSaveFile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setError(null)
    setPending("save")

    const form = event.currentTarget
    const formData = new FormData(form)
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("title", title)
    formData.set("pasted_text", pastedText)

    const result = await addProjectFile(formData)
    if (result.error) {
      setError(result.error)
      setPending(null)
      return
    }

    setPastedText("")
    setPending(null)
    router.refresh()
  }

  const handleDelete = async (fileId: string) => {
    if (!canManage) return
    setError(null)
    setPending("delete")
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("file_id", fileId)
    const result = await deleteProjectFile(formData)
    if (result.error) {
      setError(result.error)
      setPending(null)
      return
    }
    setPending(null)
    router.refresh()
  }

  const handleAsk = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setAnswer(null)
    setSources([])
    setPending("ask")

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("question", question)

    const result = await askProjectFiles(formData)
    if (result.error) {
      setError(result.error)
      setPending(null)
      return
    }

    setAnswer(result.answer || "Not enough information.")
    setSources(result.sources || [])
    setPending(null)
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-sf-text-muted">
        Look up this project&apos;s files first, then answer with a source. Search
        stays on this project. Fake / simulated files only.
      </p>

      {canManage ? (
        <form onSubmit={handleSaveFile} className="flex flex-col gap-3">
          <label className="sf-label">
            File title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="sf-input"
              aria-label="Project file title"
            />
          </label>
          <label className="sf-label">
            Paste proposal text
            <textarea
              value={pastedText}
              onChange={(event) => setPastedText(event.target.value)}
              rows={6}
              className="sf-input"
              placeholder="Paste a fake proposal. Or upload a .txt / .pdf below."
              aria-label="Paste proposal text"
            />
          </label>
          <label className="sf-label">
            Or upload .txt / .pdf
            <input
              type="file"
              name="file"
              accept=".txt,.pdf,text/plain,application/pdf"
              className="sf-input"
              aria-label="Upload proposal file"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="sf-btn sf-btn-secondary"
              onClick={() => handleLoadSimulated("proposal")}
            >
              Load simulated proposal
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-secondary"
              onClick={() => handleLoadSimulated("conflict")}
            >
              Load simulated conflicting note
            </button>
            <button
              type="submit"
              className="sf-btn sf-btn-primary"
              disabled={pending !== null}
            >
              {pending === "save" ? "Saving…" : "Save file"}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-[13px] text-sf-text-muted">
          Workspace members can add files and ask questions.
        </p>
      )}

      <div>
        <p className="text-[12.5px] font-medium text-sf-text-muted">Saved files</p>
        {files.length === 0 ? (
          <p className="mt-2 text-[13px] text-sf-text-soft">
            No files yet. Add a simulated proposal first.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-3 rounded-[14px] border border-sf-border bg-sf-surface-muted px-3 py-2.5"
              >
                <div>
                  <p className="text-[13px] font-semibold text-sf-text">{file.title}</p>
                  <p className="text-[12px] text-sf-text-soft">
                    {file.source_kind}
                    {file.original_filename ? ` · ${file.original_filename}` : ""}
                  </p>
                </div>
                {canManage ? (
                  <button
                    type="button"
                    className="sf-btn sf-btn-ghost"
                    disabled={pending !== null}
                    onClick={() => handleDelete(file.id)}
                    aria-label={`Delete ${file.title}`}
                  >
                    Delete
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleAsk} className="flex flex-col gap-3">
        <label className="sf-label">
          Ask this project
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="sf-input"
            placeholder="Example: Is Amharic copy in the proposal?"
            aria-label="Question about project files"
          />
        </label>
        <button
          type="submit"
          className="sf-btn sf-btn-primary self-start"
          disabled={pending !== null}
        >
          {pending === "ask" ? "Searching…" : "Ask with sources"}
        </button>
      </form>

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}
      {answer ? (
        <div className="rounded-[16px] border border-sf-border bg-sf-surface-muted px-4 py-4">
          <p className="text-[13px] font-semibold text-sf-text" role="status">
            {answer}
          </p>
          {sources.length > 0 ? (
            <ul className="mt-3 flex flex-col gap-3">
              {sources.map((source) => (
                <li
                  key={`${source.fileId}-${source.chunkIndex}`}
                  className="rounded-[12px] border border-sf-border bg-white px-3 py-3"
                >
                  <p className="text-[12px] font-semibold text-sf-text-muted">
                    Source: {source.fileTitle} · chunk {source.chunkIndex + 1}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[13px] text-sf-text">
                    {source.quote}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
