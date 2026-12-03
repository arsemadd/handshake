import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { signOut } from "@/app/actions/auth"
import { WorkspaceForm } from "@/components/workspace-form"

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
    <main className="mx-auto flex min-h-full max-w-2xl flex-col gap-8 px-6 py-16">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm tracking-wide text-zinc-500 uppercase">App</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Your workspaces</h1>
          <p className="mt-2 text-sm text-zinc-600">Signed in as {user?.email}</p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded border border-zinc-300 px-3 py-1.5 text-sm"
          >
            Sign out
          </button>
        </form>
      </div>

      {error ? (
        <div className="rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Database error</p>
          <p className="mt-1">
            If you see “permission denied”, run{" "}
            <code>supabase/migrations/20261203_grant_table_access.sql</code> in the
            Supabase SQL Editor, then refresh. Do not create the same workspace twice.
          </p>
          <p className="mt-1 text-amber-800">{error.message}</p>
        </div>
      ) : null}

      {hasWorkspace ? (
        <ul className="flex flex-col gap-2">
          {workspaces.map((row) => (
            <li
              key={row.org.id}
              className="rounded border border-zinc-200 px-4 py-3 text-sm"
            >
              <Link
                href={`/app/org/${row.org.id}`}
                className="font-medium underline"
              >
                {row.org.name}
              </Link>
              <span className="text-zinc-500"> · {row.role}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-zinc-700">
            No workspace yet. Create your agency workspace. Only an owner creates the
            first one.
          </p>
          <WorkspaceForm />
        </div>
      )}

      {hasWorkspace ? (
        <div className="flex flex-col gap-3 border-t border-zinc-200 pt-6">
          <h2 className="text-lg font-medium">Create another workspace</h2>
          <p className="text-sm text-zinc-600">
            Allowed: one person can belong to more than one agency.
          </p>
          <WorkspaceForm />
        </div>
      ) : null}

      <p className="text-xs text-zinc-500">
        Open a workspace to manage clients and projects.
      </p>
    </main>
  )
}

export default AppHomePage
