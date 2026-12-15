import { notFound } from "next/navigation"
import { ProjectsDirectory } from "@/components/projects-directory"
import { Alert } from "@/components/ui/alert"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
}

const ProjectsPage = async ({ params }: PageProps) => {
  const { orgId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const [{ data: clients }, { data: projects, error }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, name")
      .eq("organization_id", orgId)
      .order("name"),
    supabase
      .from("projects")
      .select(
        "id, name, status, currency, commercial_value, start_date, end_date, client_id, clients(name)"
      )
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false }),
  ])

  const directoryItems = (projects || []).map((project) => {
    const clientValue = project.clients as
      | { name: string }
      | { name: string }[]
      | null
    const clientName = Array.isArray(clientValue)
      ? clientValue[0]?.name || null
      : clientValue?.name || null

    return {
      id: project.id,
      name: project.name,
      status: project.status,
      currency: project.currency,
      commercial_value: project.commercial_value,
      start_date: project.start_date,
      end_date: project.end_date,
      client_id: project.client_id,
      client_name: clientName,
    }
  })

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Delivery"
        title="Projects"
        description="Searchable project grid. Open a profile for scope, price, versions, and change requests."
        actions={
          <span className="sf-badge sf-badge-accent">
            {directoryItems.length} total
          </span>
        }
      />

      {error ? (
        <Alert tone="warn" title="Projects unavailable">
          {error.message}
        </Alert>
      ) : null}

      <ProjectsDirectory
        organizationId={orgId}
        projects={directoryItems}
        clients={clients || []}
      />
    </div>
  )
}

export default ProjectsPage
