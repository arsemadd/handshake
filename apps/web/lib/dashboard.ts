import {
  invoiceDisplayStatus,
  paidByInvoice,
  type InvoiceRecord,
  type PaymentRecord,
} from "@/lib/finance"

export type DashboardProject = {
  id: string
  name: string
  currency: string
  commercial_value: number | null
}

export type AgreedInvoicedGap = {
  currency: string
  agreed: number
  issuedInvoiced: number
  /** agreed − issued (positive = still to bill; negative = over-invoiced) */
  gap: number
}

export type WorkspaceMoney = {
  currency: string
  outstanding: number
  overdue: number
}

export type TimelineKind =
  | "cr_approved"
  | "cr_rejected"
  | "cr_revisions"
  | "invoice_issued"
  | "milestone_accepted"
  | "milestone_rejected"
  | "payment_recorded"

export type TimelineItem = {
  id: string
  kind: TimelineKind
  label: string
  projectId: string
  projectName: string
  at: string
}

/**
 * North star (D-021): current agreed price (includes approved CRs only)
 * minus issued invoice amounts. Draft/void invoices and unapproved CRs
 * must not affect the gap.
 */
export const agreedInvoicedGap = (
  projects: DashboardProject[],
  invoices: InvoiceRecord[]
): AgreedInvoicedGap[] => {
  const byCurrency = new Map<
    string,
    { agreed: number; issuedInvoiced: number }
  >()

  for (const project of projects) {
    const currency = project.currency || "ETB"
    const row = byCurrency.get(currency) || { agreed: 0, issuedInvoiced: 0 }
    if (project.commercial_value != null) {
      row.agreed += Number(project.commercial_value)
    }
    byCurrency.set(currency, row)
  }

  for (const invoice of invoices) {
    if (invoice.status !== "issued") continue
    const currency = invoice.currency || "ETB"
    const row = byCurrency.get(currency) || { agreed: 0, issuedInvoiced: 0 }
    row.issuedInvoiced += Number(invoice.amount)
    byCurrency.set(currency, row)
  }

  return [...byCurrency.entries()].map(([currency, row]) => ({
    currency,
    agreed: row.agreed,
    issuedInvoiced: row.issuedInvoiced,
    gap: row.agreed - row.issuedInvoiced,
  }))
}

/** Outstanding / overdue from issued invoices only — separate from uninvoiced gap. */
export const workspaceMoneyRisk = (
  invoices: InvoiceRecord[],
  payments: PaymentRecord[]
): WorkspaceMoney[] => {
  const byCurrency = new Map<string, InvoiceRecord[]>()
  for (const invoice of invoices) {
    if (invoice.status !== "issued") continue
    const currency = invoice.currency || "ETB"
    const list = byCurrency.get(currency) || []
    list.push(invoice)
    byCurrency.set(currency, list)
  }

  const paidMap = paidByInvoice(payments)

  return [...byCurrency.entries()].map(([currency, list]) => {
    let outstanding = 0
    let overdue = 0
    for (const invoice of list) {
      const paid = paidMap[invoice.id] || 0
      const remaining = Math.max(Number(invoice.amount) - paid, 0)
      outstanding += remaining
      if (invoiceDisplayStatus(invoice, paid) === "overdue") {
        overdue += remaining
      }
    }
    return { currency, outstanding, overdue }
  })
}

export const primaryCurrencyRow = <T extends { currency: string }>(
  rows: T[],
  fallbackCurrency = "ETB"
): T | null => {
  if (rows.length === 0) {
    return null
  }
  const etb = rows.find((row) => row.currency === fallbackCurrency)
  return etb || rows[0]
}
