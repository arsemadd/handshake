import Link from "next/link"
import { Building2, LogOut, Search } from "lucide-react"
import { signOut } from "@/app/actions/auth"
import { ShellNav, type NavIconName } from "@/components/shell-nav"

type NavItem = {
  href: string
  label: string
  exact?: boolean
  icon?: NavIconName
}

type AppShellProps = {
  userEmail?: string | null
  orgName?: string | null
  navItems: NavItem[]
  children: React.ReactNode
}

export const AppShell = ({
  userEmail,
  orgName,
  navItems,
  children,
}: AppShellProps) => {
  return (
    <div className="min-h-full bg-sf-canvas">
      <div className="flex min-h-screen">
        <aside
          className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-sf-border bg-sf-surface px-3 py-4 md:flex print:hidden"
          aria-label="Primary"
        >
          <Link
            href="/app"
            className="flex items-center gap-3 rounded-[14px] px-2 py-2 transition-colors duration-150 hover:bg-sf-surface-muted"
            aria-label="Handshake home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-sf-shell text-[12px] font-semibold text-sf-accent">
              HS
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[15px] font-semibold text-sf-text">
                Handshake
              </span>
              <span className="block text-[11.5px] text-sf-text-soft">
                Scope, changes, approvals
              </span>
            </div>
          </Link>

          <div className="mt-5 rounded-[16px] border border-sf-border bg-sf-surface-muted px-3 py-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-sf-text-soft">
              Workspace
            </p>
            <div className="mt-2 flex items-center gap-2 text-[13px] text-sf-text">
              <Building2 size={14} strokeWidth={1.75} aria-hidden />
              <span className="truncate font-medium">{orgName || "All workspaces"}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-[14px] border border-sf-border bg-white px-3 py-2.5 text-[12.5px] text-sf-text-soft">
            <Search size={14} strokeWidth={1.75} aria-hidden />
            <span>Search</span>
            <span className="ml-auto rounded-full border border-sf-border px-2 py-0.5 text-[10px]">
              ⌘K
            </span>
          </div>

          <ShellNav items={navItems} variant="sidebar" />

          <div className="mt-auto border-t border-sf-border pt-4">
            <p className="truncate px-2 text-[12px] text-sf-text-soft">{userEmail}</p>
            <form action={signOut} className="mt-2">
              <button
                type="submit"
                className="sf-btn sf-btn-ghost w-full justify-start text-[12.5px]"
              >
                <LogOut size={14} strokeWidth={1.75} aria-hidden />
                Sign out
              </button>
            </form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex min-h-[64px] items-center justify-between gap-3 border-b border-sf-border bg-sf-surface/95 px-4 backdrop-blur md:px-6 print:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/app"
                className="rounded-full border border-sf-border bg-white px-3 py-1.5 text-[13px] font-semibold text-sf-text md:hidden"
                aria-label="Handshake"
              >
                Handshake
              </Link>
              <div className="hidden sm:block">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-sf-text-soft">
                  Workspace
                </p>
                <p className="truncate text-[14px] font-medium text-sf-text">
                  {orgName || "Workspaces"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden max-w-[14rem] truncate rounded-full border border-sf-border bg-sf-surface-muted px-3 py-1.5 text-[12px] text-sf-text-muted sm:inline">
                {userEmail}
              </span>
              <form action={signOut} className="md:hidden">
                <button type="submit" className="sf-btn sf-btn-secondary text-xs">
                  Sign out
                </button>
              </form>
            </div>
          </header>

          <div className="print:hidden">
            <ShellNav items={navItems} variant="mobile" />
          </div>
          <div className="sf-page flex-1 px-4 py-5 md:px-6 md:py-6 print:p-0">{children}</div>
        </div>
      </div>
    </div>
  )
}
