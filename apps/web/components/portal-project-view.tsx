"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { decidePortalChangeRequest } from "@/app/actions/portal"
import type { PortalProjectPayload } from "@/lib/portal"

type PortalProjectViewProps = {
  payload: PortalProjectPayload
  mode: "token" | "session"
  token?: string
  lockedEmail?: string
}

const statusBadge = (status: string) => {
  if (status === "approved") return "sf-badge sf-badge-success"
  if (status === "rejected") return "sf-badge sf-badge-attention"
  if (status === "revisions_requested") return "sf-badge sf-badge-pending"
  return "sf-badge sf-badge-neutral"
}

export const PortalProjectView = ({
  payload,
  mode,
  token,
  lockedEmail,
}: PortalProjectViewProps) => {
  const router = useRouter()
  const [email, setEmail] = useState(lockedEmail || "")
  const [reasonById, setReasonById] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const { project, client, scope, change_requests: requests } = payload
  const timeline =
    [project.start_date, project.end_date].filter(Boolean).join(" → ") ||
    "No dates yet"

  const handleDecide = async (
    requestId: string,
    decision: "approved" | "rejected" | "revisions_requested"
  ) => {
    setError(null)
    setMessage(null)
    setPending(true)

    const formData = new FormData()
    if (token) formData.set("token", token)
    formData.set("project_id", project.id)
    formData.set("change_request_id", requestId)
    formData.set("decision", decision)
    formData.set("decision_reason", reasonById[requestId] || "")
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
                Price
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

      <section className="sf-card px-5 py-5">
        <h2 className="text-[16px] font-semibold text-sf-text">Change requests</h2>
        <p className="mt-1 mb-4 text-[13px] text-sf-text-muted">
          Full history. Open items need an invited email to decide.
        </p>

        {mode === "token" ? (
          <label className="sf-label mb-4 max-w-md">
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
        ) : (
          <p className="mb-4 rounded-[14px] bg-sf-surface-muted px-3 py-2 text-[13px] text-sf-text-muted">
            Signed in as <span className="font-semibold text-sf-text">{lockedEmail}</span>
          </p>
        )}

        {error ? (
          <p className="mb-3 text-[13px] font-semibold text-sf-attention" role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="mb-3 text-[13px] font-medium text-sf-success" role="status">
            {message}
          </p>
        ) : null}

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
