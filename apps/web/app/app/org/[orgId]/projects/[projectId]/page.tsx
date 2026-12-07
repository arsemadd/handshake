import Link from "next/link"
import { notFound } from "next/navigation"
import { BaselineScopeForm } from "@/components/baseline-scope-form"
import { ProjectCommercialForm } from "@/components/project-commercial-form"
import { ChangeRequestForm } from "@/components/change-request-form"
import { Alert } from "@/components/ui/alert"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string; projectId: string }>
}

const ProjectDetailPage = async ({ params }: PageProps) => {
  const { orgId, projectId } = await params
  const { allowed, org, role, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, status, currency, commercial_value, start_date, end_date, client_id, clients(id, name, email)"
    )
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (projectError || !project) {
    notFound()
  }

  const [
    { data: clients },
    { data: scopeDoc, error: scopeError },
    { data: versions },
    { error: changeRequestsError },
  ] = await Promise.all([
      supabase
        .from("clients")
        .select("id, name")
        .eq("organization_id", orgId)
        .order("name"),
      supabase
        .from("scope_documents")
        .select("id, summary, updated_at")
        .eq("project_id", projectId)
        .eq("organization_id", orgId)
        .maybeSingle(),
      supabase
        .from("scope_versions")
        .select("id, version_number, created_at")
        .eq("project_id", projectId)
        .eq("organization_id", orgId)
        .order("version_number", { ascending: false }),
      supabase
        .from("scope_change_requests")
        .select("id")
        .eq("project_id", projectId)
        .eq("organization_id", orgId)
        .limit(1),
    ])

  const { data: deliverablesRaw } = scopeDoc
    ? await supabase
        .from("scope_deliverables")
        .select("id, title, notes, sort_order")
        .eq("scope_document_id", scopeDoc.id)
        .eq("organization_id", orgId)
        .order("sort_order", { ascending: true })
    : { data: [] as { id: string; title: string; notes: string | null; sort_order: number }[] }

  const clientValue = project.clients as
    | { id: string; name: string; email: string | null }
    | { id: string; name: string; email: string | null }[]
    | null
  const client = Array.isArray(clientValue) ? clientValue[0] : clientValue

  const deliverables = deliverablesRaw || []

  const canEdit = role === "owner"
  const hasScope = Boolean(scopeDoc)
  const missingTables =
    scopeError?.message?.toLowerCase().includes("does not exist") ||
    scopeError?.code === "42P01"
  const missingChangeRequestsTables =
    changeRequestsError?.message?.toLowerCase().includes("does not exist") ||
    changeRequestsError?.code === "42P01"

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-sf-text-muted">
        <Link href={`/app/org/${orgId}/projects`} className="text-sf-accent">
          Projects
        </Link>
        <span>/</span>
        <span className="text-sf-text">{project.name}</span>
      </div>

      <PageHeader
        title={project.name}
        description="Baseline agreement for this project."
        actions={
          <span className="sf-badge sf-badge-neutral">{project.status}</span>
        }
      />

      {missingTables ? (
        <Alert tone="warn" title="Database not ready">
          Run <code>supabase/migrations/20261204_baseline_scope.sql</code> then{" "}
          <code>20261204_scope_versions.sql</code> in the Supabase SQL Editor, then
          refresh.
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="sf-card px-5 py-5">
          <h2 className="text-[15px] font-semibold text-sf-text">
            {hasScope ? "Agreement" : "Baseline scope"}
          </h2>
          <p className="mt-1 mb-4 text-[13px] text-sf-text-muted">
            Description and deliverable lines. Price and dates stay on the project.
          </p>

          {hasScope ? (
            <div className="mb-6 rounded-[16px] border border-sf-border bg-white/55 px-5 py-5">
              <p className="text-[12px] font-medium tracking-[0.04em] text-sf-text-soft uppercase">
                Readable view
              </p>
              <dl className="mt-3 grid gap-2 text-[13.5px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-sf-text-muted">Client</dt>
                  <dd className="font-medium text-sf-text">{client?.name || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-sf-text-muted">Price</dt>
                  <dd className="font-medium text-sf-text">
                    {project.commercial_value != null
                      ? `${project.currency} ${project.commercial_value}`
                      : "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-sf-text-muted">Timeline</dt>
                  <dd className="font-medium text-sf-text">
                    {[project.start_date, project.end_date].filter(Boolean).join(" → ") ||
                      "—"}
                  </dd>
                </div>
              </dl>
              {scopeDoc?.summary ? (
                <p className="mt-4 text-[14px] leading-6 text-sf-text">{scopeDoc.summary}</p>
              ) : null}
              <ol className="mt-4 list-decimal space-y-2 pl-5">
                {deliverables.map((item) => (
                  <li key={item.id} className="text-[14px] text-sf-text">
                    <span className="font-medium">{item.title}</span>
                    {item.notes ? (
                      <span className="mt-0.5 block text-[13px] text-sf-text-muted">
                        {item.notes}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <BaselineScopeForm
            key={scopeDoc?.updated_at || "new-scope"}
            organizationId={orgId}
            projectId={projectId}
            initialSummary={scopeDoc?.summary || ""}
            initialDeliverables={deliverables.map((item) => ({
              title: item.title,
              notes: item.notes || "",
            }))}
            hasClient={Boolean(project.client_id)}
            canEdit={canEdit}
          />
        </section>

        <aside className="flex flex-col gap-4">
          <div className="sf-card px-4 py-4">
            <h2 className="text-[14px] font-semibold text-sf-text">Project details</h2>
            <p className="mt-1 mb-3 text-[12.5px] text-sf-text-muted">
              Client, price, and dates. Required client before scope save.
            </p>
            <ProjectCommercialForm
              organizationId={orgId}
              projectId={projectId}
              clients={clients || []}
              clientId={project.client_id}
              status={project.status}
              currency={project.currency}
              commercialValue={project.commercial_value}
              startDate={project.start_date}
              endDate={project.end_date}
              canEdit={canEdit}
            />
          </div>

          <div className="sf-card px-4 py-4">
            <h2 className="text-[14px] font-semibold text-sf-text">Version history</h2>
            <p className="mt-1 mb-3 text-[12.5px] text-sf-text-muted">
              Snapshots only when you click Save as new version.
            </p>
            {(versions || []).length === 0 ? (
              <p className="text-[13px] text-sf-text-soft">No versions yet.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {(versions || []).map((version) => (
                  <li key={version.id}>
                    <Link
                      href={`/app/org/${orgId}/projects/${projectId}/versions/${version.id}`}
                      className="flex items-center justify-between rounded-[14px] px-3 py-2.5 text-[13px] transition-colors duration-150 hover:bg-white/70"
                    >
                      <span className="font-medium text-sf-accent">
                        Version {version.version_number}
                      </span>
                      <span className="text-[12px] text-sf-text-soft">
                        {new Date(version.created_at).toLocaleDateString()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="sf-card px-4 py-4">
            <h2 className="text-[14px] font-semibold text-sf-text">Change requests</h2>
            <p className="mt-1 mb-3 text-[12.5px] text-sf-text-muted">
              Owner can submit a requested scope change. Approval workflow comes later.
            </p>

            {missingChangeRequestsTables ? (
              <Alert tone="warn" title="Run Day 8 migration">
                Run <code>supabase/migrations/20261205_change_requests.sql</code> in the Supabase SQL Editor, then refresh.
              </Alert>
            ) : (
              <ChangeRequestForm
                organizationId={orgId}
                projectId={projectId}
                hasClient={Boolean(project.client_id)}
                canSubmit={canEdit}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ProjectDetailPage
