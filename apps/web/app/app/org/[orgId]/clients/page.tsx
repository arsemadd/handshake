import { notFound } from "next/navigation"
import { ClientForm } from "@/components/client-form"
import { OrgNav } from "@/components/org-nav"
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
    <main className="mx-auto flex min-h-full max-w-2xl flex-col gap-8 px-6 py-16">
      <OrgNav orgId={orgId} orgName={org.name} />
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Add client</h2>
        <ClientForm organizationId={orgId} />
      </section>
      {error ? (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {error.message}. If the table is missing, run{" "}
          <code>supabase/migrations/20261203_clients_projects.sql</code>.
        </p>
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Clients</h2>
        {(clients || []).length === 0 ? (
          <p className="text-sm text-zinc-600">No clients yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {(clients || []).map((client) => (
              <li
                key={client.id}
                className="rounded border border-zinc-200 px-4 py-3 text-sm"
              >
                <p className="font-medium">{client.name}</p>
                <p className="text-zinc-500">
                  {[client.email, client.phone].filter(Boolean).join(" · ") || "No contact yet"}
                </p>
                {client.notes ? (
                  <p className="mt-1 text-zinc-600">{client.notes}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default ClientsPage
