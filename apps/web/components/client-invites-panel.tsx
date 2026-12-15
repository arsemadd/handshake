"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { inviteClientEmail, removeClientInvite } from "@/app/actions/portal"

export type ClientInviteItem = {
  id: string
  email: string
  created_at: string
}

type ClientInvitesPanelProps = {
  organizationId: string
  clientId: string
  invites: ClientInviteItem[]
  canManage: boolean
}

export const ClientInvitesPanel = ({
  organizationId,
  clientId,
  invites,
  canManage,
}: ClientInvitesPanelProps) => {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setError(null)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("client_id", clientId)
    formData.set("email", email)

    const result = await inviteClientEmail(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setEmail("")
    setPending(false)
    router.refresh()
  }

  const handleRemove = async (inviteId: string) => {
    if (!canManage) return
    setError(null)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("client_id", clientId)
    formData.set("invite_id", inviteId)

    const result = await removeClientInvite(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setPending(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-semibold text-sf-text">Portal invites</h2>
        <p className="mt-1 text-[12.5px] text-sf-text-muted">
          Only invited emails can approve, reject, or ask to revise.
        </p>
      </div>

      {canManage ? (
        <form onSubmit={handleInvite} className="flex flex-col gap-3 sm:flex-row">
          <label className="sf-label min-w-0 flex-1">
            Email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              required
              className="sf-input"
              placeholder="client@company.com"
              aria-label="Invite email"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="sf-btn sf-btn-primary self-end"
          >
            {pending ? "Saving…" : "Invite"}
          </button>
        </form>
      ) : null}

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}

      {invites.length === 0 ? (
        <p className="text-[13px] text-sf-text-soft">No invites yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {invites.map((invite) => (
            <li
              key={invite.id}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-sf-border bg-sf-surface-muted px-3 py-2.5"
            >
              <div>
                <p className="text-[13.5px] font-medium text-sf-text">
                  {invite.email}
                </p>
                <p className="text-[12px] text-sf-text-soft">
                  Added {new Date(invite.created_at).toLocaleDateString()}
                </p>
              </div>
              {canManage ? (
                <button
                  type="button"
                  className="sf-btn sf-btn-ghost text-[12px]"
                  disabled={pending}
                  onClick={() => handleRemove(invite.id)}
                >
                  Remove
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
