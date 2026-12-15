import { notFound } from "next/navigation"
import { ClientsDirectory } from "@/components/clients-directory"
import { Alert } from "@/components/ui/alert"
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

  const [{ data: clients, error }, { data: projects }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, name, email, phone, notes, created_at")
      .eq("organization_id", orgId)
      .order("name", { ascending: true }),
    supabase
      .from("projects")
      .select("id, client_id")
      .eq("organization_id", orgId),
  ])

  const projectCountByClient = (projects || []).reduce<Record<string, number>>(
    (acc, project) => {
      if (!project.client_id) return acc
      acc[project.client_id] = (acc[project.client_id] || 0) + 1
      return acc
    },
    {}
  )

  const directoryItems = (clients || []).map((client) => ({
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    notes: client.notes,
    created_at: client.created_at,
    projectCount: projectCountByClient[client.id] || 0,
  }))

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Accounts"
        title="Clients"
        description="Searchable account grid. Open a profile for contact details and linked projects."
        actions={
          <span className="sf-badge sf-badge-accent">
            {directoryItems.length} total
          </span>
        }
      />

      {error ? (
        <Alert tone="warn" title="Clients unavailable">
          {error.message}
        </Alert>
      ) : null}

      <ClientsDirectory organizationId={orgId} clients={directoryItems} />
    </div>
  )
}

export default ClientsPage
