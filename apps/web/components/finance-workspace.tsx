"use client"

import { useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  createTimeEntry,
  deleteTimeEntry,
  generateMonthlyInvoice,
  saveBillingProfile,
  saveClientBilling,
  saveProjectRate,
} from "@/app/actions/billing"
import {
  currentMonth,
  formatMoneyMark,
  hoursLabel,
  monthBounds,
  type BillingProfile,
  type TimeEntry,
} from "@/lib/billing"
import {
  money,
  paidByInvoice,
  type InvoiceRecord,
  type PaymentRecord,
} from "@/lib/finance"

export type FinanceProject = {
  id: string
  name: string
  client_id: string | null
  client_name: string | null
  currency: string
  hourly_rate: number | null
  service_title: string | null
}

export type FinanceClient = {
  id: string
  name: string
  legal_name: string | null
  company_id: string | null
  vat_id: string | null
  billing_address: string | null
}

type FinanceWorkspaceProps = {
  organizationId: string
  projects: FinanceProject[]
  clients: FinanceClient[]
  entries: TimeEntry[]
  invoices: (InvoiceRecord & { project_name: string })[]
  payments: PaymentRecord[]
  profile: BillingProfile | null
  canManage: boolean
  initialProjectId?: string
}

const todayIso = () => new Date().toISOString().slice(0, 10)

const defaultDueIso = () => {
  const date = new Date()
  date.setDate(date.getDate() + 14)
  return date.toISOString().slice(0, 10)
}

