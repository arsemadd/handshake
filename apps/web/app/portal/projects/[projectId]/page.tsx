import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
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
        <Link href="/portal" className="sf-link mt-3 inline-block">
          Back to portal
        </Link>
      </div>
    )
  }

  const payload = parsePortalPayload(data)
  if (!payload || payload.error) {
    return (
      <div className="mx-auto max-w-lg rounded-[16px] border border-sf-border bg-white px-5 py-5 text-[14px] text-sf-attention">
        {payload?.error || "Access denied."}
        <Link href="/portal" className="sf-link mt-3 inline-block">
          Back to portal
        </Link>
      </div>
    )
  }

  return (
    <PortalProjectView
      payload={payload}
      mode="session"
      lockedEmail={user.email.toLowerCase()}
    />
  )
}

export default PortalProjectPage
