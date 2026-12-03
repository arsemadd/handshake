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
      <PageHeader
        title="Clients"
        description="Companies and people you deliver for."
      />

      {error ? (
        <Alert tone="warn" title="Clients unavailable">
          {error.message}
        </Alert>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,18.5rem)_1fr]">
        <section className="sf-card h-fit px-4 py-4">
          <h2 className="text-[14px] font-semibold text-sf-text">New client</h2>
          <p className="mt-1 mb-4 text-[12.5px] text-sf-text-muted">
            Name is enough to start.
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
            <div className="sf-table-wrap">
              <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
                <p className="text-[13px] font-medium text-sf-text-muted">
                  Sorted by newest
                </p>
                <span className="text-[12.5px] text-sf-text-soft">
                  {(clients || []).length} total
                </span>
              </div>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-sf-canvas/70">
                    <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                      Name
                    </th>
                    <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                      Contact
                    </th>
                    <th className="hidden px-4 py-2.5 text-[12px] font-medium text-sf-text-muted sm:table-cell">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(clients || []).map((client) => (
                    <tr
                      key={client.id}
                      className="border-t border-sf-border transition-colors duration-150 hover:bg-sf-canvas/60"
                    >
                      <td className="px-4 py-3 text-[14px] font-medium text-sf-text">
                        {client.name}
                      </td>
                      <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                        {[client.email, client.phone].filter(Boolean).join(" · ") ||
                          "—"}
                      </td>
                      <td className="hidden max-w-xs truncate px-4 py-3 text-[13.5px] text-sf-text-muted sm:table-cell">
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
