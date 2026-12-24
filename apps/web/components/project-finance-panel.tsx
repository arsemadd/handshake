"use client"

import { useMemo, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  createInvoiceRecord,
  createPaymentRecord,
  voidInvoiceRecord,
} from "@/app/actions/finance"
import { Modal } from "@/components/ui/modal"
import {
  invoiceDisplayStatus,
  invoiceStatusBadge,
  money,
  paidByInvoice,
  summarizeFinance,
  type InvoiceRecord,
  type PaymentRecord,
} from "@/lib/finance"

type ProjectFinancePanelProps = {
  organizationId: string
  projectId: string
  currency: string
  agreedPrice: number | null
  clientName: string | null
  hasClient: boolean
  canManage: boolean
  invoices: InvoiceRecord[]
  payments: PaymentRecord[]
}

const todayIso = () => new Date().toISOString().slice(0, 10)

const defaultDueIso = () => {
  const date = new Date()
  date.setDate(date.getDate() + 14)
  return date.toISOString().slice(0, 10)
}

export const ProjectFinancePanel = ({
  organizationId,
  projectId,
  currency,
  agreedPrice,
  clientName,
  hasClient,
  canManage,
  invoices,
  payments,
}: ProjectFinancePanelProps) => {
  const router = useRouter()
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const summary = useMemo(
    () => summarizeFinance(currency, agreedPrice, invoices, payments),
    [agreedPrice, currency, invoices, payments]
  )
  const paidMap = useMemo(() => paidByInvoice(payments), [payments])

  const suggestedAmount = Math.max(
    (agreedPrice != null ? Number(agreedPrice) : 0) - summary.invoiced,
    0
  )

  const [amount, setAmount] = useState("")
  const [issueDate, setIssueDate] = useState(todayIso())
  const [dueDate, setDueDate] = useState(defaultDueIso())
  const [notes, setNotes] = useState("")
  const [invoiceStatus, setInvoiceStatus] = useState("issued")

  const [paymentInvoiceId, setPaymentInvoiceId] = useState("")
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paidOn, setPaidOn] = useState(todayIso())
  const [method, setMethod] = useState("bank_transfer")
  const [paymentNotes, setPaymentNotes] = useState("")

  const openInvoiceModal = () => {
    setAmount(suggestedAmount > 0 ? String(suggestedAmount) : "")
    setIssueDate(todayIso())
    setDueDate(defaultDueIso())
    setNotes("")
    setInvoiceStatus("issued")
    setError(null)
    setWarning(null)
    setMessage(null)
    setInvoiceOpen(true)
  }

  const openPaymentModal = (invoiceId?: string) => {
    setPaymentInvoiceId(invoiceId || invoices.find((i) => i.status !== "void")?.id || "")
    setPaymentAmount("")
    setPaidOn(todayIso())
    setMethod("bank_transfer")
    setPaymentNotes("")
    setError(null)
    setWarning(null)
    setMessage(null)
    setPaymentOpen(true)
  }

  const handleCreateInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setPending(true)
    setError(null)
    setWarning(null)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("amount", amount)
    formData.set("issue_date", issueDate)
    formData.set("due_date", dueDate)
    formData.set("notes", notes)
    formData.set("status", invoiceStatus)

    const result = await createInvoiceRecord(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage(`Invoice ${result.invoiceNumber} created.`)
    if (result.warning) setWarning(result.warning)
    setPending(false)
    setInvoiceOpen(false)
    router.refresh()
  }

  const handleCreatePayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canManage) return
    setPending(true)
    setError(null)
    setWarning(null)

    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("invoice_id", paymentInvoiceId)
    formData.set("amount", paymentAmount)
    formData.set("paid_on", paidOn)
    formData.set("method", method)
    formData.set("notes", paymentNotes)

    const result = await createPaymentRecord(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }

    setMessage("Payment recorded.")
    if (result.warning) setWarning(result.warning)
    setPending(false)
    setPaymentOpen(false)
    router.refresh()
  }

  const handleVoid = async (invoiceId: string) => {
    if (!canManage) return
    setPending(true)
    setError(null)
    const formData = new FormData()
    formData.set("organization_id", organizationId)
    formData.set("project_id", projectId)
    formData.set("invoice_id", invoiceId)
    const result = await voidInvoiceRecord(formData)
    if (result.error) {
      setError(result.error)
      setPending(false)
      return
    }
    setMessage("Invoice voided.")
    setPending(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "Agreed",
            value: money(currency, summary.agreed_price),
            card: "border-sf-border bg-sf-surface-muted",
            tone: "text-sf-text",
          },
          {
            label: "Invoiced",
            value: money(currency, summary.invoiced),
            card: "border-sf-success/25 bg-sf-success-soft",
            tone: "text-sf-success",
          },
          {
            label: "Paid",
            value: money(currency, summary.paid),
            card: "border-sf-accent bg-sf-accent-soft",
            tone: "text-sf-accent-strong",
          },
          {
            label: "Outstanding",
            value: money(currency, summary.outstanding),
            card: "border-sf-pending/30 bg-sf-pending-soft",
            tone: "text-sf-pending",
          },
          {
            label: "Overdue",
            value: money(currency, summary.overdue),
            card:
              summary.overdue > 0
                ? "border-sf-attention/30 bg-sf-attention-soft"
                : "border-sf-border bg-sf-surface-muted",
            tone:
              summary.overdue > 0 ? "text-sf-attention" : "text-sf-text-soft",
          },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-[16px] border px-4 py-3 ${item.card}`}
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
              {item.label}
            </p>
            <p className={`mt-1 text-[15px] font-semibold ${item.tone}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <p className="text-[12.5px] text-sf-text-muted">
        Records only — issue the legal tax invoice in your accounting tool. Payments
        stay in your bank (`D-018`).
      </p>

      {summary.overdue > 0 ? (
        <div
          className="flex flex-col gap-3 rounded-[14px] border border-sf-attention/30 bg-sf-attention-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          role="status"
        >
          <div>
            <p className="text-[13px] font-semibold text-sf-attention">
              {money(currency, summary.overdue)} overdue
            </p>
            <p className="mt-0.5 text-[12.5px] text-sf-text-muted">
              Follow up with the client, then record the bank payment when it
              lands.
            </p>
          </div>
          {canManage ? (
            <button
              type="button"
              className="sf-btn sf-btn-primary shrink-0"
              onClick={() => openPaymentModal()}
            >
              Record payment
            </button>
          ) : null}
        </div>
      ) : null}

      {canManage ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="sf-btn sf-btn-primary"
            disabled={!hasClient}
            onClick={openInvoiceModal}
          >
            Generate invoice
          </button>
          <button
            type="button"
            className="sf-btn sf-btn-secondary"
            disabled={invoices.filter((i) => i.status !== "void").length === 0}
            onClick={() => openPaymentModal()}
          >
            Record payment
          </button>
        </div>
      ) : null}

      {!hasClient ? (
        <p className="rounded-[14px] border border-sf-pending bg-sf-pending-soft px-3 py-2 text-[13px] text-sf-pending">
          Link a client before generating invoices.
        </p>
      ) : null}

      {error ? (
        <p className="text-[13px] font-semibold text-sf-attention" role="alert">
          {error}
        </p>
      ) : null}
      {warning ? (
        <p className="text-[13px] font-medium text-sf-pending" role="status">
          {warning}
        </p>
      ) : null}
      {message ? (
        <p className="text-[13px] font-medium text-sf-success" role="status">
          {message}
        </p>
      ) : null}

      <div className="sf-table-wrap overflow-x-auto">
        <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
          <p className="text-[13px] font-semibold text-sf-text">Invoices</p>
          <span className="text-[12.5px] text-sf-text-soft">
            {invoices.length} total
          </span>
        </div>
        {invoices.length === 0 ? (
          <p className="px-4 py-5 text-[13px] text-sf-text-soft">
            No invoices yet. Generate one from the agreed price remainder.
          </p>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="bg-sf-canvas/70">
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Number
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
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => {
                const paid = paidMap[invoice.id] || 0
                const display = invoiceDisplayStatus(invoice, paid)
                return (
                  <tr key={invoice.id} className="border-t border-sf-border">
                    <td className="px-4 py-3 text-[13.5px] font-medium text-sf-text">
                      {invoice.invoice_number}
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
                    <td className="px-4 py-3">
                      {canManage && invoice.status !== "void" ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="sf-btn sf-btn-ghost text-[12px]"
                            disabled={pending}
                            onClick={() => openPaymentModal(invoice.id)}
                          >
                            Pay
                          </button>
                          <button
                            type="button"
                            className="sf-btn sf-btn-ghost text-[12px]"
                            disabled={pending}
                            onClick={() => handleVoid(invoice.id)}
                          >
                            Void
                          </button>
                        </div>
                      ) : (
                        <span className="text-[12px] text-sf-text-soft">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="sf-table-wrap overflow-x-auto">
        <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
          <p className="text-[13px] font-semibold text-sf-text">Payments</p>
          <span className="text-[12.5px] text-sf-text-soft">
            {payments.length} total
          </span>
        </div>
        {payments.length === 0 ? (
          <p className="px-4 py-5 text-[13px] text-sf-text-soft">
            No payment records yet.
          </p>
        ) : (
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="bg-sf-canvas/70">
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Date
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Invoice
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Amount
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Method
                </th>
                <th className="px-4 py-2.5 text-[12px] font-medium text-sf-text-muted">
                  Note
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const invoice = invoices.find((row) => row.id === payment.invoice_id)
                return (
                  <tr key={payment.id} className="border-t border-sf-border">
                    <td className="px-4 py-3 text-[13.5px] text-sf-text">
                      {new Date(payment.paid_on).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                      {invoice?.invoice_number || "—"}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                      {money(currency, payment.amount)}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-muted">
                      {payment.method.replaceAll("_", " ")}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-sf-text-soft">
                      {payment.notes || "—"}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={invoiceOpen}
        title="Generate invoice"
        description={`Auto-fills ${clientName || "client"}, currency ${currency}, and suggests the remaining agreed amount.`}
        onClose={() => setInvoiceOpen(false)}
      >
        <form onSubmit={handleCreateInvoice} className="flex flex-col gap-3.5">
          <div className="rounded-[14px] border border-sf-border bg-sf-surface-muted px-3 py-3 text-[13px] text-sf-text-muted">
            Number is assigned automatically (INV-YYYY-####). Legal tax invoice stays
            outside ScopeFlow.
          </div>
          <label className="sf-label">
            Amount ({currency})
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="sf-input"
              aria-label="Invoice amount"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="sf-label">
              Issue date
              <input
                type="date"
                required
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
                className="sf-input"
                aria-label="Issue date"
              />
            </label>
            <label className="sf-label">
              Due date
              <input
                type="date"
                required
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="sf-input"
                aria-label="Due date"
              />
            </label>
          </div>
          <label className="sf-label">
            Status
            <select
              value={invoiceStatus}
              onChange={(event) => setInvoiceStatus(event.target.value)}
              className="sf-input"
              aria-label="Invoice status"
            >
              <option value="issued">issued</option>
              <option value="draft">draft</option>
            </select>
          </label>
          <label className="sf-label">
            Note
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              className="sf-input"
              aria-label="Invoice note"
            />
          </label>
          <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
            {pending ? "Saving…" : "Create invoice"}
          </button>
        </form>
      </Modal>

      <Modal
        open={paymentOpen}
        title="Record payment"
        description="Link payment to one invoice. Overpaying shows a warning, not a hard block."
        onClose={() => setPaymentOpen(false)}
      >
        <form onSubmit={handleCreatePayment} className="flex flex-col gap-3.5">
          <label className="sf-label">
            Invoice
            <select
              required
              value={paymentInvoiceId}
              onChange={(event) => setPaymentInvoiceId(event.target.value)}
              className="sf-input"
              aria-label="Payment invoice"
            >
              <option value="">Select invoice</option>
              {invoices
                .filter((invoice) => invoice.status !== "void")
                .map((invoice) => (
                  <option key={invoice.id} value={invoice.id}>
                    {invoice.invoice_number} · {money(invoice.currency, invoice.amount)}
                  </option>
                ))}
            </select>
          </label>
          <label className="sf-label">
            Amount ({currency})
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              className="sf-input"
              aria-label="Payment amount"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="sf-label">
              Paid on
              <input
                type="date"
                required
                value={paidOn}
                onChange={(event) => setPaidOn(event.target.value)}
                className="sf-input"
                aria-label="Paid on"
              />
            </label>
            <label className="sf-label">
              Method
              <select
                value={method}
                onChange={(event) => setMethod(event.target.value)}
                className="sf-input"
                aria-label="Payment method"
              >
                <option value="bank_transfer">bank transfer</option>
                <option value="cash">cash</option>
                <option value="card">card</option>
                <option value="other">other</option>
              </select>
            </label>
          </div>
          <label className="sf-label">
            Note
            <textarea
              value={paymentNotes}
              onChange={(event) => setPaymentNotes(event.target.value)}
              rows={2}
              className="sf-input"
              aria-label="Payment note"
            />
          </label>
          <button type="submit" disabled={pending} className="sf-btn sf-btn-primary">
            {pending ? "Saving…" : "Save payment"}
          </button>
        </form>
      </Modal>
    </div>
  )
}
