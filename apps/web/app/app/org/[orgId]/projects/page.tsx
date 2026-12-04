import Link from "next/link"
import { notFound } from "next/navigation"
import { ProjectForm } from "@/components/project-form"
import { Alert } from "@/components/ui/alert"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
}

const statusBadge = (status: string) => {
  if (status === "active") return "sf-badge sf-badge-success"
  if (status === "done") return "sf-badge sf-badge-accent"
  return "sf-badge sf-badge-pending"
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

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        title="Projects"
        description="Client is optional. Status stays visible."
      />

      {error ? (
        <Alert tone="warn" title="Projects unavailable">
          {error.message}
        </Alert>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,20rem)_1fr]">
        <section className="sf-card h-fit px-4 py-4">
          <h2 className="text-[14px] font-semibold text-sf-text">New project</h2>
          <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
            Drafts can wait for a client.
          </p>
          <ProjectForm organizationId={orgId} clients={clients || []} />
        </section>

        <section>
          {(projects || []).length === 0 ? (
            <EmptyState
              title="No projects"
              description="Start with a name and a status."
            />
          ) : (
            <div className="sf-table-wrap">
              <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
                <p className="text-[13px] font-medium text-sf-text-muted">
                  Sorted by newest
                </p>
                <span className="text-[12.5px] text-sf-text-soft">
                  {(projects || []).length} total
                </span>
              </div>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-sf-canvas/70">
                    <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                      Project
                    </th>
                    <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                      Status
                    </th>
                    <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                      Client
                    </th>
                    <th className="hidden px-4 py-2.5 text-[12px] font-medium text-sf-text-muted md:table-cell">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(projects || []).map((project) => {
                    const clientValue = project.clients as
                      | { name: string }
                      | { name: string }[]
                      | null
                    const clientName = Array.isArray(clientValue)
                      ? clientValue[0]?.name
                      : clientValue?.name
                    return (
                      <tr
                        key={project.id}
                        className="border-t border-sf-border transition-colors duration-150 hover:bg-sf-canvas/60"
                      >
                        <td className="px-4 py-3 text-[14px] font-medium text-sf-text">
                          <Link
                            href={`/app/org/${orgId}/projects/${project.id}`}
                            className="text-sf-accent hover:underline"
                          >
                            {project.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <span className={statusBadge(project.status)}>
                            {project.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                          {clientName || "No client"}
                        </td>
                        <td className="hidden px-4 py-3 text-[13.5px] text-sf-text-muted md:table-cell">
                          {project.commercial_value != null
                            ? `${project.currency} ${project.commercial_value}`
                            : "—"}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ProjectsPage
