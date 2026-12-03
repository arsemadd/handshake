import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { WorkspaceForm } from "@/components/workspace-form"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Alert } from "@/components/ui/alert"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"

type Org = {
  id: string
  name: string
}

const AppHomePage = async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: memberships, error } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name)")
    .eq("user_id", user!.id)

  const workspaces = (memberships || []).flatMap((row) => {
    const orgValue = row.organizations as Org | Org[] | null
    const org = Array.isArray(orgValue) ? orgValue[0] : orgValue
    if (!org) return []
    return [{ role: row.role as string, org }]
  })
  const hasWorkspace = workspaces.length > 0

  return (
    <WorkspaceShell userEmail={user?.email}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <PageHeader
          eyebrow="Account"
          title="Workspaces"
          description="One agency. One quiet place for clients and projects."
        />

        {error ? (
          <Alert tone="warn" title="Database">
            Run the grant SQL if you see permission denied. Do not create the same
            workspace twice.
            <p className="mt-1">{error.message}</p>
          </Alert>
        ) : null}

        {hasWorkspace ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-bold tracking-wide text-sf-text-muted uppercase">
              Yours
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {workspaces.map((row) => (
                <li key={row.org.id}>
                  <Link
                    href={`/app/org/${row.org.id}`}
                    className="sf-card block px-5 py-4 transition-[background-color] hover:bg-sf-surface"
                    aria-label={`Open ${row.org.name}`}
                  >
                    <p className="text-base font-extrabold text-sf-text">
                      {row.org.name}
                    </p>
                    <p className="mt-1 text-sm text-sf-text-muted">{row.role}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <EmptyState
            title="No workspace yet"
            description="Create your agency workspace. You become the owner."
          />
        )}

        <section className="sf-card max-w-lg px-5 py-5">
          <h2 className="text-base font-extrabold text-sf-text">
            {hasWorkspace ? "Add workspace" : "Create workspace"}
          </h2>
          <p className="mt-1 mb-4 text-sm text-sf-text-muted">
            Name only. Keep it clear.
          </p>
          <WorkspaceForm />
        </section>
      </div>
    </WorkspaceShell>
  )
}

export default AppHomePage
