import { notFound } from "next/navigation"
import { InvoicesDirectory } from "@/components/invoices-directory"
import { Alert } from "@/components/ui/alert"
import { PageHeader } from "@/components/ui/page-header"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
  searchParams: Promise<{ status?: string }>
}

const InvoicesPage = async ({ params, searchParams }: PageProps) => {
  const { orgId } = await params
  const { status } = await searchParams
  const { allowed, org, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const [{ data: invoices, error }, { data: payments }, { data: projects }, { data: clients }] =
    await Promise.all([
      supabase
        .from("project_invoices")
        .select(
          "id, invoice_number, amount, currency, issue_date, due_date, notes, status, project_id, client_id, created_at"
        )
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
      supabase
        .from("project_payments")
        .select("id, invoice_id, amount, paid_on, method, notes, created_at")
        .eq("organization_id", orgId),
      supabase
        .from("projects")
        .select("id, name")
        .eq("organization_id", orgId),
      supabase
        .from("clients")
        .select("id, name")
        .eq("organization_id", orgId),
    ])

  const missingTables =
    error?.message?.toLowerCase().includes("does not exist") ||
    error?.code === "42P01"

  const projectNameById = Object.fromEntries(
    (projects || []).map((project) => [project.id, project.name])
  )
  const clientNameById = Object.fromEntries(
    (clients || []).map((client) => [client.id, client.name])
  )

  const directoryItems = (invoices || []).map((invoice) => ({
    ...invoice,
    amount: Number(invoice.amount),
    project_name: projectNameById[invoice.project_id] || "Project",
    client_name: invoice.client_id
      ? clientNameById[invoice.client_id] || null
      : null,
  }))

  const paymentItems = (payments || []).map((payment) => ({
    ...payment,
    amount: Number(payment.amount),
  }))

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Money trail"
        title="Invoices"
        description="Workspace invoice grid with filters. Generate invoices from a project. Legal tax invoices stay in your accounting tool."
        actions={
          <span className="sf-badge sf-badge-accent">
            {directoryItems.length} total
          </span>
        }
      />

      {missingTables ? (
        <Alert tone="warn" title="Run Day 13 migration">
          Run <code>supabase/migrations/20261217_invoices_payments.sql</code> in the
          Supabase SQL Editor, then refresh.
        </Alert>
      ) : error ? (
        <Alert tone="warn" title="Invoices unavailable">
          {error.message}
        </Alert>
      ) : (
        <InvoicesDirectory
          organizationId={orgId}
          invoices={directoryItems}
          payments={paymentItems}
          initialFilter={
            status === "issued" ||
            status === "partial" ||
            status === "paid" ||
            status === "overdue" ||
            status === "draft" ||
            status === "void"
              ? status
              : "all"
          }
        />
      )}
    </div>
  )
}

export default InvoicesPage
