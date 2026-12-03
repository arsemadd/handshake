import { notFound } from "next/navigation"
import { ProjectForm } from "@/components/project-form"
import { Alert } from "@/components/ui/alert"
import { EmptyState } from "@/components/ui/empty-state"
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

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <PageHeader
        eyebrow="Delivery"
        title="Projects"
        description="Client is optional. Clarity is not."
      />

      {error ? (
        <Alert tone="warn" title="Projects unavailable">
          {error.message}. Run{" "}
          <code className="font-semibold">20261203_clients_projects.sql</code> if
          tables are missing.
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <section className="sf-card h-fit px-5 py-5">
          <h2 className="text-base font-extrabold text-sf-text">New project</h2>
          <p className="mt-1 mb-4 text-sm text-sf-text-muted">
            Drafts can wait for a client.
          </p>
          <ProjectForm organizationId={orgId} clients={clients || []} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold tracking-wide text-sf-text-muted uppercase">
            List
          </h2>
          {(projects || []).length === 0 ? (
            <EmptyState
              title="No projects"
              description="Start with a name and a status."
            />
          ) : (
            <div className="overflow-hidden rounded-[8px] border-[1.5px] border-sf-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-sf-surface">
                  <tr>
                    <th className="border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text">
                      Project
                    </th>
                    <th className="border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text">
                      Status
                    </th>
                    <th className="border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text">
                      Client
                    </th>
                    <th className="hidden border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text md:table-cell">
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
                      <tr key={project.id} className="align-top">
                        <td className="border-b border-sf-border-soft px-4 py-3 font-bold text-sf-text">
                          {project.name}
                        </td>
                        <td className="border-b border-sf-border-soft px-4 py-3">
                          <span className="inline-flex rounded-full border-[1.5px] border-sf-border px-2.5 py-0.5 text-xs font-bold text-sf-navy">
                            {project.status}
                          </span>
                        </td>
                        <td className="border-b border-sf-border-soft px-4 py-3 text-sf-text-muted">
                          {clientName || "No client"}
                        </td>
                        <td className="hidden border-b border-sf-border-soft px-4 py-3 text-sf-text-muted md:table-cell">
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
