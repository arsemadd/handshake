import { createClient } from "@/lib/supabase/server"
import { PortalProjectView } from "@/components/portal-project-view"
import { parsePortalPayload } from "@/lib/portal"

type PageProps = {
  params: Promise<{ token: string }>
}

const PortalTokenPage = async ({ params }: PageProps) => {
  const { token } = await params
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("portal_get_project_by_token", {
    p_token: token,
  })

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-[16px] border border-sf-border bg-white px-5 py-5 text-[14px] text-sf-attention">
        Could not open this link. Run Day 10 SQL (
        <code>20261207_client_portal.sql</code>) if you have not, then try again.
        <span className="mt-2 block text-[12.5px]">{error.message}</span>
      </div>
    )
  }

  const payload = parsePortalPayload(data)
  if (!payload || payload.error) {
    return (
      <div className="mx-auto max-w-lg rounded-[16px] border border-sf-border bg-white px-5 py-5 text-[14px] text-sf-attention">
        {payload?.error || "This link is invalid or expired."}
      </div>
    )
  }

  return (
    <PortalProjectView payload={payload} mode="token" token={token} />
  )
}

export default PortalTokenPage
