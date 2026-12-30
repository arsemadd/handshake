"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import {
  invoiceDisplayStatus,
  invoiceStatusBadge,
  money,
  paidByInvoice,
  type InvoiceRecord,
  type PaymentRecord,
} from "@/lib/finance"

export type InvoiceDirectoryItem = InvoiceRecord & {
  project_name: string
  client_name: string | null
}

type FilterKey = "all" | "issued" | "partial" | "paid" | "overdue" | "void" | "draft"

type InvoicesDirectoryProps = {
  organizationId: string
  invoices: InvoiceDirectoryItem[]
  payments: PaymentRecord[]
  initialFilter?: FilterKey
}

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "issued", label: "Issued" },
  { key: "partial", label: "Partial" },
  { key: "paid", label: "Paid" },
  { key: "overdue", label: "Overdue" },
  { key: "draft", label: "Draft" },
  { key: "void", label: "Void" },
]

const isFilterKey = (value: string | undefined): value is FilterKey =>
  Boolean(value && filters.some((item) => item.key === value))

export const InvoicesDirectory = ({
  organizationId,
  invoices,
  payments,
  initialFilter = "all",
}: InvoicesDirectoryProps) => {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterKey>(
    isFilterKey(initialFilter) ? initialFilter : "all"
  )
  const paidMap = useMemo(() => paidByInvoice(payments), [payments])
  const hasActiveFilters = filter !== "all" || query.trim().length > 0

  const handleResetFilters = () => {
    setQuery("")
    setFilter("all")
  }

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return invoices
      .map((invoice) => {
        const paid = paidMap[invoice.id] || 0
        const display = invoiceDisplayStatus(invoice, paid)
        return { invoice, paid, display }
      })
      .filter(({ invoice, display }) => {
        if (filter !== "all" && display !== filter) return false
        if (!normalized) return true
        const haystack = [
          invoice.invoice_number,
          invoice.project_name,
          invoice.client_name || "",
          invoice.notes || "",
          display,
        ]
          .join(" ")
          .toLowerCase()
        return haystack.includes(normalized)
      })
  }, [filter, invoices, paidMap, query])

  return (
    <div className="flex flex-col gap-4">
      <div className="sf-card flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search
            size={15}
            strokeWidth={1.75}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sf-text-soft"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="sf-input h-10 py-2 pl-9 text-[13px]"
            placeholder="Search invoices"
            aria-label="Search invoices"
          />
        </div>
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Invoice filters"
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
                    ? "rounded-full border border-sf-shell bg-sf-shell px-3 py-1 text-[12px] font-semibold text-sf-accent"
                    : "rounded-full border border-sf-border bg-white px-3 py-1 text-[12px] font-medium text-sf-text-muted hover:border-sf-border-strong hover:text-sf-text"
                }
                onClick={() => setFilter(item.key)}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="sf-table-wrap overflow-x-auto">
        <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
          <p className="text-[13px] text-sf-text-muted">
            Showing {rows.length} of {invoices.length}
          </p>
          <Link
            href={`/app/org/${organizationId}/projects`}
            className="sf-link text-[12.5px]"
          >
            Open a project to generate
          </Link>
        </div>
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <p className="text-[14px] font-semibold text-sf-text">
              {invoices.length === 0
                ? "No invoices yet"
                : "No invoices match"}
            </p>
            <p className="max-w-md text-[13px] text-sf-text-muted">
              {invoices.length === 0
                ? "Generate an invoice from a project’s Invoices section. Legal tax invoices stay in your accounting tool."
                : hasActiveFilters
                  ? "Nothing matches this search or status filter. Clear filters to see the full list."
                  : "Try another filter or open a project to generate an invoice."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  className="sf-btn sf-btn-primary"
                  onClick={handleResetFilters}
                >
                  Clear filters
                </button>
              ) : null}
              <Link
                href={`/app/org/${organizationId}/projects`}
                className={
                  hasActiveFilters
                    ? "sf-btn sf-btn-secondary"
                    : "sf-btn sf-btn-primary"
                }
              >
                Open projects
              </Link>
            </div>
          </div>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-sf-canvas/70">
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Invoice
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Project
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Client
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Status
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Amount
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Paid
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Due
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ invoice, paid, display }) => (
                <tr
                  key={invoice.id}
                  className="border-t border-sf-border transition-colors duration-150 hover:bg-sf-canvas/60"
                >
                  <td className="px-4 py-3 text-[14px] font-medium text-sf-text">
                    <Link
                      href={`/app/org/${organizationId}/invoices/${invoice.id}`}
                      className="sf-link"
                    >
                      {invoice.invoice_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[13.5px]">
                    <Link
                      href={`/app/org/${organizationId}/projects/${invoice.project_id}`}
                      className="sf-link"
                    >
                      {invoice.project_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {invoice.client_name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={invoiceStatusBadge(display)}>
                      {display}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {money(invoice.currency, invoice.amount)}
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {money(invoice.currency, paid)}
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {new Date(invoice.due_date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
