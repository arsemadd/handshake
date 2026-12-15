import Link from "next/link"
import { notFound } from "next/navigation"
import { BaselineScopeForm } from "@/components/baseline-scope-form"
import { ProjectCommercialForm } from "@/components/project-commercial-form"
import {
  ChangeRequestPanel,
  type ChangeRequestItem,
} from "@/components/change-request-panel"
import { ProjectPortalLinks } from "@/components/project-portal-links"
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
    { data: changeRequests, error: changeRequestsError },
    { data: portalTokens, error: portalTokensError },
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
      .select(
        "id, summary, status, proposed_price, decision_reason, created_at, scope_change_request_lines(id, title, notes, sort_order)"
      )
      .eq("project_id", projectId)
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false }),
    supabase
      .from("client_portal_tokens")
      .select("id, created_at, revoked_at")
      .eq("project_id", projectId)
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false }),
  ])

  const { data: deliverablesRaw } = scopeDoc
    ? await supabase
        .from("scope_deliverables")
        .select("id, title, notes, sort_order")
        .eq("scope_document_id", scopeDoc.id)
        .eq("organization_id", orgId)
        .order("sort_order", { ascending: true })
    : {
        data: [] as {
          id: string
          title: string
          notes: string | null
          sort_order: number
        }[],
      }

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
  const changeRequestErrorText = changeRequestsError?.message?.toLowerCase() || ""
  const missingChangeRequestsTables =
    changeRequestErrorText.includes("does not exist") ||
    changeRequestErrorText.includes("proposed_price") ||
    changeRequestErrorText.includes("decision_reason") ||
    changeRequestErrorText.includes("column") ||
    changeRequestsError?.code === "42P01" ||
    changeRequestsError?.code === "42703"

  const requestItems: ChangeRequestItem[] = (changeRequests || []).map(
    (request) => {
      const linesValue = request.scope_change_request_lines as
        | { id: string; title: string; notes: string | null; sort_order: number }[]
        | null
      return {
        id: request.id,
        summary: request.summary,
        status: request.status,
        proposed_price: request.proposed_price,
        decision_reason: request.decision_reason,
        created_at: request.created_at,
        lines: (linesValue || [])
          .slice()
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((line) => ({
            id: line.id,
            title: line.title,
            notes: line.notes,
          })),
      }
    }
  )

  const timelineLabel =
    [project.start_date, project.end_date].filter(Boolean).join(" → ") || "No dates yet"

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-sf-text-muted">
        <Link href={`/app/org/${orgId}/projects`} className="sf-link">
          Projects
        </Link>
        <span>/</span>
        <span className="text-sf-text">{project.name}</span>
      </div>

      <section className="sf-card overflow-hidden">
        <div className="border-b border-sf-border bg-[linear-gradient(135deg,#ffffff_0%,#f7f8f4_55%,#f3f8c9_100%)] px-5 py-5 md:px-6 md:py-6">
          <PageHeader
            eyebrow="Project profile"
            title={project.name}
            description="Agreement, commercial details, versions, and change decisions in one place."
            actions={
              <span className="sf-badge sf-badge-neutral">{project.status}</span>
            }
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Client
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {client?.name || "No client linked"}
              </p>
            </div>
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Price
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {project.commercial_value != null
                  ? `${project.currency} ${project.commercial_value}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                Timeline
              </p>
              <p className="mt-1 text-[14px] font-semibold text-sf-text">
                {timelineLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {missingTables ? (
        <Alert tone="warn" title="Database not ready">
          Run <code>supabase/migrations/20261204_baseline_scope.sql</code> then{" "}
          <code>20261204_scope_versions.sql</code> in the Supabase SQL Editor, then
          refresh.
        </Alert>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-5">
          <section className="sf-card px-5 py-5 md:px-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-sf-text">
                  {hasScope ? "Agreement" : "Baseline scope"}
                </h2>
                <p className="mt-1 text-[13px] text-sf-text-muted">
                  Description and deliverable lines. Price and dates stay on the project.
                </p>
              </div>
              <span className="sf-badge sf-badge-accent">
                {deliverables.length} deliverable
                {deliverables.length === 1 ? "" : "s"}
              </span>
            </div>

            {hasScope ? (
              <div className="mb-6 rounded-[16px] border border-sf-border bg-sf-surface-muted px-5 py-5">
                <p className="text-[12px] font-medium tracking-[0.04em] text-sf-text-soft uppercase">
                  Readable view
                </p>
                {scopeDoc?.summary ? (
                  <p className="mt-3 text-[14px] leading-6 text-sf-text">
                    {scopeDoc.summary}
                  </p>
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

          <section className="sf-card px-5 py-5 md:px-6">
            <h2 className="text-[16px] font-semibold text-sf-text">Change requests</h2>
            <p className="mt-1 mb-4 text-[13px] text-sf-text-muted">
              Submit, edit while open, then approve / reject / ask to revise. Approve
              updates baseline and price when a proposed price is set.
            </p>

            {missingChangeRequestsTables ? (
              <Alert tone="warn" title="Database not ready for change requests">
                Open Supabase → SQL Editor and run these two files in order, then
                refresh this page:{" "}
                <code>supabase/migrations/20261205_change_requests.sql</code> then{" "}
                <code>supabase/migrations/20261207_change_request_decisions.sql</code>
                {changeRequestsError?.message ? (
                  <span className="mt-2 block text-[12.5px]">
                    Error: {changeRequestsError.message}
                  </span>
                ) : null}
              </Alert>
            ) : changeRequestsError ? (
              <Alert tone="warn" title="Could not load change requests">
                {changeRequestsError.message}
              </Alert>
            ) : (
              <ChangeRequestPanel
                organizationId={orgId}
                projectId={projectId}
                hasClient={Boolean(project.client_id)}
                canManage={canEdit}
                currency={project.currency}
                requests={requestItems}
              />
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <div className="sf-card px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Project details</h2>
            <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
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

          <div className="sf-card px-5 py-5">
            {portalTokensError?.message?.toLowerCase().includes("does not exist") ||
            portalTokensError?.code === "42P01" ? (
              <p className="text-[13px] text-sf-pending">
                Run <code>20261207_client_portal.sql</code> to enable client portal
                links.
              </p>
            ) : (
              <ProjectPortalLinks
                organizationId={orgId}
                projectId={projectId}
                hasClient={Boolean(project.client_id)}
                canManage={canEdit}
                tokens={portalTokens || []}
              />
            )}
          </div>

          <div className="sf-card px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Version history</h2>
            <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
              Snapshots only when you click Save as new version.
            </p>
            {(versions || []).length === 0 ? (
              <p className="text-[13px] text-sf-text-soft">No versions yet.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {(versions || []).map((version) => (
                  <li key={version.id}>
                    <Link
                      href={`/app/org/${orgId}/projects/${projectId}/versions/${version.id}`}
                      className="flex items-center justify-between rounded-[14px] border border-sf-border bg-sf-surface-muted px-3 py-2.5 text-[13px] transition-colors duration-150 hover:bg-white"
                    >
                      <span className="font-semibold text-sf-text">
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
        </aside>
      </div>
    </div>
  )
}

export default ProjectDetailPage
