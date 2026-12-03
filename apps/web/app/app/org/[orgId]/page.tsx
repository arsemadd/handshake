import Link from "next/link"
import { notFound } from "next/navigation"
import { OrgNav } from "@/components/org-nav"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
}

const OrgOverviewPage = async ({ params }: PageProps) => {
  const { orgId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const [{ count: clientCount }, { count: projectCount }] = await Promise.all([
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId),
  ])

  return (
    <main className="mx-auto flex min-h-full max-w-2xl flex-col gap-8 px-6 py-16">
      <OrgNav orgId={orgId} orgName={org.name} />
      <div className="flex flex-col gap-2 text-sm text-zinc-700">
        <p>Clients: {clientCount ?? 0}</p>
        <p>Projects: {projectCount ?? 0}</p>
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link
          href={`/app/org/${orgId}/clients`}
          className="rounded bg-zinc-900 px-4 py-2 font-medium text-white"
        >
          Manage clients
        </Link>
        <Link
          href={`/app/org/${orgId}/projects`}
          className="rounded border border-zinc-300 px-4 py-2 font-medium"
        >
          Manage projects
        </Link>
      </div>
      <p className="text-xs text-zinc-500">
        Project may have no client yet (your rule). Scope comes on a later day.
      </p>
    </main>
  )
}

export default OrgOverviewPage
