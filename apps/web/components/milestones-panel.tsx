"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  createMilestone,
  deleteMilestone,
  sendMilestoneForReview,
  updateMilestone,
} from "@/app/actions/milestones"

export type MilestoneItem = {
  id: string
  title: string
  notes: string | null
  due_date: string | null
  scope_deliverable_id: string | null
  status: string
  decision_reason: string | null
  decided_by_email: string | null
  created_at: string
}

type DeliverableOption = {
  id: string
  title: string
}

type MilestonesPanelProps = {
  organizationId: string
  projectId: string
  hasClient: boolean
  canManage: boolean
  milestones: MilestoneItem[]
  deliverables: DeliverableOption[]
}

const statusBadge = (status: string) => {
  if (status === "accepted") return "sf-badge sf-badge-success"
  if (status === "rejected") return "sf-badge sf-badge-attention"
  if (status === "in_review") return "sf-badge sf-badge-pending"
  return "sf-badge sf-badge-neutral"
}

export const MilestonesPanel = ({
  organizationId,
  projectId,
  hasClient,
  canManage,
  milestones,
  deliverables,
}: MilestonesPanelProps) => {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [notes, setNotes] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [deliverableId, setDeliverableId] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleResetForm = () => {
    setEditingId(null)
    setTitle("")
    setNotes("")
    setDueDate("")
    setDeliverableId("")
  }

  const handleStartEdit = (milestone: MilestoneItem) => {
    setEditingId(milestone.id)
    setTitle(milestone.title)
    setNotes(milestone.notes || "")
    setDueDate(milestone.due_date || "")
    setDeliverableId(milestone.scope_deliverable_id || "")
    setError(null)
    setMessage(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setError(null)
    setMessage(null)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("title", title)
    formData.set("notes", notes)
    formData.set("due_date", dueDate)
    formData.set("scope_deliverable_id", deliverableId)
    if (editingId) formData.set("milestone_id", editingId)

    const result = editingId
      ? await updateMilestone(formData)
      : await createMilestone(formData)

    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(editingId ? "Milestone updated." : "Milestone added.")
    handleResetForm()
    setPending(false)
    router.refresh()
  }

  const handleSendReview = async (milestoneId: string) => {
    setError(null)
    setMessage(null)
    setPending(true)
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("milestone_id", milestoneId)
    const result = await sendMilestoneForReview(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }
    setMessage("Sent for client review.")
    setPending(false)
    router.refresh()
  }

  const handleDelete = async (milestoneId: string) => {
    setError(null)
    setMessage(null)
    setPending(true)
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("milestone_id", milestoneId)
    const result = await deleteMilestone(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }
    setMessage("Milestone removed.")
    setPending(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      {canManage ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {!hasClient ? (
            <p className="rounded-[14px] border border-sf-pending bg-sf-pending-soft px-4 py-2.5 text-[13px] text-sf-pending">
              Link a client before adding milestones.
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-semibold text-sf-text">
              {editingId ? "Edit milestone" : "New milestone"}
            </p>
            {editingId ? (
              <button
                type="button"
                className="sf-btn sf-btn-ghost text-[12px]"
                onClick={handleResetForm}
              >
                Cancel edit
              </button>
            ) : null}
          </div>

          <label className="sf-label">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="sf-input"
              placeholder="Homepage draft"
              aria-label="Milestone title"
              required
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="sf-label">
              Due date
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="sf-input"
                aria-label="Milestone due date"
              />
            </label>
            <label className="sf-label">
              Linked deliverable
              <select
                value={deliverableId}
                onChange={(event) => setDeliverableId(event.target.value)}
                className="sf-input"
                aria-label="Linked deliverable"
              >
                <option value="">None</option>
                {deliverables.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="sf-label">
            Short note
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              className="sf-input"
              placeholder="What the client should review"
              aria-label="Milestone note"
            />
          </label>

          <button
            type="submit"
            disabled={pending || !hasClient}
            className="sf-btn sf-btn-primary self-start"
          >
            {pending ? "Saving…" : editingId ? "Save milestone" : "Add milestone"}
          </button>
        </form>
      ) : (
        <p className="text-[13px] text-sf-text-muted">
          Workspace members can manage milestones in this beta.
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
        <p className="text-[13px] font-semibold text-sf-text">Delivery list</p>
        {milestones.length === 0 ? (
          <p className="text-[13px] text-sf-text-soft">No milestones yet.</p>
        ) : (
          milestones.map((milestone) => {
            const editable =
              canManage && ["todo", "rejected"].includes(milestone.status)
            const linked = deliverables.find(
              (item) => item.id === milestone.scope_deliverable_id
            )
            return (
              <article
                key={milestone.id}
                className="rounded-[16px] border border-sf-border bg-white px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={statusBadge(milestone.status)}>
                    {milestone.status.replaceAll("_", " ")}
                  </span>
                  <span className="text-[12px] text-sf-text-soft">
                    {milestone.due_date
                      ? `Due ${new Date(milestone.due_date).toLocaleDateString()}`
                      : "No due date"}
                  </span>
                </div>
                <p className="mt-3 text-[15px] font-semibold text-sf-text">
                  {milestone.title}
                </p>
                {milestone.notes ? (
                  <p className="mt-1 text-[13px] text-sf-text-muted">
                    {milestone.notes}
                  </p>
                ) : null}
                {linked ? (
                  <p className="mt-2 text-[12.5px] text-sf-text-soft">
                    Linked deliverable: {linked.title}
                  </p>
                ) : null}
                {milestone.decision_reason ? (
                  <p className="mt-3 rounded-[12px] bg-sf-surface-muted px-3 py-2 text-[12.5px] text-sf-text-muted">
                    Client reason: {milestone.decision_reason}
                    {milestone.decided_by_email
                      ? ` · ${milestone.decided_by_email}`
                      : ""}
                  </p>
                ) : null}

                {canManage ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {editable ? (
                      <>
                        <button
                          type="button"
                          className="sf-btn sf-btn-primary text-[12px]"
                          disabled={pending}
                          onClick={() => handleSendReview(milestone.id)}
                        >
                          Send for client review
                        </button>
                        <button
                          type="button"
                          className="sf-btn sf-btn-ghost text-[12px]"
                          disabled={pending}
                          onClick={() => handleStartEdit(milestone)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="sf-btn sf-btn-ghost text-[12px]"
                          disabled={pending}
                          onClick={() => handleDelete(milestone.id)}
                        >
                          Delete
                        </button>
                      </>
                    ) : milestone.status === "in_review" ? (
                      <p className="text-[12.5px] text-sf-text-soft">
                        Waiting for client accept or reject on the portal.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
