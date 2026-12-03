import { notFound } from "next/navigation"
import { OrgNav } from "@/components/org-nav"
import { ProjectForm } from "@/components/project-form"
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
    <main className="mx-auto flex min-h-full max-w-2xl flex-col gap-8 px-6 py-16">
      <OrgNav orgId={orgId} orgName={org.name} />
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Add project</h2>
        <ProjectForm organizationId={orgId} clients={clients || []} />
      </section>
      {error ? (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {error.message}. If the table is missing, run{" "}
          <code>supabase/migrations/20261203_clients_projects.sql</code>.
        </p>
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Projects</h2>
        {(projects || []).length === 0 ? (
          <p className="text-sm text-zinc-600">No projects yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {(projects || []).map((project) => {
              const clientValue = project.clients as
                | { name: string }
                | { name: string }[]
                | null
              const clientName = Array.isArray(clientValue)
                ? clientValue[0]?.name
                : clientValue?.name
              return (
                <li
                  key={project.id}
                  className="rounded border border-zinc-200 px-4 py-3 text-sm"
                >
                  <p className="font-medium">{project.name}</p>
                  <p className="text-zinc-500">
                    {project.status}
                    {" · "}
                    {clientName || "No client"}
                    {project.commercial_value != null
                      ? ` · ${project.currency} ${project.commercial_value}`
                      : ""}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}

export default ProjectsPage
