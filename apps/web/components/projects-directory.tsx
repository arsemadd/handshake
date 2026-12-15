"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { ProjectForm } from "@/components/project-form"
import { EmptyState } from "@/components/ui/empty-state"
import { Modal } from "@/components/ui/modal"

export type ProjectDirectoryItem = {
  id: string
  name: string
  status: string
  currency: string
  commercial_value: number | null
  start_date: string | null
  end_date: string | null
  client_id: string | null
  client_name: string | null
}

type ClientOption = {
  id: string
  name: string
}

type ProjectsDirectoryProps = {
  organizationId: string
  projects: ProjectDirectoryItem[]
  clients: ClientOption[]
}

type FilterKey =
  | "all"
  | "draft"
  | "active"
  | "done"
  | "has_client"
  | "no_client"

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "active", label: "Active" },
  { key: "done", label: "Done" },
  { key: "has_client", label: "Has client" },
  { key: "no_client", label: "No client" },
]

const statusBadge = (status: string) => {
  if (status === "active") return "sf-badge sf-badge-success"
  if (status === "done") return "sf-badge sf-badge-accent"
  return "sf-badge sf-badge-pending"
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "PR"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export const ProjectsDirectory = ({
  organizationId,
  projects,
  clients,
}: ProjectsDirectoryProps) => {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterKey>("all")
  const [open, setOpen] = useState(false)

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return projects.filter((project) => {
      if (filter === "draft" && project.status !== "draft") return false
      if (filter === "active" && project.status !== "active") return false
      if (filter === "done" && project.status !== "done") return false
      if (filter === "has_client" && !project.client_id) return false
      if (filter === "no_client" && project.client_id) return false

      if (!normalizedQuery) return true

      const haystack = [
        project.name,
        project.client_name || "",
        project.status,
        project.currency,
        project.commercial_value != null ? String(project.commercial_value) : "",
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [filter, projects, query])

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
            placeholder="Search project, client, status, price"
            aria-label="Search projects"
          />
        </div>

        <button
          type="button"
          className="sf-btn sf-btn-primary self-start"
          onClick={() => setOpen(true)}
          aria-label="Add project"
        >
          <Plus size={15} strokeWidth={1.75} aria-hidden />
          Add project
        </button>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Project filters"
      >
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
          Showing {filteredProjects.length} of {projects.length}
        </p>
        <p>Click a card to open the profile</p>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          title={projects.length === 0 ? "No projects yet" : "No matches"}
          description={
            projects.length === 0
              ? "Add a project to start scope, versions, and change requests."
              : "Try another search or filter."
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const timeline =
              [project.start_date, project.end_date].filter(Boolean).join(" → ") ||
              "No dates yet"
            const price =
              project.commercial_value != null
                ? `${project.currency} ${project.commercial_value}`
                : "No price set"

            return (
              <Link
                key={project.id}
                href={`/app/org/${organizationId}/projects/${project.id}`}
                className="group sf-card block px-4 py-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-sf-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-accent"
                aria-label={`Open ${project.name} profile`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-sf-shell text-[13px] font-semibold text-sf-accent"
                    aria-hidden
                  >
                    {getInitials(project.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-[15px] font-semibold text-sf-text group-hover:underline">
                        {project.name}
                      </h3>
                      <span className={statusBadge(project.status)}>
                        {project.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[13px] text-sf-text-muted">
                      {project.client_name || "No client linked"}
                    </p>
                    <div className="mt-3 flex flex-col gap-1 text-[12.5px] leading-5 text-sf-text-soft">
                      <span>{price}</span>
                      <span>{timeline}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <Modal
        open={open}
        title="Add project"
        description="Create a project, then open the profile for scope, price, and change requests."
        onClose={() => setOpen(false)}
      >
        <ProjectForm
          organizationId={organizationId}
          clients={clients}
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </div>
  )
}
