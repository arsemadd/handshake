"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

type NavItem = {
  href: string
  label: string
  exact?: boolean
}

type ShellNavProps = {
  items: NavItem[]
  variant: "sidebar" | "mobile"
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
        className="flex gap-2 overflow-x-auto border-b border-sf-border-soft bg-sf-surface px-4 py-2 md:hidden"
        aria-label="Mobile"
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href, item.exact)
          return (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={
                active
                  ? "sf-btn sf-btn-primary whitespace-nowrap text-xs"
                  : "sf-btn sf-btn-secondary whitespace-nowrap text-xs"
              }
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className="mt-8 flex flex-col gap-1" aria-label="Workspace">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exact)
        return (
          <Link
            key={`${item.href}-${item.label}`}
            href={item.href}
            className={
              active
                ? "rounded-[8px] border border-sf-blue px-3 py-2 text-sm font-bold text-white"
                : "rounded-[8px] border border-transparent px-3 py-2 text-sm font-semibold text-[#c7d7f5] hover:border-sf-navy-edge hover:text-white"
            }
            style={
              active
                ? {
                    background:
                      "color-mix(in srgb, var(--sf-blue) 18%, transparent)",
                  }
                : undefined
            }
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
