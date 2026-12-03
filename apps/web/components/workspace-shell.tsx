import { BriefcaseBusiness } from "lucide-react"
import { AppShell } from "@/components/app-shell"

type WorkspaceShellProps = {
  userEmail?: string | null
  children: React.ReactNode
}

export const WorkspaceShell = ({ userEmail, children }: WorkspaceShellProps) => {
  return (
    <AppShell
      userEmail={userEmail}
      navItems={[
        {
          href: "/app",
          label: "Workspaces",
          exact: true,
          icon: BriefcaseBusiness,
        },
      ]}
    >
      {children}
    </AppShell>
  )
}
