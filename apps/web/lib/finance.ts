export type InvoiceRecord = {
  id: string
  invoice_number: string
  amount: number
  currency: string
  issue_date: string
  due_date: string
  notes: string | null
  status: string
  project_id: string
  client_id: string | null
  created_at: string
}

export type PaymentRecord = {
  id: string
  invoice_id: string
  amount: number
  paid_on: string
  method: string
  notes: string | null
  created_at: string
}

export type FinanceSummary = {
  currency: string
  agreed_price: number | null
  invoiced: number
  paid: number
  outstanding: number
  overdue: number
}

export const paidByInvoice = (payments: PaymentRecord[]) => {
  return payments.reduce<Record<string, number>>((acc, payment) => {
    acc[payment.invoice_id] =
      (acc[payment.invoice_id] || 0) + Number(payment.amount)
    return acc
  }, {})
}

export const invoiceDisplayStatus = (
  invoice: InvoiceRecord,
  paidAmount: number,
  today = new Date()
) => {
  if (invoice.status === "void") return "void"
  if (invoice.status === "draft") return "draft"
  if (paidAmount >= Number(invoice.amount)) return "paid"
  const due = new Date(invoice.due_date)
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )
  if (due < startOfToday && paidAmount < Number(invoice.amount)) {
    return "overdue"
  }
  if (paidAmount > 0) return "partial"
  return "issued"
}

export const summarizeFinance = (
  currency: string,
  agreedPrice: number | null,
  invoices: InvoiceRecord[],
  payments: PaymentRecord[]
): FinanceSummary => {
  // Draft/void never count as invoiced (D-021). Issued only.
  const activeInvoices = invoices.filter((invoice) => invoice.status === "issued")
  const invoiced = activeInvoices.reduce(
    (sum, invoice) => sum + Number(invoice.amount),
    0
  )
  const activeInvoiceIds = new Set(activeInvoices.map((invoice) => invoice.id))
  const paid = payments
    .filter((payment) => activeInvoiceIds.has(payment.invoice_id))
    .reduce((sum, payment) => sum + Number(payment.amount), 0)
  const paidMap = paidByInvoice(payments)
  const overdue = activeInvoices.reduce((sum, invoice) => {
    const status = invoiceDisplayStatus(invoice, paidMap[invoice.id] || 0)
    if (status !== "overdue") return sum
    return sum + Math.max(Number(invoice.amount) - (paidMap[invoice.id] || 0), 0)
  }, 0)

  return {
    currency,
    agreed_price: agreedPrice,
    invoiced,
    paid,
    outstanding: Math.max(invoiced - paid, 0),
    overdue,
  }
}

export const money = (currency: string, value: number | null | undefined) => {
  if (value == null || Number.isNaN(Number(value))) return "—"
  return `${currency} ${Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}

/** Status pill classes: issued green, paid accent, overdue/partial orange. */
export const invoiceStatusBadge = (status: string) => {
  if (status === "issued") return "sf-badge sf-badge-success"
  if (status === "paid") return "sf-badge sf-badge-accent"
  if (status === "overdue" || status === "partial") {
    return "sf-badge sf-badge-pending"
  }
  if (status === "void") return "sf-badge sf-badge-attention"
  return "sf-badge sf-badge-neutral"
}
