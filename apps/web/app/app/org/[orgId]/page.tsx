import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/page-header"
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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <PageHeader
        eyebrow="Overview"
        title={org.name}
        description="Clients and projects in one place. Scope comes later."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sf-card px-5 py-5">
          <p className="text-xs font-bold tracking-[0.12em] text-sf-text-muted uppercase">
            Clients
          </p>
          <p className="mt-3 text-3xl font-extrabold text-sf-navy">{clientCount ?? 0}</p>
          <Link
            href={`/app/org/${orgId}/clients`}
            className="sf-btn sf-btn-primary mt-5"
          >
            Open clients
          </Link>
        </div>
        <div className="sf-card px-5 py-5">
          <p className="text-xs font-bold tracking-[0.12em] text-sf-text-muted uppercase">
            Projects
          </p>
          <p className="mt-3 text-3xl font-extrabold text-sf-navy">
            {projectCount ?? 0}
          </p>
          <Link
            href={`/app/org/${orgId}/projects`}
            className="sf-btn sf-btn-secondary mt-5"
          >
            Open projects
          </Link>
        </div>
      </div>
    </div>
  )
}

export default OrgOverviewPage
