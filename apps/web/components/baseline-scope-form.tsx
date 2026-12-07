"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { saveAsNewScopeVersion, saveBaselineScope } from "@/app/actions/scope"

type Deliverable = {
  title: string
  notes: string
}

type BaselineScopeFormProps = {
  organizationId: string
  projectId: string
  initialSummary: string
  initialDeliverables: Deliverable[]
  hasClient: boolean
  canEdit: boolean
}

export const BaselineScopeForm = ({
  organizationId,
  projectId,
  initialSummary,
  initialDeliverables,
  hasClient,
  canEdit,
}: BaselineScopeFormProps) => {
  const router = useRouter()
  const [summary, setSummary] = useState(initialSummary)
  const [lines, setLines] = useState<Deliverable[]>(
    initialDeliverables.length > 0
      ? initialDeliverables
      : [{ title: "", notes: "" }]
  )
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"save" | "version" | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  const handleAddLine = () => {
    setLines((prev) => [...prev, { title: "", notes: "" }])
  }

  const handleRemoveLine = (index: number) => {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const handleLineChange = (
    index: number,
    field: keyof Deliverable,
    value: string
  ) => {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line))
    )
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
    if (!canEdit) return
    setError(null)
    setSaved(null)
    setPending("save")

    const result = await saveBaselineScope(buildFormData())
    if (result.error) {
      setError(result.error)
      setPending(null)
      return
    }

    setSaved("Current scope saved (not a new version).")
    setPending(null)
    router.refresh()
  }

  const handleSaveAsNewVersion = async () => {
    if (!canEdit) return
    setError(null)
    setSaved(null)
    setPending("version")

    const result = await saveAsNewScopeVersion(buildFormData())
    if (result.error) {
      setError(result.error)
      setPending(null)
      return
    }

    setSaved(`Version ${result.versionNumber} saved. Old versions stay read-only.`)
    setPending(null)
    router.refresh()
  }

  if (!canEdit) {
    return (
      <p className="text-[13px] text-sf-text-muted">
        Only the workspace owner can edit baseline scope.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {!hasClient ? (
        <p className="rounded-[16px] border border-sf-pending bg-sf-pending-soft px-4 py-2.5 text-[13px] text-sf-pending">
          Link a client on this project before you can save baseline scope.
        </p>
      ) : null}

      <label className="sf-label">
        Description
        <textarea
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          rows={3}
          className="sf-input"
          placeholder="What was agreed in plain words"
          aria-label="Scope description"
        />
      </label>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-[12.5px] font-medium text-sf-text-muted">Deliverables</p>
          <button
            type="button"
            onClick={handleAddLine}
            className="sf-btn sf-btn-secondary text-[12px]"
            aria-label="Add deliverable"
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
                  onChange={(event) =>
                    handleLineChange(index, "title", event.target.value)
                  }
                  className="sf-input"
                  placeholder="Deliverable title"
                  aria-label={`Deliverable ${index + 1} title`}
                />
                <textarea
                  value={line.notes}
                  onChange={(event) =>
                    handleLineChange(index, "notes", event.target.value)
                  }
                  rows={3}
                  className="sf-input"
                  placeholder="Notes — what’s included, what’s not, acceptance criteria"
                  aria-label={`Deliverable ${index + 1} notes`}
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveLine(index)}
                className="sf-btn sf-btn-ghost mt-0.5"
                aria-label={`Remove deliverable ${index + 1}`}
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
          disabled={pending !== null || !hasClient}
          className="sf-btn sf-btn-primary"
        >
          {pending === "save" ? "Saving…" : "Save baseline"}
        </button>
        <button
          type="button"
          onClick={handleSaveAsNewVersion}
          disabled={pending !== null || !hasClient}
          className="sf-btn sf-btn-secondary"
        >
          {pending === "version" ? "Saving version…" : "Save as new version"}
        </button>
      </div>
      <p className="text-[12.5px] text-sf-text-soft">
        Save baseline updates the current agreement. Save as new version freezes a
        snapshot you can open later (read-only).
      </p>
    </form>
  )
}
