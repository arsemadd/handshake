import Link from "next/link"
import { signOut } from "@/app/actions/auth"
import { ShellNav } from "@/components/shell-nav"

type NavItem = {
  href: string
  label: string
  exact?: boolean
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
    <div className="flex min-h-full bg-sf-bg">
      <aside
        className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sf-navy-edge bg-sf-navy px-4 py-5 md:flex"
        aria-label="Primary"
      >
        <Link
          href="/app"
          className="px-2 text-lg font-extrabold tracking-tight text-white"
          aria-label="ScopeFlow home"
        >
          ScopeFlow
        </Link>
        <p className="mt-3 truncate px-2 text-xs font-semibold text-[#9eb6de]">
          {orgName || "Workspaces"}
        </p>
        <ShellNav items={navItems} variant="sidebar" />
        <div className="mt-auto border-t border-sf-navy-edge pt-4">
          <p className="truncate px-2 text-xs text-[#9eb6de]">{userEmail}</p>
          <form action={signOut} className="mt-3 px-1">
            <button type="submit" className="sf-btn sf-btn-ghost w-full text-xs">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b-[1.5px] border-sf-border bg-sf-bg px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/app"
              className="font-extrabold text-sf-navy md:hidden"
              aria-label="ScopeFlow"
            >
              ScopeFlow
            </Link>
            <p className="hidden truncate text-sm font-semibold text-sf-text-muted sm:block">
              {orgName || "All workspaces"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[14rem] truncate text-xs font-semibold text-sf-text-muted sm:inline">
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
        <div className="sf-page flex-1 px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
    </div>
  )
}
