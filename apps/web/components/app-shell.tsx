import Link from "next/link"
import { Building2, LogOut, Search } from "lucide-react"
import { signOut } from "@/app/actions/auth"
import { ShellNav } from "@/components/shell-nav"
import type { LucideIcon } from "lucide-react"

type NavItem = {
  href: string
  label: string
  exact?: boolean
  icon?: LucideIcon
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
    <div className="flex min-h-full bg-sf-canvas">
      <aside
        className="sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col border-r border-sf-border bg-sf-surface px-3 py-4 md:flex"
        aria-label="Primary"
      >
        <Link
          href="/app"
          className="flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 transition-colors duration-150 hover:bg-sf-canvas"
          aria-label="ScopeFlow home"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-sf-accent text-[12px] font-semibold text-white">
            SF
          </span>
          <span className="truncate text-[14px] font-semibold text-sf-text">
            ScopeFlow
          </span>
        </Link>

        <div className="mt-4 flex items-center gap-2 rounded-[10px] border border-sf-border px-2.5 py-2 text-[12.5px] text-sf-text-muted">
          <Building2 size={14} strokeWidth={1.75} aria-hidden />
          <span className="truncate font-medium text-sf-text">
            {orgName || "All workspaces"}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-sf-border bg-sf-canvas px-2.5 py-2 text-[12.5px] text-sf-text-soft">
          <Search size={14} strokeWidth={1.75} aria-hidden />
          <span>Search</span>
          <span className="ml-auto rounded border border-sf-border px-1.5 py-0.5 text-[10px]">
            ⌘K
          </span>
        </div>

        <ShellNav items={navItems} variant="sidebar" />

        <div className="mt-auto border-t border-sf-border pt-3">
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
        <header className="sticky top-0 z-10 flex h-12 items-center justify-between gap-3 border-b border-sf-border bg-sf-surface px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/app"
              className="text-[14px] font-semibold text-sf-text md:hidden"
              aria-label="ScopeFlow"
            >
              ScopeFlow
            </Link>
            <p className="hidden truncate text-[13px] font-medium text-sf-text-muted sm:block">
              {orgName || "Workspaces"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[14rem] truncate text-[12.5px] text-sf-text-soft sm:inline">
              {userEmail}
            </span>
            <form action={signOut} className="md:hidden">
              <button type="submit" className="sf-btn sf-btn-secondary text-xs">
                Sign out
              </button>
            </form>
          </div>
        </header>

        <ShellNav items={navItems} variant="mobile" />
        <div className="sf-page flex-1 px-4 py-5 md:px-6 md:py-6">{children}</div>
      </div>
    </div>
  )
}
