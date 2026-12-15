"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { ClientForm } from "@/components/client-form"
import { EmptyState } from "@/components/ui/empty-state"
import { Modal } from "@/components/ui/modal"

export type ClientDirectoryItem = {
  id: string
  name: string
  email: string | null
  phone: string | null
  notes: string | null
  created_at: string
  projectCount: number
}

type ClientsDirectoryProps = {
  organizationId: string
  clients: ClientDirectoryItem[]
}

type FilterKey = "all" | "has_contact" | "missing_contact" | "has_projects" | "no_projects"

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "has_contact", label: "Has contact" },
  { key: "missing_contact", label: "Missing contact" },
  { key: "has_projects", label: "Has projects" },
  { key: "no_projects", label: "No projects" },
]

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "CL"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export const ClientsDirectory = ({
  organizationId,
  clients,
}: ClientsDirectoryProps) => {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterKey>("all")
  const [open, setOpen] = useState(false)

  const filteredClients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return clients.filter((client) => {
      const hasContact = Boolean(client.email || client.phone)
      const hasProjects = client.projectCount > 0

      if (filter === "has_contact" && !hasContact) return false
      if (filter === "missing_contact" && hasContact) return false
      if (filter === "has_projects" && !hasProjects) return false
      if (filter === "no_projects" && hasProjects) return false

      if (!normalizedQuery) return true

      const haystack = [
        client.name,
        client.email || "",
        client.phone || "",
        client.notes || "",
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [clients, filter, query])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sf-text-soft"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="sf-input pl-10"
            placeholder="Search name, email, phone, notes"
            aria-label="Search clients"
          />
        </div>

        <button
          type="button"
          className="sf-btn sf-btn-primary self-start"
          onClick={() => setOpen(true)}
          aria-label="Add client"
        >
          <Plus size={15} strokeWidth={1.75} aria-hidden />
          Add client
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Client filters">
        {filters.map((item) => {
          const isActive = filter === item.key
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={
                isActive
                  ? "rounded-full border border-sf-shell bg-sf-shell px-3.5 py-1.5 text-[12.5px] font-semibold text-sf-accent"
                  : "rounded-full border border-sf-border bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-sf-text-muted hover:border-sf-border-strong hover:text-sf-text"
              }
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between text-[12.5px] text-sf-text-soft">
        <p>
          Showing {filteredClients.length} of {clients.length}
        </p>
        <p>Click a card to open the profile</p>
      </div>

      {filteredClients.length === 0 ? (
        <EmptyState
          title={clients.length === 0 ? "No clients yet" : "No matches"}
          description={
            clients.length === 0
              ? "Add your first client account to start linking projects."
              : "Try another search or filter."
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredClients.map((client) => (
            <Link
              key={client.id}
              href={`/app/org/${organizationId}/clients/${client.id}`}
              className="group sf-card block px-4 py-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-sf-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent"
              aria-label={`Open ${client.name} profile`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-sf-shell text-[13px] font-semibold text-sf-accent"
                  aria-hidden
                >
                  {getInitials(client.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-[15px] font-semibold text-sf-text group-hover:underline">
                      {client.name}
                    </h3>
                    <span className="sf-badge sf-badge-neutral shrink-0">
                      {client.projectCount} project
                      {client.projectCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[13px] text-sf-text-muted">
                    {[client.email, client.phone].filter(Boolean).join(" · ") ||
                      "No contact yet"}
                  </p>
                  <p className="mt-3 line-clamp-2 text-[12.5px] leading-5 text-sf-text-soft">
                    {client.notes || "No notes yet."}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal
        open={open}
        title="Add client"
        description="Create an account, then open the profile to manage projects and details."
        onClose={() => setOpen(false)}
      >
        <ClientForm
          organizationId={organizationId}
          onSuccess={() => setOpen(false)}
          redirectOnCreate
        />
      </Modal>
    </div>
  )
}
