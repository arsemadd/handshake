"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { decidePortalMilestone } from "@/app/actions/milestones"
import { decidePortalChangeRequest } from "@/app/actions/portal"
import type { PortalProjectPayload } from "@/lib/portal"

type PortalFinanceSummary = {
  currency: string
  agreed_price: number | null
  invoiced: number
  paid: number
  outstanding: number
  overdue: number
}

type PortalProjectViewProps = {
  payload: PortalProjectPayload
  mode: "token" | "session"
  token?: string
  lockedEmail?: string
  finance?: PortalFinanceSummary | null
}

const statusBadge = (status: string) => {
  if (status === "approved" || status === "accepted") {
    return "sf-badge sf-badge-success"
  }
  if (status === "rejected") return "sf-badge sf-badge-attention"
  if (status === "revisions_requested" || status === "in_review") {
    return "sf-badge sf-badge-pending"
  }
  return "sf-badge sf-badge-neutral"
}

export const PortalProjectView = ({
  payload,
  mode,
  token,
  lockedEmail,
  finance,
}: PortalProjectViewProps) => {
  const router = useRouter()
  const [email, setEmail] = useState(lockedEmail || "")
  const [reasonById, setReasonById] = useState<Record<string, string>>({})
  const [milestoneReasonById, setMilestoneReasonById] = useState<
    Record<string, string>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const {
    project,
    client,
    scope,
    change_requests: requests,
    milestones = [],
  } = payload
  const timeline =
    [project.start_date, project.end_date].filter(Boolean).join(" → ") ||
    "No dates yet"

  const handleDecide = async (
    requestId: string,
    decision: "approved" | "rejected" | "revisions_requested"
  ) => {
    setError(null)
    setMessage(null)

    const reason = (reasonById[requestId] || "").trim()
    if (
      (decision === "rejected" || decision === "revisions_requested") &&
      !reason
    ) {
      setError("Please provide a reason before reject or ask to revise.")
      return
    }

    setPending(true)

    const formData = new FormData()
    if (token) formData.set("token", token)
    formData.set("project_id", project.id)
    formData.set("change_request_id", requestId)
    formData.set("decision", decision)
    formData.set("decision_reason", reason)
    formData.set("email", lockedEmail || email)

    const result = await decidePortalChangeRequest(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(
      decision === "approved"
        ? "Approved. Scope and price updated when a proposed price was set."
        : decision === "rejected"
          ? "Rejected."
          : "Asked for revisions."
    )
    setPending(false)
    router.refresh()
  }

  const handleMilestoneDecide = async (
    milestoneId: string,
    decision: "accepted" | "rejected"
  ) => {
    setError(null)
    setMessage(null)

    const reason = (milestoneReasonById[milestoneId] || "").trim()
    if (decision === "rejected" && !reason) {
      setError("Please provide a reason before rejecting this milestone.")
      return
    }

    setPending(true)

    const formData = new FormData()
    if (token) formData.set("token", token)
    formData.set("project_id", project.id)
    formData.set("milestone_id", milestoneId)
    formData.set("decision", decision)
    formData.set("decision_reason", reason)
    formData.set("email", lockedEmail || email)

    const result = await decidePortalMilestone(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(decision === "accepted" ? "Milestone accepted." : "Milestone rejected.")
    setPending(false)
    router.refresh()
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <section className="sf-card overflow-hidden">
        <div className="border-b border-sf-border bg-[linear-gradient(135deg,#ffffff_0%,#f7f8f4_55%,#f3f8c9_100%)] px-5 py-5 md:px-6">
          <p className="text-[12px] font-medium tracking-[0.04em] text-sf-text-soft uppercase">
            Client portal · {client.name}
          </p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-sf-text">
            {project.name}
          </h1>
          <p className="mt-1.5 text-[14px] text-sf-text-muted">
            Review the agreement, price, dates, and full change-request history.
            Approve, reject, or ask to revise with an invited email.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Agreed price
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {project.commercial_value != null
                  ? `${project.currency} ${project.commercial_value}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Timeline
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {timeline}
              </p>
            </div>
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Status
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {project.status}
              </p>
            </div>
          </div>
          {finance ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                  Invoiced
                </p>
                <p className="mt-1 text-[14px] font-semibold text-sf-text">
                  {finance.currency} {finance.invoiced}
                </p>
              </div>
              <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                  Paid
                </p>
                <p className="mt-1 text-[14px] font-semibold text-sf-text">
                  {finance.currency} {finance.paid}
                </p>
              </div>
              <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                  Outstanding
                </p>
                <p className="mt-1 text-[14px] font-semibold text-sf-text">
                  {finance.currency} {finance.outstanding}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="sf-card px-5 py-5">
        <h2 className="text-[16px] font-semibold text-sf-text">Agreement</h2>
        {!scope ? (
          <p className="mt-3 text-[13px] text-sf-text-muted">
            No baseline agreement yet.
          </p>
        ) : (
          <>
            {scope.summary ? (
              <p className="mt-3 text-[14px] leading-6 text-sf-text">
                {scope.summary}
              </p>
            ) : null}
            <ol className="mt-4 list-decimal space-y-2 pl-5">
              {scope.deliverables.map((item, index) => (
                <li key={item.id || `${item.title}-${index}`} className="text-[14px] text-sf-text">
                  <span className="font-medium">{item.title}</span>
                  {item.notes ? (
                    <span className="mt-0.5 block text-[13px] text-sf-text-muted">
                      {item.notes}
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </>
        )}
      </section>

      {mode === "token" ? (
        <section className="sf-card px-5 py-5">
          <label className="sf-label max-w-md">
            Your invited email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              className="sf-input"
              placeholder="name@company.com"
              aria-label="Invited email"
            />
          </label>
          <p className="mt-2 text-[12.5px] text-sf-text-soft">
            Required for change-request and milestone decisions.
          </p>
        </section>
      ) : (
        <p className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-sf-text-muted shadow-[var(--sf-shadow-float)]">
          Signed in as <span className="font-semibold text-sf-text">{lockedEmail}</span>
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

      <section className="sf-card px-5 py-5">
        <h2 className="text-[16px] font-semibold text-sf-text">Milestones</h2>
        <p className="mt-1 mb-4 text-[13px] text-sf-text-muted">
          Accept or reject delivery items that are in review.
        </p>
        {milestones.length === 0 ? (
          <p className="text-[13px] text-sf-text-soft">No milestones yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {milestones.map((milestone) => {
              const open = milestone.status === "in_review"
              return (
                <article
                  key={milestone.id}
                  className={
                    open
                      ? "rounded-[16px] border-2 border-sf-shell bg-white px-4 py-4"
                      : "rounded-[16px] border border-sf-border bg-white px-4 py-4"
                  }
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
                  {milestone.deliverable_title ? (
                    <p className="mt-2 text-[12.5px] text-sf-text-soft">
                      Linked deliverable: {milestone.deliverable_title}
                    </p>
                  ) : null}
                  {milestone.decision_reason ? (
                    <p className="mt-3 rounded-[12px] bg-sf-surface-muted px-3 py-2 text-[12.5px] text-sf-text-muted">
                      Reason: {milestone.decision_reason}
                    </p>
                  ) : null}
                  {open ? (
                    <div className="mt-4 flex flex-col gap-3 rounded-[14px] border border-sf-accent bg-sf-accent-soft/60 p-4">
                      <p className="text-[13px] font-semibold text-sf-text">
                        Decide this milestone
                      </p>
                      <label className="sf-label">
                        Decision reason
                        <textarea
                          value={milestoneReasonById[milestone.id] || ""}
                          onChange={(event) =>
                            setMilestoneReasonById((prev) => ({
                              ...prev,
                              [milestone.id]: event.target.value,
                            }))
                          }
                          rows={2}
                          className="sf-input"
                          placeholder="Required for reject"
                          aria-label={`Milestone decision reason for ${milestone.id}`}
                          required
                        />
                      </label>
                      {!(milestoneReasonById[milestone.id] || "").trim() ? (
                        <p className="text-[12.5px] text-sf-text-soft">
                          Add a reason to enable Reject.
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="sf-btn sf-btn-primary"
                          disabled={pending}
                          onClick={() =>
                            handleMilestoneDecide(milestone.id, "accepted")
                          }
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="sf-btn sf-btn-secondary"
                          disabled={
                            pending ||
                            !(milestoneReasonById[milestone.id] || "").trim()
                          }
                          onClick={() =>
                            handleMilestoneDecide(milestone.id, "rejected")
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="sf-card px-5 py-5">
        <h2 className="text-[16px] font-semibold text-sf-text">Change requests</h2>
        <p className="mt-1 mb-4 text-[13px] text-sf-text-muted">
          Full history. Open items need an invited email to decide.
        </p>

        {requests.length === 0 ? (
          <p className="text-[13px] text-sf-text-soft">No change requests yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {requests.map((request) => {
              const open = ["submitted", "revisions_requested"].includes(
                request.status
              )
              return (
                <article
                  key={request.id}
                  className={
                    open
                      ? "rounded-[16px] border-2 border-sf-shell bg-white px-4 py-4"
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
                      Proposed price: {project.currency} {request.proposed_price}
                    </p>
                  ) : null}
                  <ul className="mt-3 space-y-2">
                    {request.lines.map((line, index) => (
                      <li
                        key={`${request.id}-${index}`}
                        className="text-[13.5px] text-sf-text"
                      >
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

                  {open ? (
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
                          placeholder="Required for reject or ask to revise"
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
                      </div>
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
