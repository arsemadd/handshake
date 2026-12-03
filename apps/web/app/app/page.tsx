import Link from "next/link"
import { ArrowUpRight, Plus } from "lucide-react"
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
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <PageHeader
          title="Workspaces"
          description="Choose an agency workspace to manage clients and projects."
        />

        {error ? (
          <Alert tone="warn" title="Database">
            Run the grant SQL if you see permission denied.
            <p className="mt-1">{error.message}</p>
          </Alert>
        ) : null}

        {hasWorkspace ? (
          <section className="sf-table-wrap">
            <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
              <p className="text-[13px] font-medium text-sf-text-muted">
                {workspaces.length} workspace{workspaces.length === 1 ? "" : "s"}
              </p>
            </div>
            <ul>
              {workspaces.map((row, index) => (
                <li
                  key={row.org.id}
                  className={
                    index === workspaces.length - 1
                      ? undefined
                      : "border-b border-sf-border"
                  }
                >
                  <Link
                    href={`/app/org/${row.org.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-sf-canvas"
                    aria-label={`Open ${row.org.name}`}
                  >
                    <div>
                      <p className="text-[14.5px] font-semibold text-sf-text">
                        {row.org.name}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-sf-text-muted">
                        {row.role}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      className="text-sf-text-soft"
                      aria-hidden
                    />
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

        <section className="sf-card max-w-md px-5 py-5">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={16} strokeWidth={1.75} className="text-sf-accent" aria-hidden />
            <h2 className="text-[15px] font-semibold text-sf-text">
              {hasWorkspace ? "Add workspace" : "Create workspace"}
            </h2>
          </div>
          <WorkspaceForm />
        </section>
      </div>
    </WorkspaceShell>
  )
}

export default AppHomePage
