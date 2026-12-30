"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

const assertMember = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { supabase, user: null, error: "You must be signed in." }
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("id")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!membership) {
    return { supabase, user, error: "You do not belong to this workspace." }
  }

  return { supabase, user, error: null }
}

const revalidateFinance = (orgId: string, projectId: string) => {
  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  revalidatePath(`/app/org/${orgId}/invoices`)
  revalidatePath(`/app/org/${orgId}`)
  revalidatePath(`/portal/projects/${projectId}`)
}

export const createInvoiceRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const amountRaw = String(formData.get("amount") || "").trim()
  const issueDate = String(formData.get("issue_date") || "").trim()
  const dueDate = String(formData.get("due_date") || "").trim()
  const notes = String(formData.get("notes") || "").trim() || null
  const status = String(formData.get("status") || "issued").trim()

  const amount = Number(amountRaw)
  if (!amountRaw || Number.isNaN(amount) || amount < 0) {
    return { error: "Enter a valid invoice amount." }
  }
  if (!issueDate) return { error: "Issue date is required." }
  if (!dueDate) return { error: "Due date is required." }
  if (!["draft", "issued"].includes(status)) {
    return { error: "Invalid invoice status." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: project } = await supabase
    .from("projects")
    .select("id, client_id, currency, commercial_value")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) return { error: "Project not found." }
  if (!project.client_id) {
    return { error: "Link a client before issuing an invoice." }
  }

  const { data: numberData, error: numberError } = await supabase.rpc(
    "next_invoice_number",
    { p_org: orgId }
  )

  if (numberError || !numberData) {
    return { error: numberError?.message || "Could not generate invoice number." }
  }

  const { data: created, error: insertError } = await supabase
    .from("project_invoices")
    .insert({
      organization_id: orgId,
      project_id: projectId,
      client_id: project.client_id,
      invoice_number: numberData as string,
      amount,
      currency: project.currency || "ETB",
      issue_date: issueDate,
      due_date: dueDate,
      notes,
      status,
      created_by: user.id,
    })
    .select("id, invoice_number")
    .single()

  if (insertError || !created) {
    return { error: insertError?.message || "Could not create invoice." }
  }

  revalidateFinance(orgId, projectId)
  return {
    error: null,
    invoiceId: created.id,
    invoiceNumber: created.invoice_number,
    warning:
      project.commercial_value != null && amount > Number(project.commercial_value)
        ? "Invoice amount is higher than the agreed project price."
        : null,
  }
}

export const voidInvoiceRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const invoiceId = String(formData.get("invoice_id") || "")

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { error: updateError } = await supabase
    .from("project_invoices")
    .update({
      status: "void",
      updated_at: new Date().toISOString(),
    })
    .eq("id", invoiceId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)

  if (updateError) return { error: updateError.message }

  await supabase
    .from("time_entries")
    .update({ invoice_id: null })
    .eq("invoice_id", invoiceId)
    .eq("organization_id", orgId)

  revalidateFinance(orgId, projectId)
  return { error: null }
}

export const createPaymentRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const invoiceId = String(formData.get("invoice_id") || "")
  const amountRaw = String(formData.get("amount") || "").trim()
  const paidOn = String(formData.get("paid_on") || "").trim()
  const method = String(formData.get("method") || "bank_transfer").trim()
  const notes = String(formData.get("notes") || "").trim() || null

  const amount = Number(amountRaw)
  if (!invoiceId) return { error: "Select an invoice." }
  if (!amountRaw || Number.isNaN(amount) || amount <= 0) {
    return { error: "Enter a valid payment amount." }
  }
  if (!paidOn) return { error: "Payment date is required." }
  if (!method) return { error: "Payment method is required." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: invoice } = await supabase
    .from("project_invoices")
    .select("id, amount, status, project_id")
    .eq("id", invoiceId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!invoice || invoice.project_id !== projectId) {
    return { error: "Invoice not found on this project." }
  }
  if (invoice.status === "void") {
    return { error: "Cannot record payment on a void invoice." }
  }

  const { data: existingPayments } = await supabase
    .from("project_payments")
    .select("amount")
    .eq("invoice_id", invoiceId)
    .eq("organization_id", orgId)

  const paidSoFar = (existingPayments || []).reduce(
    (sum, row) => sum + Number(row.amount),
    0
  )
  const nextTotal = paidSoFar + amount
  const exceeds = nextTotal > Number(invoice.amount)

  const { error: insertError } = await supabase.from("project_payments").insert({
    organization_id: orgId,
    project_id: projectId,
    invoice_id: invoiceId,
    amount,
    paid_on: paidOn,
    method,
    notes,
    created_by: user.id,
  })

  if (insertError) return { error: insertError.message }

  revalidateFinance(orgId, projectId)
  return {
    error: null,
    warning: exceeds
      ? `Warning: payments on this invoice now total ${nextTotal}, above invoice amount ${invoice.amount}.`
      : null,
  }
}
