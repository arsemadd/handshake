import Link from "next/link"

type OrgNavProps = {
  orgId: string
  orgName: string
}

export const OrgNav = ({ orgId, orgName }: OrgNavProps) => {
  const base = `/app/org/${orgId}`
  return (
    <div className="flex flex-col gap-3 border-b border-zinc-200 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm tracking-wide text-zinc-500 uppercase">Workspace</p>
          <h1 className="text-xl font-semibold tracking-tight">{orgName}</h1>
        </div>
        <Link href="/app" className="text-sm text-zinc-600 underline">
          All workspaces
        </Link>
      </div>
      <nav className="flex flex-wrap gap-3 text-sm" aria-label="Workspace">
        <Link className="underline" href={base}>
          Overview
        </Link>
        <Link className="underline" href={`${base}/clients`}>
          Clients
        </Link>
        <Link className="underline" href={`${base}/projects`}>
          Projects
        </Link>
      </nav>
    </div>
  )
}
