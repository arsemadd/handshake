import {
  invoiceDisplayStatus,
  summarizeFinance,
  type InvoiceRecord,
  type PaymentRecord,
} from "../lib/finance"
import { agreedInvoicedGap } from "../lib/dashboard"

const invoice = (
  partial: Partial<InvoiceRecord> & Pick<InvoiceRecord, "id" | "amount" | "status" | "due_date">
): InvoiceRecord => ({
  invoice_number: "INV-TEST",
  currency: "ETB",
  issue_date: "2026-12-01",
  notes: null,
  project_id: "p1",
  client_id: "c1",
  created_at: "2026-12-01T00:00:00.000Z",
  ...partial,
})

const payment = (
  partial: Partial<PaymentRecord> & Pick<PaymentRecord, "id" | "invoice_id" | "amount">
): PaymentRecord => ({
  paid_on: "2026-12-10",
  method: "bank_transfer",
  notes: null,
  created_at: "2026-12-10T00:00:00.000Z",
  ...partial,
})

const today = new Date()
const isoDate = (offsetDays: number) => {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  date.setDate(date.getDate() + offsetDays)
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}
const yesterday = isoDate(-1)
const tomorrow = isoDate(1)

type CaseResult = { id: string; pass: boolean; detail: string }

const results: CaseResult[] = []

const check = (id: string, pass: boolean, detail: string) => {
  results.push({ id, pass, detail })
}

// B-04
{
  const invoices = [
    invoice({ id: "i1", amount: 30000, status: "issued", due_date: tomorrow }),
  ]
  const payments = [payment({ id: "pay1", invoice_id: "i1", amount: 20000 })]
  const summary = summarizeFinance("ETB", 50000, invoices, payments)
  const gap = agreedInvoicedGap(
    [{ id: "p1", name: "Habesha", currency: "ETB", commercial_value: 50000 }],
    invoices
  )[0]
  const pass = gap.gap === 20000 && summary.outstanding === 10000
  check(
    "B-04",
    pass,
    `gap=${gap.gap} outstanding=${summary.outstanding} (must differ)`
  )
}

// B-05
{
  const invoices = [
    invoice({ id: "i1", amount: 10000, status: "issued", due_date: yesterday }),
  ]
  const summary = summarizeFinance("ETB", 50000, invoices, [])
  const status = invoiceDisplayStatus(invoices[0], 0, today)
  check(
    "B-05",
    summary.outstanding === 10000 && summary.overdue === 10000 && status === "overdue",
    `outstanding=${summary.outstanding} overdue=${summary.overdue} status=${status}`
  )
}

// B-06
{
  const invoices = [
    invoice({ id: "i1", amount: 10000, status: "issued", due_date: tomorrow }),
  ]
  const summary = summarizeFinance("ETB", 50000, invoices, [])
  const status = invoiceDisplayStatus(invoices[0], 0, today)
  check(
    "B-06",
    summary.outstanding === 10000 && summary.overdue === 0 && status === "issued",
    `outstanding=${summary.outstanding} overdue=${summary.overdue} status=${status}`
  )
}

// B-07
{
  const invoices = [
    invoice({ id: "i1", amount: 10000, status: "issued", due_date: yesterday }),
  ]
  const payments = [payment({ id: "pay1", invoice_id: "i1", amount: 10000 })]
  const summary = summarizeFinance("ETB", 50000, invoices, payments)
  check(
    "B-07",
    summary.outstanding === 0 && summary.overdue === 0,
    `outstanding=${summary.outstanding} overdue=${summary.overdue}`
  )
}

// B-08
{
  const invoices = [
    invoice({ id: "i1", amount: 10000, status: "issued", due_date: yesterday }),
  ]
  const payments = [payment({ id: "pay1", invoice_id: "i1", amount: 4000 })]
  const summary = summarizeFinance("ETB", 50000, invoices, payments)
  check(
    "B-08",
    summary.outstanding === 6000 && summary.overdue === 6000,
    `outstanding=${summary.outstanding} overdue=${summary.overdue}`
  )
}

// B-09
{
  const invoices = [
    invoice({ id: "i1", amount: 20000, status: "issued", due_date: tomorrow }),
    invoice({ id: "i2", amount: 10000, status: "void", due_date: tomorrow }),
  ]
  const summary = summarizeFinance("ETB", 50000, invoices, [])
  const gap = agreedInvoicedGap(
    [{ id: "p1", name: "Habesha", currency: "ETB", commercial_value: 50000 }],
    invoices
  )[0]
  check(
    "B-09",
    summary.invoiced === 20000 &&
      summary.outstanding === 20000 &&
      gap.gap === 30000,
    `invoiced=${summary.invoiced} outstanding=${summary.outstanding} gap=${gap.gap}`
  )
}

// B-10
{
  const invoices = [
    invoice({ id: "i1", amount: 15000, status: "draft", due_date: tomorrow }),
  ]
  const summary = summarizeFinance("ETB", 50000, invoices, [])
  const gap = agreedInvoicedGap(
    [{ id: "p1", name: "Habesha", currency: "ETB", commercial_value: 50000 }],
    invoices
  )[0]
  check(
    "B-10",
    summary.invoiced === 0 && summary.outstanding === 0 && gap.gap === 50000,
    `invoiced=${summary.invoiced} outstanding=${summary.outstanding} gap=${gap.gap}`
  )
}

// B-12
{
  const invoices = [
    invoice({ id: "i1", amount: 20000, status: "issued", due_date: tomorrow }),
  ]
  const payments = [payment({ id: "pay1", invoice_id: "i1", amount: 5000 })]
  const summary = summarizeFinance("ETB", 50000, invoices, payments)
  const gap = agreedInvoicedGap(
    [{ id: "p1", name: "Habesha", currency: "ETB", commercial_value: 50000 }],
    invoices
  )[0]
  check(
    "B-12",
    summary.outstanding === 15000 &&
      summary.invoiced === 20000 &&
      gap.gap === 30000,
    `outstanding=${summary.outstanding} invoiced=${summary.invoiced} gap=${gap.gap}`
  )
}

const failed = results.filter((row) => !row.pass)
for (const row of results) {
  console.log(`${row.pass ? "PASS" : "FAIL"} ${row.id} ${row.detail}`)
}

if (failed.length > 0) {
  process.exit(1)
}
