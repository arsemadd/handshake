import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string; projectId: string; versionId: string }>
}

const ScopeVersionPage = async ({ params }: PageProps) => {
  const { orgId, projectId, versionId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, clients(name)")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) {
    notFound()
  }

  const { data: version } = await supabase
    .from("scope_versions")
    .select("id, version_number, summary, created_at")
    .eq("id", versionId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!version) {
    notFound()
  }

  const { data: lines } = await supabase
    .from("scope_version_deliverables")
    .select("id, title, notes, sort_order")
    .eq("scope_version_id", versionId)
    .eq("organization_id", orgId)
    .order("sort_order", { ascending: true })

  const clientValue = project.clients as
    | { name: string }
    | { name: string }[]
    | null
  const clientName = Array.isArray(clientValue)
    ? clientValue[0]?.name
    : clientValue?.name

  const createdLabel = new Date(version.created_at).toLocaleString()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-sf-text-muted">
        <Link href={`/app/org/${orgId}/projects/${projectId}`} className="text-sf-accent">
          {project.name}
        </Link>
        <span>/</span>
        <span className="text-sf-text">Version {version.version_number}</span>
      </div>

      <PageHeader
        title={`Version ${version.version_number}`}
        description="Read-only snapshot. Current agreement is edited on the project page."
        actions={<span className="sf-badge sf-badge-neutral">Read-only</span>}
      />

      <section className="sf-card px-5 py-5">
        <dl className="grid gap-2 text-[13.5px]">
          <div className="flex justify-between gap-3">
            <dt className="text-sf-text-muted">Client</dt>
            <dd className="font-medium text-sf-text">{clientName || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-sf-text-muted">Frozen</dt>
            <dd className="font-medium text-sf-text">{createdLabel}</dd>
          </div>
        </dl>

        {version.summary ? (
          <p className="mt-4 text-[14px] leading-6 text-sf-text">{version.summary}</p>
        ) : null}

        <ol className="mt-4 list-decimal space-y-2 pl-5">
          {(lines || []).map((item) => (
            <li key={item.id} className="text-[14px] text-sf-text">
              <span className="font-medium">{item.title}</span>
              {item.notes ? (
                <span className="mt-0.5 block whitespace-pre-wrap text-[13px] text-sf-text-muted">
                  {item.notes}
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <Link
        href={`/app/org/${orgId}/projects/${projectId}`}
        className="sf-btn sf-btn-secondary self-start"
      >
        Back to current scope
      </Link>
    </div>
  )
}

export default ScopeVersionPage