export const FinanceWorkspace = ({
  organizationId,
  projects,
  clients,
  entries,
  invoices,
  payments,
  profile,
  canManage,
  initialProjectId,
}: FinanceWorkspaceProps) => {
  const router = useRouter()
  const [projectId, setProjectId] = useState(
    initialProjectId && projects.some((item) => item.id === initialProjectId)
      ? initialProjectId
      : projects[0]?.id || ""
  )
  const [month, setMonth] = useState(currentMonth())
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const project = projects.find((item) => item.id === projectId) || null
  const client = clients.find((item) => item.id === project?.client_id) || null
  const { start, end } = monthBounds(month)

  const visibleEntries = useMemo(() => {
    return entries
      .filter((entry) => (projectId ? entry.project_id === projectId : true))
      .filter((entry) => entry.worked_on >= start && entry.worked_on <= end)
      .slice()
      .sort((a, b) => a.worked_on.localeCompare(b.worked_on) || a.created_at.localeCompare(b.created_at))
  }, [entries, projectId, start, end])

  const running = useMemo(() => {
    if (!projectId) return []
    const ordered = entries
      .filter((entry) => entry.project_id === projectId)
      .slice()
      .sort((a, b) => a.worked_on.localeCompare(b.worked_on) || a.created_at.localeCompare(b.created_at))
    const totals = ordered.reduce<{
      hours: number
      amount: number
      byId: Record<string, { hours: number; amount: number }>
    }>(
      (acc, entry) => {
        const hours = acc.hours + Number(entry.hours)
        const amount = acc.amount + Number(entry.amount)
        return {
          hours,
          amount,
          byId: { ...acc.byId, [entry.id]: { hours, amount } },
        }
      },
      { hours: 0, amount: 0, byId: {} }
    )
    return ordered
      .filter((entry) => entry.worked_on >= start && entry.worked_on <= end)
      .map((entry) => ({
        entry,
        hours: totals.byId[entry.id]?.hours || Number(entry.hours),
        amount: totals.byId[entry.id]?.amount || Number(entry.amount),
      }))
  }, [entries, projectId, start, end])

  const periodHours = visibleEntries.reduce((sum, entry) => sum + Number(entry.hours), 0)
  const periodAmount = visibleEntries.reduce((sum, entry) => sum + Number(entry.amount), 0)
  const unbilled = visibleEntries.filter((entry) => !entry.invoice_id)
  const unbilledHours = unbilled.reduce((sum, entry) => sum + Number(entry.hours), 0)
  const unbilledAmount = unbilled.reduce((sum, entry) => sum + Number(entry.amount), 0)
  const projectUnbilledHours = entries
    .filter((entry) => entry.project_id === projectId && !entry.invoice_id)
    .reduce((sum, entry) => sum + Number(entry.hours), 0)

  const paidMap = useMemo(() => paidByInvoice(payments), [payments])
  const scopedInvoices = invoices.filter(
    (invoice) =>
      invoice.status === "issued" &&
      (!projectId || invoice.project_id === projectId)
  )
  const invoiced = scopedInvoices.reduce((sum, invoice) => sum + Number(invoice.amount), 0)
  const paid = scopedInvoices.reduce((sum, invoice) => sum + (paidMap[invoice.id] || 0), 0)

  const projectEarnings = useMemo(() => {
    return projects.map((item) => {
      const rows = entries.filter(
        (entry) =>
          entry.project_id === item.id &&
          entry.worked_on >= start &&
          entry.worked_on <= end
      )
      return {
        project: item,
        hours: rows.reduce((sum, entry) => sum + Number(entry.hours), 0),
        amount: rows.reduce((sum, entry) => sum + Number(entry.amount), 0),
        unbilled: rows
          .filter((entry) => !entry.invoice_id)
          .reduce((sum, entry) => sum + Number(entry.amount), 0),
      }
    })
  }, [projects, entries, start, end])

  const run = async (
    action: (formData: FormData) => Promise<{ error: string | null; invoiceId?: string }>,
    formData: FormData,
    ok: string
  ) => {
    setPending(true)
    setError(null)
    setMessage(null)
    const result = await action(formData)
    setPending(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setMessage(ok)
    router.refresh()
    return result
  }

  const handleRate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!project) return
    const formData = new FormData(event.currentTarget)
    formData.set("organization_id", organizationId)
    formData.set("project_id", project.id)
    await run(saveProjectRate, formData, "Rate saved. New time uses this rate.")
  }

  const handleLog = async (event: FormEvent<HTMLFormElement>, kind: "day" | "total") => {
    event.preventDefault()
    if (!project) return
    const form = event.currentTarget
    const formData = new FormData(form)
    formData.set("organization_id", organizationId)
    formData.set("project_id", project.id)
    formData.set("entry_kind", kind)
    const result = await run(
      createTimeEntry,
      formData,
      kind === "total" ? "Total added. Later days continue from here." : "Time logged."
    )
    if (result && !result.error) form.reset()
  }

  const handleDelete = async (entry: TimeEntry) => {
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("entry_id", entry.id)
    formData.set("project_id", entry.project_id)
    await run(deleteTimeEntry, formData, "Entry removed.")
  }

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!project) return
    const formData = new FormData(event.currentTarget)
    formData.set("organization_id", organizationId)
    formData.set("project_id", project.id)
    formData.set("month", month)
    const result = await run(generateMonthlyInvoice, formData, "Invoice created.")
    if (result?.invoiceId) {
      router.push(`/app/org/${organizationId}/invoices/${result.invoiceId}`)
    }
  }

  const handleProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set("organization_id", organizationId)
    await run(saveBillingProfile, formData, "Invoice details saved.")
  }

  const handleClientBilling = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!client) return
    const formData = new FormData(event.currentTarget)
    formData.set("organization_id", organizationId)
    formData.set("client_id", client.id)
    await run(saveClientBilling, formData, "Client billing details saved.")
  }

  const currency = project?.currency || projects[0]?.currency || "EUR"

  return (
    <div className="flex flex-col gap-5">
      <div className="sf-card flex flex-col gap-3 px-4 py-4 md:flex-row md:items-end">
        <label className="sf-label flex-1">
          Project
          <select
            className="sf-input"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            aria-label="Filter by project"
          >
            <option value="">All projects</option>
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.client_name ? ` · ${item.client_name}` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="sf-label md:w-48">
          Month
          <input
            type="month"
            className="sf-input"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            aria-label="Month"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Hours this month", value: hoursLabel(periodHours) },
          { label: "Earnings this month", value: formatMoneyMark(currency, periodAmount) },
          { label: "Unbilled", value: formatMoneyMark(currency, unbilledAmount) },
          { label: "Paid", value: money(currency, paid) },
        ].map((item) => (
          <div key={item.label} className="rounded-[16px] border border-sf-border bg-white px-4 py-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
              {item.label}
            </p>
            <p className="mt-1 text-[18px] font-semibold text-sf-text">{item.value}</p>
          </div>
        ))}
      </div>

      <p className="text-[12.5px] text-sf-text-muted">
        Invoiced {money(currency, invoiced)} · outstanding {money(currency, Math.max(invoiced - paid, 0))} · unbilled {hoursLabel(unbilledHours)}h
      </p>

      {!projectId ? (
        <div className="sf-table-wrap overflow-x-auto">
          <div className="border-b border-sf-border px-4 py-3">
            <p className="text-[13px] font-semibold text-sf-text">Earnings by project</p>
          </div>
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="bg-sf-canvas/70">
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Project</th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Hours</th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Earnings</th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Unbilled</th>
              </tr>
            </thead>
            <tbody>
              {projectEarnings.map((row) => (
                <tr key={row.project.id} className="border-t border-sf-border">
                  <td className="px-4 py-3 text-[13.5px]">
                    <button
                      type="button"
                      className="sf-link"
                      onClick={() => setProjectId(row.project.id)}
                    >
                      {row.project.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">{hoursLabel(row.hours)}</td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {formatMoneyMark(row.project.currency, row.amount)}
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                    {formatMoneyMark(row.project.currency, row.unbilled)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {project && canManage ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <form key={`rate-${project.id}`} onSubmit={handleRate} className="sf-card flex flex-col gap-3 px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Rate for {project.name}</h2>
            <label className="sf-label">
              Hourly rate ({project.currency})
              <input
                name="hourly_rate"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={project.hourly_rate ?? ""}
                className="sf-input"
                aria-label="Hourly rate"
              />
            </label>
            <label className="sf-label">
              Invoice description
              <input
                name="service_title"
                defaultValue={project.service_title || "QA & Product management Services"}
                className="sf-input"
                aria-label="Service title"
              />
            </label>
            <button type="submit" disabled={pending} className="sf-btn sf-btn-secondary self-start">
              Save rate
            </button>
          </form>

          <form key={`day-${project.id}`} onSubmit={(event) => handleLog(event, "day")} className="sf-card flex flex-col gap-3 px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Log time</h2>
            <p className="text-[12.5px] text-sf-text-muted">
              Same as the Google Doc: date, hours, and what you worked on. The running total updates below.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="sf-label">
                Date
                <input name="worked_on" type="date" required defaultValue={todayIso()} className="sf-input" aria-label="Work date" />
              </label>
              <label className="sf-label">
                Hours
                <input name="hours" type="number" min="0.25" step="0.25" required className="sf-input" placeholder="6" aria-label="Hours" />
              </label>
            </div>
            <label className="sf-label">
              Work
              <input name="description" className="sf-input" placeholder="composity landing" aria-label="Work description" />
            </label>
            <button type="submit" disabled={pending} className="sf-btn sf-btn-primary self-start">
              Add day
            </button>
          </form>
        </div>
      ) : null}

      {project && canManage ? (
        <form key={`total-${project.id}-${month}`} onSubmit={(event) => handleLog(event, "total")} className="sf-card flex flex-col gap-3 px-5 py-5 md:flex-row md:items-end">
          <div className="flex-1">
            <h2 className="text-[15px] font-semibold text-sf-text">Add a previous total</h2>
            <p className="mt-1 text-[12.5px] text-sf-text-muted">
              Use this when you already counted hours elsewhere. New days continue from that total.
            </p>
          </div>
          <label className="sf-label md:w-40">
            As of
            <input name="worked_on" type="date" required defaultValue={end} className="sf-input" aria-label="Total date" />
          </label>
          <label className="sf-label md:w-28">
            Hours
            <input name="hours" type="number" min="0.25" step="0.25" required className="sf-input" aria-label="Total hours" />
          </label>
          <label className="sf-label md:w-56">
            Label
            <input name="description" className="sf-input" placeholder="Nov 6 – Dec 7 total" aria-label="Total label" />
          </label>
          <button type="submit" disabled={pending} className="sf-btn sf-btn-secondary">
            Add total
          </button>
        </form>
      ) : null}

      {project ? (
        <div className="sf-table-wrap overflow-x-auto">
          <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
            <p className="text-[13px] font-semibold text-sf-text">Time log</p>
            <span className="text-[12.5px] text-sf-text-soft">
              Running total {hoursLabel(running.at(-1)?.hours || 0)}h ·{" "}
              {formatMoneyMark(project.currency, running.at(-1)?.amount || 0)}
            </span>
          </div>
          {running.length === 0 ? (
            <p className="px-4 py-5 text-[13px] text-sf-text-soft">No time logged for this month yet.</p>
          ) : (
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="bg-sf-canvas/70">
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Date</th>
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Work</th>
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Hours</th>
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Amount</th>
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">Running</th>
                  <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted"></th>
                </tr>
              </thead>
              <tbody>
                {running.map(({ entry, hours, amount }) => (
                  <tr key={entry.id} className="border-t border-sf-border">
                    <td className="px-4 py-3 text-[13.5px] text-sf-text">
                      {new Date(`${entry.worked_on}T12:00:00`).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                      {entry.entry_kind === "total" ? "Total · " : ""}
                      {entry.description || "—"}
                      {entry.invoice_id ? " · invoiced" : ""}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">{hoursLabel(Number(entry.hours))}</td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                      {formatMoneyMark(project.currency, Number(entry.amount))}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] font-medium text-sf-text">
                      {hoursLabel(hours)}h · {formatMoneyMark(project.currency, amount)}
                    </td>
                    <td className="px-4 py-3">
                      {canManage && !entry.invoice_id ? (
                        <button
                          type="button"
                          className="sf-btn sf-btn-ghost text-[12px]"
                          disabled={pending}
                          onClick={() => handleDelete(entry)}
                        >
                          Remove
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : null}

      {project && canManage ? (
        <form key={`invoice-${project.id}-${month}`} onSubmit={handleGenerate} className="sf-card flex flex-col gap-3 px-5 py-5">
          <h2 className="text-[15px] font-semibold text-sf-text">Generate monthly invoice</h2>
          <p className="text-[12.5px] text-sf-text-muted">
            Bills unbilled time for {project.name} in {month}: {hoursLabel(unbilledHours)}h ·{" "}
            {formatMoneyMark(project.currency, unbilledAmount)}. Opens the printable invoice.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="sf-label">
              Issue date
              <input name="issue_date" type="date" required defaultValue={todayIso()} className="sf-input" aria-label="Issue date" />
            </label>
            <label className="sf-label">
              Due date
              <input name="due_date" type="date" required defaultValue={defaultDueIso()} className="sf-input" aria-label="Due date" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-[13px] text-sf-text-muted">
            <input type="checkbox" name="include_all" value="1" />
            Include all unbilled time, not only this month
          </label>
          <button type="submit" disabled={pending || projectUnbilledHours <= 0} className="sf-btn sf-btn-primary self-start">
            {pending ? "Creating…" : "Generate invoice"}
          </button>
        </form>
      ) : null}

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">{error}</p>
      ) : null}
      {message ? (
        <p className="text-[13px] font-medium text-sf-success" role="status">{message}</p>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={handleProfile} className="sf-card flex flex-col gap-3 px-5 py-5">
          <h2 className="text-[15px] font-semibold text-sf-text">Your invoice details</h2>
          <p className="text-[12.5px] text-sf-text-muted">
            Printed in From and Payment Information. Stored in this workspace, not in the code.
          </p>
          <label className="sf-label">Name<input name="legal_name" defaultValue={profile?.legal_name || ""} className="sf-input" /></label>
          <label className="sf-label">PIN / tax ID<input name="tax_id" defaultValue={profile?.tax_id || ""} className="sf-input" /></label>
          <label className="sf-label">Address<input name="address_line" defaultValue={profile?.address_line || ""} className="sf-input" /></label>
          <label className="sf-label">City, country<input name="city_country" defaultValue={profile?.city_country || ""} className="sf-input" /></label>
          <label className="sf-label">Email<input name="email" type="email" defaultValue={profile?.email || ""} className="sf-input" /></label>
          <label className="sf-label">Payment heading<input name="payment_heading" defaultValue={profile?.payment_heading || "Wise Account:"} className="sf-input" /></label>
          <label className="sf-label">Account holder<input name="account_holder" defaultValue={profile?.account_holder || ""} className="sf-input" /></label>
          <label className="sf-label">BIC<input name="bic" defaultValue={profile?.bic || ""} className="sf-input" /></label>
          <label className="sf-label">IBAN<input name="iban" defaultValue={profile?.iban || ""} className="sf-input" /></label>
          <label className="sf-label">
            Bank address
            <textarea name="bank_address" rows={3} defaultValue={profile?.bank_address || ""} className="sf-input" />
          </label>
          <label className="sf-label">
            Next invoice number
            <input name="next_invoice_number" type="number" min="1" step="1" defaultValue={profile?.next_invoice_number || 1} className="sf-input" />
          </label>
          {canManage ? (
            <button type="submit" disabled={pending} className="sf-btn sf-btn-secondary self-start">Save invoice details</button>
          ) : null}
        </form>

        {client ? (
          <form key={`client-${client.id}`} onSubmit={handleClientBilling} className="sf-card flex flex-col gap-3 px-5 py-5">
            <h2 className="text-[15px] font-semibold text-sf-text">Bill to · {client.name}</h2>
            <label className="sf-label">Legal name<input name="legal_name" defaultValue={client.legal_name || client.name} className="sf-input" /></label>
            <label className="sf-label">Company ID<input name="company_id" defaultValue={client.company_id || ""} className="sf-input" /></label>
            <label className="sf-label">VAT ID<input name="vat_id" defaultValue={client.vat_id || ""} className="sf-input" /></label>
            <label className="sf-label">
              Address
              <textarea name="billing_address" rows={3} defaultValue={client.billing_address || ""} className="sf-input" placeholder={"James Boucher 3\nVarna, Bulgaria"} />
            </label>
            {canManage ? (
              <button type="submit" disabled={pending} className="sf-btn sf-btn-secondary self-start">Save client billing</button>
            ) : null}
          </form>
        ) : (
          <div className="sf-card px-5 py-5 text-[13px] text-sf-text-muted">
            Select a project linked to a client to edit the Bill to block.
          </div>
        )}
      </div>

      <p className="text-[12.5px] text-sf-text-muted">
        After generating, open the invoice to print or save it as PDF.{" "}
        <Link href={`/app/org/${organizationId}/projects`} className="sf-link">Projects</Link>
      </p>
    </div>
  )
}
