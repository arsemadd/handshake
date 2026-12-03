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
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <PageHeader
        eyebrow="Directory"
        title="Clients"
        description="People and companies you work with."
      />

      {error ? (
        <Alert tone="warn" title="Clients unavailable">
          {error.message}. Run{" "}
          <code className="font-semibold">20261203_clients_projects.sql</code> if
          tables are missing.
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,20rem)_1fr]">
        <section className="sf-card h-fit px-5 py-5">
          <h2 className="text-base font-extrabold text-sf-text">New client</h2>
          <p className="mt-1 mb-4 text-sm text-sf-text-muted">Name is enough.</p>
          <ClientForm organizationId={orgId} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold tracking-wide text-sf-text-muted uppercase">
            List
          </h2>
          {(clients || []).length === 0 ? (
            <EmptyState
              title="No clients"
              description="Add one when you are ready."
            />
          ) : (
            <div className="overflow-hidden rounded-[8px] border-[1.5px] border-sf-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-sf-surface">
                  <tr>
                    <th className="border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text">
                      Name
                    </th>
                    <th className="border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text">
                      Contact
                    </th>
                    <th className="hidden border-b-[1.5px] border-sf-border px-4 py-3 font-bold text-sf-text sm:table-cell">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(clients || []).map((client) => (
                    <tr key={client.id} className="align-top">
                      <td className="border-b border-sf-border-soft px-4 py-3 font-bold text-sf-text">
                        {client.name}
                      </td>
                      <td className="border-b border-sf-border-soft px-4 py-3 text-sf-text-muted">
                        {[client.email, client.phone].filter(Boolean).join(" · ") ||
                          "—"}
                      </td>
                      <td className="hidden border-b border-sf-border-soft px-4 py-3 text-sf-text-muted sm:table-cell">
                        {client.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ClientsPage
