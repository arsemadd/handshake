import Link from "next/link"
import { notFound } from "next/navigation"
import { InvoiceDocumentView } from "@/components/invoice-document"
import { PrintInvoiceButton } from "@/components/print-invoice-button"
import { Alert } from "@/components/ui/alert"
import type { InvoiceDocument } from "@/lib/billing"
import { requireOrgAccess } from "@/lib/org"

type PageProps = {
  params: Promise<{ orgId: string; invoiceId: string }>
}

const missingDocument = (error?: { message?: string; code?: string } | null) =>
  Boolean(
    error?.code === "42703" ||
      error?.code === "PGRST204" ||
      error?.message?.toLowerCase().includes("document") ||
      error?.message?.toLowerCase().includes("schema cache")
  )

const InvoicePrintPage = async ({ params }: PageProps) => {
  const { orgId, invoiceId } = await params
  const { allowed, org, supabase } = await requireOrgAccess(orgId)
  if (!allowed || !org) notFound()

  const withDocument = await supabase
    .from("project_invoices")
    .select("id, invoice_number, document, project_id")
    .eq("id", invoiceId)
    .eq("organization_id", orgId)
    .maybeSingle()

  const invoice = withDocument.data
    ? withDocument.data
    : missingDocument(withDocument.error)
      ? (
          await supabase
            .from("project_invoices")
            .select("id, invoice_number, project_id")
            .eq("id", invoiceId)
            .eq("organization_id", orgId)
            .maybeSingle()
        ).data
      : null

  if (!invoice) notFound()

  const doc = ("document" in invoice ? invoice.document : null) as InvoiceDocument | null

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/app/org/${orgId}/invoices`} className="sf-link text-[13px]">
          Back to finance
        </Link>
        {doc ? <PrintInvoiceButton /> : null}
      </div>
      {doc ? (
        <div className="overflow-hidden rounded-[18px] border border-sf-border bg-white print:rounded-none print:border-0">
          <InvoiceDocumentView doc={doc} />
        </div>
      ) : (
        <Alert tone="warn" title="No printable layout">
          This invoice was created before time-based invoices. Generate a monthly
          invoice from Finance to get the printable template.
        </Alert>
      )}
    </div>
  )
}

export default InvoicePrintPage
