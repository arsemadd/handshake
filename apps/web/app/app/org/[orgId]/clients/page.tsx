import { notFound } from "next/navigation"
import { ClientForm } from "@/components/client-form"
import { Alert } from "@/components/ui/alert"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
}

const ClientsPage = async ({ params }: PageProps) => {
  const { orgId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, name, email, phone, notes, created_at")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <section className="sf-card overflow-hidden">
        <div className="border-b border-sf-border bg-[linear-gradient(135deg,#ffffff_0%,#f7f8f4_55%,#f3f8c9_100%)] px-5 py-5 md:px-6">
          <PageHeader
            eyebrow="Client directory"
            title="Clients"
            description="People and companies you deliver for. Keep contact details close to the projects that depend on them."
            actions={
              <span className="sf-badge sf-badge-accent">
                {(clients || []).length} total
              </span>
            }
          />
        </div>
      </section>

      {error ? (
        <Alert tone="warn" title="Clients unavailable">
          {error.message}
        </Alert>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,20rem)_1fr]">
        <section className="sf-card h-fit px-5 py-5">
          <h2 className="text-[15px] font-semibold text-sf-text">New client</h2>
          <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
            Name is enough to start. Add email when you are ready for Day 10 client access.
          </p>
          <ClientForm organizationId={orgId} />
        </section>

        <section>
          {(clients || []).length === 0 ? (
            <EmptyState
              title="No clients"
              description="Add one when you are ready."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {(clients || []).map((client) => (
                <article
                  key={client.id}
                  className="sf-card px-4 py-4 transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[15px] font-semibold text-sf-text">
                        {client.name}
                      </h3>
                      <p className="mt-1 text-[13px] text-sf-text-muted">
                        {[client.email, client.phone].filter(Boolean).join(" · ") ||
                          "No contact yet"}
                      </p>
                    </div>
                    <span className="sf-badge sf-badge-neutral">Client</span>
                  </div>
                  <p className="mt-3 text-[13px] leading-5 text-sf-text-muted">
                    {client.notes || "No notes yet."}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ClientsPage
