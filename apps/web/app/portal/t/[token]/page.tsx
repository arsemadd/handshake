import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PortalAccessDenied } from "@/components/portal-access-denied"
import { PortalProjectView } from "@/components/portal-project-view"
import { parsePortalPayload } from "@/lib/portal"

type PageProps = {
  params: Promise<{ token: string }>
}

const PortalTokenPage = async ({ params }: PageProps) => {
  const { token } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) {
    redirect(`/portal/login?next=${encodeURIComponent(`/portal/t/${token}`)}`)
  }

  const { data, error } = await supabase.rpc("portal_get_project_by_token", {
    p_token: token,
  })

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-[16px] border border-sf-border bg-white px-5 py-5 text-[14px] text-sf-attention">
        Could not open this link. Run Day 10 SQL (
        <code>20261207_client_portal.sql</code>) if you have not, then try again.
        <span className="mt-2 block text-[12.5px]">{error.message}</span>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/portal/login" className="sf-btn sf-btn-primary">
            Client login
          </Link>
          <Link href="/portal" className="sf-btn sf-btn-secondary">
            Portal home
          </Link>
        </div>
      </div>
    )
  }

  const tokenPayload = parsePortalPayload(data)
  if (!tokenPayload || tokenPayload.error) {
    return (
      <PortalAccessDenied
        variant="token"
        reason={tokenPayload?.error || "This link is invalid or expired."}
      />
    )
  }

  const { data: invitedData, error: invitedError } = await supabase.rpc(
    "portal_get_project_for_email",
    {
      p_email: user.email.toLowerCase(),
      p_project_id: tokenPayload.access.project_id,
    }
  )

  if (invitedError) {
    return (
      <PortalAccessDenied
        variant="session"
        reason={invitedError.message}
      />
    )
  }

  const payload = parsePortalPayload(invitedData)
  if (!payload || payload.error) {
    return (
      <PortalAccessDenied
        variant="session"
        reason={payload?.error || "This email is not invited for this client."}
      />
    )
  }

  const { data: financeData } = await supabase.rpc("portal_finance_json", {
    p_org: payload.access.organization_id,
    p_project: payload.access.project_id,
  })

  const finance = financeData as
    | {
        currency: string
        agreed_price: number | null
        invoiced: number
        paid: number
        outstanding: number
        overdue: number
      }
    | null

  return (
    <PortalProjectView
      payload={payload}
      mode="token"
      token={token}
      lockedEmail={user.email.toLowerCase()}
      finance={finance}
    />
  )
}

export default PortalTokenPage
