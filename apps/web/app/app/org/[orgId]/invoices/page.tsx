import { notFound } from "next/navigation"
import { FinanceWorkspace } from "@/components/finance-workspace"
import { InvoicesDirectory } from "@/components/invoices-directory"
import { Alert } from "@/components/ui/alert"
import { PageHeader } from "@/components/ui/page-header"
import type { BillingProfile, TimeEntry } from "@/lib/billing"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string }>
  searchParams: Promise<{ status?: string; project?: string }>
}

const missing = (error?: { message?: string; code?: string } | null) =>
  Boolean(
    error?.code === "42P01" ||
      error?.code === "42703" ||
      error?.code === "PGRST204" ||
      error?.code === "PGRST205" ||
      error?.message?.toLowerCase().includes("does not exist") ||
      error?.message?.toLowerCase().includes("schema cache") ||
      error?.message?.toLowerCase().includes("hourly_rate") ||
      error?.message?.toLowerCase().includes("time_entries") ||
      error?.message?.toLowerCase().includes("legal_name")
  )

const InvoicesPage = async ({ params, searchParams }: PageProps) => {
  const { orgId } = await params
  const { status, project: projectParam } = await searchParams
  const { allowed, org, role, supabase } = await requireOrgAccess(orgId)

  if (!allowed || !org) {
    notFound()
  }

  const [
    { data: invoices, error },
    { data: payments },
    projectsResult,
    clientsResult,
    { data: entries, error: entriesError },
    { data: profile },
  ] = await Promise.all([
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
      .select("id, name, client_id, currency, hourly_rate, service_title, clients(name)")
      .eq("organization_id", orgId)
      .order("name"),
    supabase
      .from("clients")
      .select("id, name, legal_name, company_id, vat_id, billing_address")
      .eq("organization_id", orgId)
      .order("name"),
    supabase
      .from("time_entries")
      .select(
        "id, project_id, worked_on, hours, description, rate, amount, entry_kind, invoice_id, created_at"
      )
      .eq("organization_id", orgId)
      .order("worked_on", { ascending: true }),
    supabase
      .from("organization_billing_profiles")
      .select(
        "legal_name, tax_id, address_line, city_country, email, payment_heading, account_holder, bic, iban, bank_address, next_invoice_number"
      )
      .eq("organization_id", orgId)
      .maybeSingle(),
  ])

  const missingTables =
    error?.message?.toLowerCase().includes("does not exist") ||
    error?.code === "42P01"
  const missingTime =
    missing(projectsResult.error) ||
    missing(clientsResult.error) ||
    missing(entriesError)

  let projects = projectsResult.data
  if (!projects && missing(projectsResult.error)) {
    const fallback = await supabase
      .from("projects")
      .select("id, name, client_id, currency, clients(name)")
      .eq("organization_id", orgId)
      .order("name")
    projects = (fallback.data || []).map((project) => ({
      ...project,
      hourly_rate: null,
      service_title: null,
    }))
  }

  let clients = clientsResult.data
  if (!clients && missing(clientsResult.error)) {
    const fallback = await supabase
      .from("clients")
      .select("id, name")
      .eq("organization_id", orgId)
      .order("name")
    clients = (fallback.data || []).map((client) => ({
      ...client,
      legal_name: null,
      company_id: null,
      vat_id: null,
      billing_address: null,
    }))
  }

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

  const financeProjects = (projects || []).map((project) => {
    const clientValue = project.clients as { name: string } | { name: string }[] | null
    const client = Array.isArray(clientValue) ? clientValue[0] : clientValue
    return {
      id: project.id,
      name: project.name,
      client_id: project.client_id,
      client_name: client?.name || null,
      currency: project.currency,
      hourly_rate: project.hourly_rate != null ? Number(project.hourly_rate) : null,
      service_title: project.service_title ?? null,
    }
  })

  const timeEntries: TimeEntry[] = (entries || []).map((entry) => ({
    ...entry,
    hours: Number(entry.hours),
    rate: Number(entry.rate),
    amount: Number(entry.amount),
    entry_kind: entry.entry_kind === "total" ? "total" : "day",
  }))

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        eyebrow="Money trail"
        title="Finance"
        description="Log time per project, apply the rate, see earnings, and generate a monthly invoice."
      />

      {missingTime ? (
        <Alert tone="warn" title="Run the time billing migration">
          In Supabase → SQL Editor, run{" "}
          <code>supabase/migrations/20261230_time_billing.sql</code>, then refresh.
          Time logging and invoice generation need those tables.
        </Alert>
      ) : (
        <FinanceWorkspace
          organizationId={orgId}
          projects={financeProjects}
          clients={(clients || []).map((client) => ({
            id: client.id,
            name: client.name,
            legal_name: client.legal_name,
            company_id: client.company_id,
            vat_id: client.vat_id,
            billing_address: client.billing_address,
          }))}
          entries={timeEntries}
          invoices={directoryItems}
          payments={paymentItems}
          profile={(profile as BillingProfile | null) || null}
          canManage={Boolean(role)}
          initialProjectId={projectParam}
        />
      )}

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
