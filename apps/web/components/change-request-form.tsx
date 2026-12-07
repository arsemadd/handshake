"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { submitScopeChangeRequest } from "@/app/actions/scope"

type ChangeLine = {
  title: string
  notes: string
}

type ChangeRequestFormProps = {
  organizationId: string
  projectId: string
  hasClient: boolean
  canSubmit: boolean
  initialSummary?: string
  initialLines?: ChangeLine[]
}

export const ChangeRequestForm = ({
  organizationId,
  projectId,
  hasClient,
  canSubmit,
  initialSummary = "",
  initialLines = [],
}: ChangeRequestFormProps) => {
  const router = useRouter()
  const [summary, setSummary] = useState(initialSummary)
  const [lines, setLines] = useState<ChangeLine[]>(
    initialLines.length > 0 ? initialLines : [{ title: "", notes: "" }]
  )
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)

  const handleAddLine = () => {
    setLines((prev) => [...prev, { title: "", notes: "" }])
  }

  const handleRemoveLine = (index: number) => {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const handleLineChange = (index: number, field: keyof ChangeLine, value: string) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, [field]: value } : line)))
  }

  const buildFormData = () => {
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("summary", summary)
    lines.forEach((line) => {
      formData.append("deliverable_title", line.title)
      formData.append("deliverable_notes", line.notes)
    })
    return formData
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return
    setError(null)
    setSaved(null)
    setPending(true)

    const result = await submitScopeChangeRequest(buildFormData())
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setSaved(`Change request submitted (ID: ${result.changeRequestId}).`)
    setPending(false)
    router.refresh()
  }

  if (!canSubmit) {
    return (
      <p className="text-[13px] text-sf-text-muted">
        Only the workspace owner can submit change requests.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {!hasClient ? (
        <p className="rounded-[16px] border border-sf-pending bg-sf-pending-soft px-4 py-2.5 text-[13px] text-sf-pending">
          Link a client on this project before you can submit a change request.
        </p>
      ) : null}

      <label className="sf-label">
        What changed and why?
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          rows={3}
          className="sf-input"
          placeholder="Describe the requested change in plain words"
          aria-label="Change request description"
        />
      </label>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-[12.5px] font-medium text-sf-text-muted">Proposed deliverable changes</p>
          <button
            type="button"
            onClick={handleAddLine}
            className="sf-btn sf-btn-secondary text-[12px]"
            aria-label="Add change line"
          >
            <Plus size={14} strokeWidth={1.75} aria-hidden />
            Add line
          </button>
        </div>

        {lines.map((line, index) => (
          <div
            key={`line-${index}`}
            className="rounded-[16px] border border-sf-border bg-white/55 p-4"
          >
            <div className="flex items-start gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <input
                  value={line.title}
                  onChange={(event) => handleLineChange(index, "title", event.target.value)}
                  className="sf-input"
                  placeholder="Change line title"
                  aria-label={`Change line ${index + 1} title`}
                />
                <textarea
                  value={line.notes}
                  onChange={(event) => handleLineChange(index, "notes", event.target.value)}
                  rows={3}
                  className="sf-input"
                  placeholder="Notes — scope impact, what’s included, what’s not"
                  aria-label={`Change line ${index + 1} notes`}
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveLine(index)}
                className="sf-btn sf-btn-ghost mt-0.5"
                aria-label={`Remove change line ${index + 1}`}
                disabled={lines.length <= 1}
              >
                <Trash2 size={14} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          </div>
        ))}
      </div>

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="text-[13px] font-medium text-sf-success" role="status">
          {saved}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending || !hasClient}
          className="sf-btn sf-btn-primary"
        >
          {pending ? "Submitting…" : "Submit change request"}
        </button>
      </div>

      <p className="text-[12.5px] text-sf-text-soft">
        This beta captures the request. Approval workflow comes later.
      </p>
    </form>
  )
}

