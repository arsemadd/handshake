"use server"

import { revalidatePath } from "next/cache"
import {
  buildInvoiceDocument,
  entryAmount,
  monthBounds,
  type BillingProfile,
} from "@/lib/billing"
import { createClient } from "@/lib/supabase/server"

const assertMember = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { supabase, user: null, error: "You must be signed in." }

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

const revalidateBilling = (orgId: string, projectId?: string) => {
  revalidatePath(`/app/org/${orgId}/invoices`)
  revalidatePath(`/app/org/${orgId}`)
  revalidatePath(`/app/org/${orgId}/invoices`, "layout")
  if (projectId) revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
}

const missingTable = (message?: string) =>
  Boolean(message && /does not exist|schema cache|could not find/i.test(message))

export const saveProjectRate = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const rateRaw = String(formData.get("hourly_rate") || "").trim()
  const serviceTitle =
    String(formData.get("service_title") || "").trim() || null

  const rate = Number(rateRaw)
  if (!rateRaw || Number.isNaN(rate) || rate < 0) {
    return { error: "Enter a valid hourly rate." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { error: updateError } = await supabase
    .from("projects")
    .update({ hourly_rate: rate, service_title: serviceTitle })
    .eq("id", projectId)
    .eq("organization_id", orgId)

  if (updateError) {
    return {
      error: missingTable(updateError.message)
        ? "Run supabase/migrations/20261230_time_billing.sql, then refresh."
        : updateError.message,
    }
  }

  revalidateBilling(orgId, projectId)
  return { error: null }
}

export const saveBillingProfile = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const nextRaw = String(formData.get("next_invoice_number") || "1").trim()
  const nextNumber = Number(nextRaw)
  if (!Number.isInteger(nextNumber) || nextNumber < 1) {
    return { error: "Next invoice number must be a whole number." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const row = {
    organization_id: orgId,
    legal_name: String(formData.get("legal_name") || "").trim() || null,
    tax_id: String(formData.get("tax_id") || "").trim() || null,
    address_line: String(formData.get("address_line") || "").trim() || null,
    city_country: String(formData.get("city_country") || "").trim() || null,
    email: String(formData.get("email") || "").trim() || null,
    payment_heading:
      String(formData.get("payment_heading") || "").trim() || "Wise Account:",
    account_holder: String(formData.get("account_holder") || "").trim() || null,
    bic: String(formData.get("bic") || "").trim() || null,
    iban: String(formData.get("iban") || "").trim() || null,
    bank_address: String(formData.get("bank_address") || "").trim() || null,
    next_invoice_number: nextNumber,
    updated_at: new Date().toISOString(),
  }

  const { error: upsertError } = await supabase
    .from("organization_billing_profiles")
    .upsert(row)

  if (upsertError) {
    return {
      error: missingTable(upsertError.message)
        ? "Run supabase/migrations/20261230_time_billing.sql, then refresh."
        : upsertError.message,
    }
  }

  revalidateBilling(orgId)
  return { error: null }
}

export const saveClientBilling = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const clientId = String(formData.get("client_id") || "")
  if (!clientId) return { error: "Choose a client." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { error: updateError } = await supabase
    .from("clients")
    .update({
      legal_name: String(formData.get("legal_name") || "").trim() || null,
      company_id: String(formData.get("company_id") || "").trim() || null,
      vat_id: String(formData.get("vat_id") || "").trim() || null,
      billing_address:
        String(formData.get("billing_address") || "").trim() || null,
    })
    .eq("id", clientId)
    .eq("organization_id", orgId)

  if (updateError) {
    return {
      error: missingTable(updateError.message)
        ? "Run supabase/migrations/20261230_time_billing.sql, then refresh."
        : updateError.message,
    }
  }

  revalidateBilling(orgId)
  revalidatePath(`/app/org/${orgId}/clients/${clientId}`)
  return { error: null }
}

export const createTimeEntry = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const workedOn = String(formData.get("worked_on") || "").trim()
  const hoursRaw = String(formData.get("hours") || "").trim()
  const description = String(formData.get("description") || "").trim() || null
  const kind = String(formData.get("entry_kind") || "day")

  const hours = Number(hoursRaw)
  if (!projectId) return { error: "Choose a project." }
  if (!workedOn) return { error: "Date is required." }
  if (!hoursRaw || Number.isNaN(hours) || hours <= 0) {
    return { error: "Enter hours greater than zero." }
  }
  if (kind !== "day" && kind !== "total") return { error: "Invalid entry type." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: project } = await supabase
    .from("projects")
    .select("id, hourly_rate")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) return { error: "Project not found." }
  const rate = Number(project.hourly_rate)
  if (!project.hourly_rate || Number.isNaN(rate) || rate < 0) {
    return { error: "Set the hourly rate for this project first." }
  }

  const { error: insertError } = await supabase.from("time_entries").insert({
    organization_id: orgId,
    project_id: projectId,
    worked_on: workedOn,
    hours,
    description,
    rate,
    amount: entryAmount(hours, rate),
    entry_kind: kind,
    created_by: user.id,
  })

  if (insertError) {
    return {
      error: missingTable(insertError.message)
        ? "Run supabase/migrations/20261230_time_billing.sql, then refresh."
        : insertError.message,
    }
  }

  revalidateBilling(orgId, projectId)
  return { error: null }
}

