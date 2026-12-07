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
    <div className="min-h-full bg-sf-canvas px-3 py-3 md:px-4 md:py-4">
      <div className="flex min-h-[calc(100vh-1.5rem)] gap-3 md:gap-4">
      <aside
        className="sticky top-0 hidden h-[calc(100vh-2rem)] w-[266px] shrink-0 flex-col rounded-[28px] border border-sf-shell-border bg-sf-shell px-4 py-4 text-white shadow-[var(--sf-shadow-shell)] md:flex"
        aria-label="Primary"
      >
        <Link
          href="/app"
          className="flex items-center gap-3 rounded-[18px] px-2 py-2 transition-colors duration-150 hover:bg-white/6"
          aria-label="ScopeFlow home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[14px] bg-sf-accent text-[12px] font-semibold text-sf-accent-strong">
            SC
          </span>
          <div className="min-w-0">
            <span className="block truncate text-[15px] font-semibold text-white">ScopeFlow</span>
            <span className="block text-[11.5px] text-white/55">Scope, changes, approvals</span>
          </div>
        </Link>

        <div className="mt-5 rounded-[22px] border border-white/8 bg-white/6 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
            Workspace
          </p>
          <div className="mt-2 flex items-center gap-2 rounded-[16px] border border-white/8 bg-white/6 px-3 py-3 text-[12.5px] text-white/72">
          <Building2 size={14} strokeWidth={1.75} aria-hidden />
          <span className="truncate font-medium text-white">
            {orgName || "All workspaces"}
          </span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-[16px] border border-white/8 bg-white/6 px-3 py-2.5 text-[12.5px] text-white/52">
          <Search size={14} strokeWidth={1.75} aria-hidden />
          <span>Search</span>
          <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/45">
            ⌘K
          </span>
        </div>

        <ShellNav items={navItems} variant="sidebar" />

        <div className="mt-5 rounded-[22px] border border-white/8 bg-white/6 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
            Week 1
          </p>
          <p className="mt-2 text-[13px] leading-5 text-white/78">
            Keep the first flow calm: client, project, agreed scope, version history.
          </p>
        </div>

        <div className="mt-auto border-t border-white/8 pt-4">
          <p className="truncate px-2 text-[12px] text-white/45">{userEmail}</p>
          <form action={signOut} className="mt-2">
            <button
              type="submit"
              className="sf-btn sf-btn-ghost w-full justify-start border border-white/8 text-[12.5px] text-white/72"
            >
              <LogOut size={14} strokeWidth={1.75} aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 mb-3 flex min-h-[72px] items-center justify-between gap-3 rounded-[28px] border border-sf-shell-border bg-sf-shell px-4 py-3 text-white shadow-[var(--sf-shadow-shell)] md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/app"
              className="rounded-full bg-white/8 px-3 py-1.5 text-[13px] font-semibold text-white md:hidden"
              aria-label="ScopeFlow"
            >
              ScopeFlow
            </Link>
            <div className="hidden sm:block">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
                Workspace
              </p>
              <p className="truncate text-[14px] font-medium text-white/80">
              {orgName || "Workspaces"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[14rem] truncate rounded-full border border-white/8 bg-white/6 px-3 py-1.5 text-[12px] text-white/62 sm:inline">
              {userEmail}
            </span>
            <form action={signOut} className="md:hidden">
              <button
                type="submit"
                className="rounded-full border border-white/8 bg-white/8 px-3 py-1.5 text-xs font-medium text-white"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        <ShellNav items={navItems} variant="mobile" />
        <div className="sf-page flex-1 px-4 py-5 md:px-6 md:py-6">{children}</div>
      </div>
      </div>
    </div>
  )
}
