import Link from "next/link"
import { notFound } from "next/navigation"
import { ClientForm } from "@/components/client-form"
import { ClientInvitesPanel } from "@/components/client-invites-panel"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string; clientId: string }>
}

const statusBadge = (status: string) => {
  if (status === "active") return "sf-badge sf-badge-success"
  if (status === "done") return "sf-badge sf-badge-accent"
  return "sf-badge sf-badge-pending"
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "CL"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const ClientProfilePage = async ({ params }: PageProps) => {
  const { orgId, clientId } = await params
  const { allowed, org, role, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const { data: client, error } = await supabase
    .from("clients")
    .select("id, name, email, phone, notes, created_at")
    .eq("id", clientId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (error || !client) {
    notFound()
  }

  const [{ data: projects }, { data: invites, error: invitesError }] =
    await Promise.all([
      supabase
        .from("projects")
        .select(
          "id, name, status, currency, commercial_value, start_date, end_date"
        )
        .eq("organization_id", orgId)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false }),
      supabase
        .from("client_invites")
        .select("id, email, created_at")
        .eq("organization_id", orgId)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false }),
    ])

  const canManage = role === "owner"
  const missingInvitesTable =
    invitesError?.message?.toLowerCase().includes("does not exist") ||
    invitesError?.code === "42P01"

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-sf-text-muted">
        <Link href={`/app/org/${orgId}/clients`} className="sf-link">
          Clients
        </Link>
        <span>/</span>
        <span className="text-sf-text">{client.name}</span>
      </div>

      <section className="sf-card overflow-hidden">
        <div className="border-b border-sf-border bg-[linear-gradient(135deg,#ffffff_0%,#f7f8f4_55%,#f3f8c9_100%)] px-5 py-5 md:px-6 md:py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-sf-shell text-[15px] font-semibold text-sf-accent"
              aria-hidden
            >
              {getInitials(client.name)}
            </div>
            <div className="min-w-0 flex-1">
              <PageHeader
                eyebrow="Client profile"
                title={client.name}
                description="Contact details, notes, and every project linked to this account."
                actions={
                  <span className="sf-badge sf-badge-neutral">
                    {(projects || []).length} project
                    {(projects || []).length === 1 ? "" : "s"}
                  </span>
                }
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                    Email
                  </p>
                  <p className="mt-1 truncate text-[14px] font-semibold text-sf-text">
                    {client.email || "—"}
                  </p>
                </div>
                <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                    Phone
                  </p>
                  <p className="mt-1 truncate text-[14px] font-semibold text-sf-text">
                    {client.phone || "—"}
                  </p>
                </div>
                <div className="rounded-[16px] border border-sf-border bg-white/80 px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
                    Added
                  </p>
                  <p className="mt-1 text-[14px] font-semibold text-sf-text">
                    {new Date(client.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,22rem)_1fr]">
        <div className="flex flex-col gap-5">
          <section className="sf-card h-fit px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Account details</h2>
            <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
              Keep contact info current for portal invites.
            </p>
            <ClientForm
              organizationId={orgId}
              mode="edit"
              initialValues={client}
              submitLabel="Save profile"
              redirectOnCreate={false}
            />
          </section>

          <section className="sf-card h-fit px-5 py-5">
            {missingInvitesTable ? (
              <p className="text-[13px] text-sf-pending">
                Run <code>supabase/migrations/20261207_client_portal.sql</code> to
                enable portal invites.
              </p>
            ) : (
              <ClientInvitesPanel
                organizationId={orgId}
                clientId={clientId}
                invites={invites || []}
                canManage={canManage}
              />
            )}
          </section>
        </div>

        <section className="sf-card px-5 py-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-sf-text">
                Linked projects
              </h2>
              <p className="mt-1 text-[12.5px] text-sf-text-muted">
                Open a project to manage scope and change requests.
              </p>
            </div>
            <Link
              href={`/app/org/${orgId}/projects`}
              className="sf-btn sf-btn-secondary text-[12px]"
            >
              All projects
            </Link>
          </div>

          {(projects || []).length === 0 ? (
            <EmptyState
              title="No linked projects"
              description="Create a project and assign this client from the projects page."
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {(projects || []).map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/app/org/${orgId}/projects/${project.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-sf-border bg-sf-surface-muted px-4 py-3 transition-colors duration-150 hover:bg-white"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-sf-text">
                        {project.name}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-sf-text-muted">
                        {project.commercial_value != null
                          ? `${project.currency} ${project.commercial_value}`
                          : "No price set"}
                        {" · "}
                        {[project.start_date, project.end_date]
                          .filter(Boolean)
                          .join(" → ") || "No dates"}
                      </p>
                    </div>
                    <span className={statusBadge(project.status)}>
                      {project.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default ClientProfilePage
