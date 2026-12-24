"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import {
  decideScopeChangeRequest,
  submitScopeChangeRequest,
  updateScopeChangeRequest,
} from "@/app/actions/scope"

type ChangeLine = {
  id?: string
  title: string
  notes: string | null
}

export type ChangeRequestItem = {
  id: string
  summary: string
  status: string
  proposed_price: number | null
  decision_reason: string | null
  created_at: string
  lines: ChangeLine[]
}

type ChangeRequestPanelProps = {
  organizationId: string
  projectId: string
  hasClient: boolean
  canManage: boolean
  currency: string
  requests: ChangeRequestItem[]
}

const statusBadge = (status: string) => {
  if (status === "approved") return "sf-badge sf-badge-success"
  if (status === "rejected") return "sf-badge sf-badge-attention"
  if (status === "revisions_requested") return "sf-badge sf-badge-pending"
  return "sf-badge sf-badge-neutral"
}

export const ChangeRequestPanel = ({
  organizationId,
  projectId,
  hasClient,
  canManage,
  currency,
  requests,
}: ChangeRequestPanelProps) => {
  const router = useRouter()
  const [summary, setSummary] = useState("")
  const [proposedPrice, setProposedPrice] = useState("")
  const [lines, setLines] = useState<ChangeLine[]>([{ title: "", notes: "" }])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [reasonById, setReasonById] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleAddLine = () => {
    setLines((prev) => [...prev, { title: "", notes: "" }])
  }

  const handleRemoveLine = (index: number) => {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)))
  }

  const handleLineChange = (
    index: number,
    field: "title" | "notes",
    value: string
  ) => {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, [field]: value } : line))
    )
  }

  const buildFormData = (requestId?: string) => {
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("summary", summary)
    formData.set("proposed_price", proposedPrice)
    if (requestId) formData.set("change_request_id", requestId)
    lines.forEach((line) => {
      formData.append("deliverable_title", line.title)
      formData.append("deliverable_notes", line.notes || "")
    })
    return formData
  }

  const handleStartEdit = (request: ChangeRequestItem) => {
    setEditingId(request.id)
    setSummary(request.summary)
    setProposedPrice(
      request.proposed_price != null ? String(request.proposed_price) : ""
    )
    setLines(
      request.lines.length > 0
        ? request.lines.map((line) => ({
            title: line.title,
            notes: line.notes || "",
          }))
        : [{ title: "", notes: "" }]
    )
    setError(null)
    setMessage(null)
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setSummary("")
    setProposedPrice("")
    setLines([{ title: "", notes: "" }])
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setError(null)
    setMessage(null)
    setPending(true)

    const result = editingId
      ? await updateScopeChangeRequest(buildFormData(editingId))
      : await submitScopeChangeRequest(buildFormData())

    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(editingId ? "Change request updated." : "Change request submitted.")
    handleCancelEdit()
    setPending(false)
    router.refresh()
  }

  const handleDecide = async (
    requestId: string,
    decision: "approved" | "rejected" | "revisions_requested"
  ) => {
    if (!canManage) return
    setError(null)
    setMessage(null)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("change_request_id", requestId)
    formData.set("decision", decision)
    formData.set("decision_reason", reasonById[requestId] || "")

    const result = await decideScopeChangeRequest(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(
      decision === "approved"
        ? "Approved. Baseline scope and price updated when applicable."
        : decision === "rejected"
          ? "Rejected."
          : "Asked for revisions."
    )
    setPending(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      {canManage ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!hasClient ? (
            <p className="rounded-[14px] border border-sf-pending bg-sf-pending-soft px-4 py-2.5 text-[13px] text-sf-pending">
              Link a client before submitting a change request.
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-sf-text">
              {editingId ? "Edit change request" : "New change request"}
            </p>
            {editingId ? (
              <button
                type="button"
                className="sf-btn sf-btn-ghost text-[12px]"
                onClick={handleCancelEdit}
              >
                Cancel edit
              </button>
            ) : null}
          </div>

          <label className="sf-label">
            What changed and why?
            <textarea
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              rows={3}
              className="sf-input"
              placeholder="Describe the requested change"
              aria-label="Change request description"
            />
          </label>

          <label className="sf-label">
            Proposed project price ({currency})
            <input
              value={proposedPrice}
              onChange={(event) => setProposedPrice(event.target.value)}
              type="number"
              min="0"
              step="0.01"
              className="sf-input"
              placeholder="Optional. Applied only on approve."
              aria-label="Proposed project price"
            />
            <span className="text-[11.5px] font-normal text-sf-text-soft">
              Does not change the agreed total until Approve.
            </span>
          </label>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-medium text-sf-text-muted">
                Proposed deliverable changes
              </p>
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
                className="rounded-[14px] border border-sf-border bg-sf-surface-muted p-3"
              >
                <div className="flex items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <input
                      value={line.title}
                      onChange={(event) =>
                        handleLineChange(index, "title", event.target.value)
                      }
                      className="sf-input"
                      placeholder="Change line title"
                      aria-label={`Change line ${index + 1} title`}
                    />
                    <textarea
                      value={line.notes || ""}
                      onChange={(event) =>
                        handleLineChange(index, "notes", event.target.value)
                      }
                      rows={2}
                      className="sf-input"
                      placeholder="Notes"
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

          <button
            type="submit"
            disabled={pending || !hasClient}
            className="sf-btn sf-btn-primary self-start"
          >
            {pending
              ? "Saving…"
              : editingId
                ? "Save edits"
                : "Submit change request"}
          </button>
        </form>
      ) : (
        <p className="text-[13px] text-sf-text-muted">
          Only the workspace owner can manage change requests in this beta.
        </p>
      )}

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-[13px] font-medium text-sf-success" role="status">
          {message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <div>
          <p className="text-[13px] font-semibold text-sf-text">Request queue</p>
          <p className="mt-1 text-[12.5px] text-sf-text-muted">
            Approve / Reject appear on each open request after you submit one above.
          </p>
        </div>
        {requests.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-sf-border-strong bg-sf-surface-muted px-4 py-5">
            <p className="text-[14px] font-semibold text-sf-text">
              Nothing to approve yet
            </p>
            <p className="mt-1 text-[13px] text-sf-text-muted">
              Fill the form above (description + at least one line + optional proposed
              price), click <span className="font-semibold">Submit change request</span>,
              then use Approve / Reject on the card that appears here.
            </p>
          </div>
        ) : (
          requests.map((request) => {
            const editable =
              canManage &&
              ["submitted", "revisions_requested"].includes(request.status)
            return (
              <article
                key={request.id}
                className={
                  editable
                    ? "rounded-[16px] border-2 border-sf-shell bg-white px-4 py-4 shadow-[0_8px_24px_rgba(23,23,23,0.06)]"
                    : "rounded-[16px] border border-sf-border bg-white px-4 py-4"
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={statusBadge(request.status)}>
                    {request.status.replaceAll("_", " ")}
                  </span>
                  <span className="text-[12px] text-sf-text-soft">
                    {new Date(request.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-3 text-[14px] leading-6 text-sf-text">
                  {request.summary}
                </p>
                {request.proposed_price != null ? (
                  <p className="mt-2 text-[13px] text-sf-text-muted">
                    Proposed price: {currency} {request.proposed_price}
                  </p>
                ) : null}
                <ul className="mt-3 space-y-2">
                  {request.lines.map((line, index) => (
                    <li key={`${request.id}-${index}`} className="text-[13.5px] text-sf-text">
                      <span className="font-medium">{line.title}</span>
                      {line.notes ? (
                        <span className="mt-0.5 block text-[12.5px] text-sf-text-muted">
                          {line.notes}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {request.decision_reason ? (
                  <p className="mt-3 rounded-[12px] bg-sf-surface-muted px-3 py-2 text-[12.5px] text-sf-text-muted">
                    Reason: {request.decision_reason}
                  </p>
                ) : null}

                {editable ? (
                  <div className="mt-4 flex flex-col gap-3 rounded-[14px] border border-sf-accent bg-sf-accent-soft/60 p-4">
                    <p className="text-[13px] font-semibold text-sf-text">
                      Decide this request
                    </p>
                    <label className="sf-label">
                      Decision reason
                      <textarea
                        value={reasonById[request.id] || ""}
                        onChange={(event) =>
                          setReasonById((prev) => ({
                            ...prev,
                            [request.id]: event.target.value,
                          }))
                        }
                        rows={2}
                        className="sf-input"
                        placeholder="Required for reject or ask to revise. Optional for approve."
                        aria-label={`Decision reason for ${request.id}`}
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="sf-btn sf-btn-primary"
                        disabled={pending}
                        onClick={() => handleDecide(request.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="sf-btn sf-btn-secondary"
                        disabled={pending}
                        onClick={() =>
                          handleDecide(request.id, "revisions_requested")
                        }
                      >
                        Ask to revise
                      </button>
                      <button
                        type="button"
                        className="sf-btn sf-btn-secondary"
                        disabled={pending}
                        onClick={() => handleDecide(request.id, "rejected")}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="sf-btn sf-btn-ghost"
                        disabled={pending}
                        onClick={() => handleStartEdit(request)}
                      >
                        Edit request
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-[12.5px] text-sf-text-soft">
                    This request is already decided, so Approve / Reject are hidden.
                  </p>
                )}
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
