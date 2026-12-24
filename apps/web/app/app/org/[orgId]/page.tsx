import { notFound } from "next/navigation"
import { OwnerDashboard } from "@/components/owner-dashboard"
import { Alert } from "@/components/ui/alert"
import { PageHeader } from "@/components/ui/page-header"
import {
  agreedInvoicedGap,
  primaryCurrencyRow,
  workspaceMoneyRisk,
  type TimelineItem,
  type TimelineKind,
} from "@/lib/dashboard"
import type { InvoiceRecord, PaymentRecord } from "@/lib/finance"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
}

const OrgOverviewPage = async ({ params }: PageProps) => {
  const { orgId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const [
    { data: projects },
    { data: invoices, error: invoicesError },
    { data: payments },
    { data: openCrs, count: openCrCount },
    { data: milestonesInReview, count: milestoneReviewCount },
    { data: recentCrs },
    { data: recentMilestones },
    { data: recentPayments },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, currency, commercial_value")
      .eq("organization_id", orgId),
    supabase
      .from("project_invoices")
      .select(
        "id, invoice_number, amount, currency, issue_date, due_date, notes, status, project_id, client_id, created_at"
      )
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("project_payments")
      .select("id, invoice_id, amount, paid_on, method, notes, created_at, project_id")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("scope_change_requests")
      .select("id", { count: "exact" })
      .eq("organization_id", orgId)
      .in("status", ["submitted", "revisions_requested"]),
    supabase
      .from("project_milestones")
      .select("id", { count: "exact" })
      .eq("organization_id", orgId)
      .eq("status", "in_review"),
    supabase
      .from("scope_change_requests")
      .select("id, summary, status, project_id, decided_at, created_at")
      .eq("organization_id", orgId)
      .in("status", ["approved", "rejected", "revisions_requested"])
      .order("decided_at", { ascending: false, nullsFirst: false })
      .limit(20),
    supabase
      .from("project_milestones")
      .select("id, title, status, project_id, decided_at, updated_at")
      .eq("organization_id", orgId)
      .in("status", ["accepted", "rejected"])
      .order("decided_at", { ascending: false, nullsFirst: false })
      .limit(20),
    supabase
      .from("project_payments")
      .select("id, amount, project_id, created_at, invoice_id")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false })
      .limit(20),
  ])

  const missingFinance =
    invoicesError?.message?.toLowerCase().includes("does not exist") ||
    invoicesError?.code === "42P01"

  const projectList = (projects || []).map((project) => ({
    id: project.id,
    name: project.name as string,
    currency: (project.currency as string) || "ETB",
    commercial_value:
      project.commercial_value == null
        ? null
        : Number(project.commercial_value),
  }))

  const projectNameById = Object.fromEntries(
    projectList.map((project) => [project.id, project.name])
  )

  const invoiceRecords: InvoiceRecord[] = (invoices || []).map((invoice) => ({
    id: invoice.id,
    invoice_number: invoice.invoice_number,
    amount: Number(invoice.amount),
    currency: invoice.currency || "ETB",
    issue_date: invoice.issue_date,
    due_date: invoice.due_date,
    notes: invoice.notes,
    status: invoice.status,
    project_id: invoice.project_id,
    client_id: invoice.client_id,
    created_at: invoice.created_at,
  }))

  const paymentRecords: PaymentRecord[] = (payments || []).map((payment) => ({
    id: payment.id,
    invoice_id: payment.invoice_id,
    amount: Number(payment.amount),
    paid_on: payment.paid_on,
    method: payment.method,
    notes: payment.notes,
    created_at: payment.created_at,
  }))

  const gapRows = agreedInvoicedGap(projectList, invoiceRecords)
  const moneyRows = workspaceMoneyRisk(invoiceRecords, paymentRecords)

  const timeline: TimelineItem[] = []

  for (const request of recentCrs || []) {
    const at = request.decided_at || request.created_at
    if (!at) continue
    let kind: TimelineKind = "cr_revisions"
    if (request.status === "approved") kind = "cr_approved"
    if (request.status === "rejected") kind = "cr_rejected"
    timeline.push({
      id: `cr-${request.id}`,
      kind,
      label: request.summary || "Change request",
      projectId: request.project_id,
      projectName: projectNameById[request.project_id] || "Project",
      at,
    })
  }

  for (const invoice of invoiceRecords.slice(0, 20)) {
    if (invoice.status === "void") continue
    timeline.push({
      id: `inv-${invoice.id}`,
      kind: "invoice_issued",
      label: `${invoice.invoice_number} · ${invoice.currency} ${Number(
        invoice.amount
      ).toLocaleString()}`,
      projectId: invoice.project_id,
      projectName: projectNameById[invoice.project_id] || "Project",
      at: invoice.created_at,
    })
  }

  for (const milestone of recentMilestones || []) {
    const at = milestone.decided_at || milestone.updated_at
    if (!at) continue
    timeline.push({
      id: `ms-${milestone.id}`,
      kind:
        milestone.status === "accepted"
          ? "milestone_accepted"
          : "milestone_rejected",
      label: milestone.title,
      projectId: milestone.project_id,
      projectName: projectNameById[milestone.project_id] || "Project",
      at,
    })
  }

  for (const payment of recentPayments || []) {
    timeline.push({
      id: `pay-${payment.id}`,
      kind: "payment_recorded",
      label: `Payment recorded`,
      projectId: payment.project_id,
      projectName: projectNameById[payment.project_id] || "Project",
      at: payment.created_at,
    })
  }

  timeline.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  )

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Overview"
        title={org.name}
        description="Where money is at risk and what needs a decision — not vanity counts."
      />

      {missingFinance ? (
        <Alert tone="warn" title="Run Day 13 migration">
          Run <code>supabase/migrations/20261217_invoices_payments.sql</code>{" "}
          for invoice rollups, then refresh.
        </Alert>
      ) : null}

      <OwnerDashboard
        organizationId={orgId}
        gap={primaryCurrencyRow(gapRows)}
        moneyRisk={primaryCurrencyRow(moneyRows) || {
          currency: primaryCurrencyRow(gapRows)?.currency || "ETB",
          outstanding: 0,
          overdue: 0,
        }}
        openChangeRequests={openCrCount ?? openCrs?.length ?? 0}
        milestonesInReview={
          milestoneReviewCount ?? milestonesInReview?.length ?? 0
        }
        timeline={timeline.slice(0, 12)}
      />
    </div>
  )
}

export default OrgOverviewPage
