import Link from "next/link"
import { notFound } from "next/navigation"
import { Building2, FolderKanban } from "lucide-react"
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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title={org.name}
        description="Clients and projects in one quiet place."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sf-card px-5 py-5">
          <div className="flex items-center gap-2 text-sf-text-muted">
            <Building2 size={16} strokeWidth={1.75} aria-hidden />
            <p className="text-[12.5px] font-medium">Clients</p>
          </div>
          <p className="mt-3 text-[28px] font-semibold tracking-tight text-sf-text">
            {clientCount ?? 0}
          </p>
          <Link
            href={`/app/org/${orgId}/clients`}
            className="sf-btn sf-btn-primary mt-5"
          >
            Open clients
          </Link>
        </div>
        <div className="sf-card px-5 py-5">
          <div className="flex items-center gap-2 text-sf-text-muted">
            <FolderKanban size={16} strokeWidth={1.75} aria-hidden />
            <p className="text-[12.5px] font-medium">Projects</p>
          </div>
          <p className="mt-3 text-[28px] font-semibold tracking-tight text-sf-text">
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
