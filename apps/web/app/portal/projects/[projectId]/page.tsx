import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PortalAccessDenied } from "@/components/portal-access-denied"
import { PortalProjectView } from "@/components/portal-project-view"
import { parsePortalPayload } from "@/lib/portal"

type PageProps = {
  params: Promise<{ projectId: string }>
}

const PortalProjectPage = async ({ params }: PageProps) => {
  const { projectId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) {
    redirect(`/portal/login`)
  }

  const { data, error } = await supabase.rpc("portal_get_project_for_email", {
    p_email: user.email.toLowerCase(),
    p_project_id: projectId,
  })

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-[16px] border border-sf-border bg-white px-5 py-5 text-[14px] text-sf-attention">
        Could not load this project. Run Day 10 SQL if needed.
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

  const payload = parsePortalPayload(data)
  if (!payload || payload.error) {
    return (
      <PortalAccessDenied
        variant="session"
        reason={payload?.error || null}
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
      mode="session"
      lockedEmail={user.email.toLowerCase()}
      finance={finance}
    />
  )
}

export default PortalProjectPage
