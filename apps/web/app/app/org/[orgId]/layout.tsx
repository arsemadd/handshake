import { notFound } from "next/navigation"
import { BriefcaseBusiness, Building2, FolderKanban, LayoutDashboard } from "lucide-react"
import { AppShell } from "@/components/app-shell"
import { requireOrgAccess } from "@/lib/org"

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ orgId: string }>
}

const OrgLayout = async ({ children, params }: LayoutProps) => {
  const { orgId } = await params
  const { allowed, org, user } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const base = `/app/org/${orgId}`

  return (
    <AppShell
      userEmail={user?.email}
      orgName={org.name}
      navItems={[
        { href: base, label: "Overview", exact: true, icon: LayoutDashboard },
        { href: `${base}/clients`, label: "Clients", icon: Building2 },
        { href: `${base}/projects`, label: "Projects", icon: FolderKanban },
        { href: "/app", label: "Workspaces", exact: true, icon: BriefcaseBusiness },
      ]}
    >
      {children}
    </AppShell>
  )
}

export default OrgLayout