export const deleteTimeEntry = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const entryId = String(formData.get("entry_id") || "")
  const projectId = String(formData.get("project_id") || "")

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: entry } = await supabase
    .from("time_entries")
    .select("id, invoice_id, project_id")
    .eq("id", entryId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!entry) return { error: "Time entry not found." }
  if (entry.invoice_id) {
    return { error: "This time is already on an invoice. Void is not available here." }
  }

  const { error: deleteError } = await supabase
    .from("time_entries")
    .delete()
    .eq("id", entryId)
    .eq("organization_id", orgId)

  if (deleteError) return { error: deleteError.message }

  revalidateBilling(orgId, projectId || entry.project_id)
  return { error: null }
}

export const generateMonthlyInvoice = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const month = String(formData.get("month") || "").trim()
  const issueDate =
    String(formData.get("issue_date") || "").trim() ||
    new Date().toISOString().slice(0, 10)
  const dueDate = String(formData.get("due_date") || "").trim()
  const includeAllUnbilled = String(formData.get("include_all") || "") === "1"

  if (!projectId) return { error: "Choose a project." }
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: "Choose a month." }
  if (!dueDate) return { error: "Due date is required." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: project } = await supabase
    .from("projects")
    .select(
      "id, name, client_id, currency, hourly_rate, service_title, clients(id, name, legal_name, company_id, vat_id, billing_address)"
    )
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) return { error: "Project not found." }
  if (!project.client_id) {
    return { error: "Link a client to this project before generating an invoice." }
  }

  const { start, end } = monthBounds(month)
  let query = supabase
    .from("time_entries")
    .select("id, hours, amount, worked_on, invoice_id")
    .eq("organization_id", orgId)
    .eq("project_id", projectId)
    .is("invoice_id", null)

  if (!includeAllUnbilled) {
    query = query.gte("worked_on", start).lte("worked_on", end)
  }

  const { data: entries, error: entriesError } = await query
  if (entriesError) {
    return {
      error: missingTable(entriesError.message)
        ? "Run supabase/migrations/20261230_time_billing.sql, then refresh."
        : entriesError.message,
    }
  }
  if (!entries?.length) {
    return { error: "No unbilled time in this period." }
  }

  const hours = entries.reduce((sum, row) => sum + Number(row.hours), 0)
  const amount = entries.reduce((sum, row) => sum + Number(row.amount), 0)

  const { data: profile } = await supabase
    .from("organization_billing_profiles")
    .select("*")
    .eq("organization_id", orgId)
    .maybeSingle()

  const nextNumber = profile?.next_invoice_number || 1
  const invoiceNumber = `#${nextNumber}`

  const clientValue = project.clients as
    | {
        name: string
        legal_name: string | null
        company_id: string | null
        vat_id: string | null
        billing_address: string | null
      }
    | {
        name: string
        legal_name: string | null
        company_id: string | null
        vat_id: string | null
        billing_address: string | null
      }[]
    | null
  const client = Array.isArray(clientValue) ? clientValue[0] : clientValue

  const document = buildInvoiceDocument({
    invoiceNumber,
    issuedOn: issueDate,
    currency: project.currency || "EUR",
    periodLabel: includeAllUnbilled ? "Unbilled time" : month,
    profile: (profile as BillingProfile | null) || null,
    client: client || { name: "Client" },
    serviceTitle:
      project.service_title || "QA & Product management Services",
    hours,
    amount,
  })

  const { data: created, error: insertError } = await supabase
    .from("project_invoices")
    .insert({
      organization_id: orgId,
      project_id: projectId,
      client_id: project.client_id,
      invoice_number: invoiceNumber,
      amount,
      currency: project.currency || "EUR",
      issue_date: issueDate,
      due_date: dueDate,
      notes: `Logged time · ${hours}h · ${document.periodLabel}`,
      status: "issued",
      document,
      period_start: includeAllUnbilled ? null : start,
      period_end: includeAllUnbilled ? null : end,
      created_by: user.id,
    })
    .select("id, invoice_number")
    .single()

  if (insertError || !created) {
    return { error: insertError?.message || "Could not create invoice." }
  }

  const { error: linkError } = await supabase
    .from("time_entries")
    .update({ invoice_id: created.id })
    .in(
      "id",
      entries.map((row) => row.id)
    )
    .eq("organization_id", orgId)

  if (linkError) return { error: linkError.message }

  if (profile) {
    await supabase
      .from("organization_billing_profiles")
      .update({
        next_invoice_number: nextNumber + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("organization_id", orgId)
  } else {
    await supabase.from("organization_billing_profiles").insert({
      organization_id: orgId,
      next_invoice_number: nextNumber + 1,
    })
  }

  revalidateBilling(orgId, projectId)
  return { error: null, invoiceId: created.id, invoiceNumber: created.invoice_number }
}
