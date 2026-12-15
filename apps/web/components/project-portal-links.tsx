"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  createProjectPortalLink,
  revokeProjectPortalLink,
} from "@/app/actions/portal"

export type PortalTokenItem = {
  id: string
  created_at: string
  revoked_at: string | null
}

type ProjectPortalLinksProps = {
  organizationId: string
  projectId: string
  hasClient: boolean
  canManage: boolean
  tokens: PortalTokenItem[]
}

export const ProjectPortalLinks = ({
  organizationId,
  projectId,
  hasClient,
  canManage,
  tokens,
}: ProjectPortalLinksProps) => {
  const router = useRouter()
  const [freshLink, setFreshLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [copied, setCopied] = useState(false)

  const activeTokens = tokens.filter((token) => !token.revoked_at)

  const handleCreate = async () => {
    if (!canManage) return
    setError(null)
    setCopied(false)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)

    const result = await createProjectPortalLink(formData)
    if (result.error || !result.token) {
      setError(result.error || "Could not create link.")
      setPending(false)
      return
    }

    const origin =
      typeof window !== "undefined" ? window.location.origin : ""
    setFreshLink(`${origin}/portal/t/${result.token}`)
    setPending(false)
    router.refresh()
  }

  const handleCopy = async () => {
    if (!freshLink) return
    await navigator.clipboard.writeText(freshLink)
    setCopied(true)
  }

  const handleRevoke = async (tokenId: string) => {
    if (!canManage) return
    setError(null)
    setPending(true)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("token_id", tokenId)

    const result = await revokeProjectPortalLink(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setFreshLink(null)
    setPending(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-semibold text-sf-text">Client portal link</h2>
        <p className="mt-1 text-[12.5px] text-sf-text-muted">
          Secret link for this project. Invite emails on the client profile before
          they can decide.
        </p>
      </div>

      {!hasClient ? (
        <p className="rounded-[14px] border border-sf-pending bg-sf-pending-soft px-3 py-2 text-[13px] text-sf-pending">
          Link a client first.
        </p>
      ) : null}

      {canManage ? (
        <button
          type="button"
          className="sf-btn sf-btn-primary self-start"
          disabled={pending || !hasClient}
          onClick={handleCreate}
        >
          {pending ? "Creating…" : "Generate secret link"}
        </button>
      ) : null}

      {freshLink ? (
        <div className="rounded-[14px] border border-sf-border bg-sf-accent-soft/50 px-3 py-3">
          <p className="text-[12.5px] font-semibold text-sf-text">
            Copy now — shown once
          </p>
          <p className="mt-2 break-all text-[12.5px] text-sf-text-muted">
            {freshLink}
          </p>
          <button
            type="button"
            className="sf-btn sf-btn-secondary mt-3 text-[12px]"
            onClick={handleCopy}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}

      <div>
        <p className="text-[12.5px] font-medium text-sf-text-muted">
          Active links: {activeTokens.length}
        </p>
        {activeTokens.length === 0 ? (
          <p className="mt-2 text-[13px] text-sf-text-soft">No active links.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {activeTokens.map((token) => (
              <li
                key={token.id}
                className="flex items-center justify-between gap-3 rounded-[14px] border border-sf-border bg-sf-surface-muted px-3 py-2.5"
              >
                <p className="text-[12.5px] text-sf-text-muted">
                  Created {new Date(token.created_at).toLocaleString()}
                </p>
                {canManage ? (
                  <button
                    type="button"
                    className="sf-btn sf-btn-ghost text-[12px]"
                    disabled={pending}
                    onClick={() => handleRevoke(token.id)}
                  >
                    Revoke
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
