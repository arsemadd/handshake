"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BriefcaseBusiness,
  Building2,
  FolderKanban,
  LayoutDashboard,
  Receipt,
  type LucideIcon,
} from "lucide-react"

export type NavIconName =
  | "overview"
  | "clients"
  | "projects"
  | "invoices"
  | "workspaces"

type NavItem = {
  href: string
  label: string
  exact?: boolean
  icon?: NavIconName
}

type ShellNavProps = {
  items: NavItem[]
  variant: "sidebar" | "mobile"
}

const iconMap: Record<NavIconName, LucideIcon> = {
  overview: LayoutDashboard,
  clients: Building2,
  projects: FolderKanban,
  invoices: Receipt,
  workspaces: BriefcaseBusiness,
}

const isActive = (pathname: string, href: string, exact?: boolean) => {
  if (exact || href === "/app") {
    return pathname === href
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export const ShellNav = ({ items, variant }: ShellNavProps) => {
  const pathname = usePathname()

  if (variant === "mobile") {
    return (
      <nav
        className="flex gap-2 overflow-x-auto border-b border-sf-border bg-sf-surface px-4 py-2 md:hidden"
        aria-label="Mobile"
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href, item.exact)
          const Icon = item.icon ? iconMap[item.icon] : null
          return (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={
                active
                  ? "inline-flex whitespace-nowrap rounded-full bg-sf-shell px-3 py-2 text-xs font-semibold text-sf-accent"
                  : "inline-flex whitespace-nowrap rounded-full border border-sf-border bg-white px-3 py-2 text-xs font-medium text-sf-text-muted"
              }
              aria-current={active ? "page" : undefined}
            >
              {Icon ? <Icon size={14} strokeWidth={1.75} aria-hidden /> : null}
              {item.label}
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className="mt-5 flex flex-col gap-1" aria-label="Workspace">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exact)
        const Icon = item.icon ? iconMap[item.icon] : null
        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            className={
              active
                ? "flex items-center gap-2.5 rounded-[14px] bg-sf-accent px-3 py-2.5 text-[13.5px] font-semibold text-sf-accent-strong transition-colors duration-150"
                : "flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-[13.5px] font-medium text-sf-text-muted transition-colors duration-150 hover:bg-sf-surface-muted hover:text-sf-text"
            }
            aria-current={active ? "page" : undefined}
          >
            {Icon ? <Icon size={16} strokeWidth={1.75} aria-hidden /> : null}
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
