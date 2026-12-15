"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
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

export const createClientRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const name = String(formData.get("name") || "").trim()
  const email = String(formData.get("email") || "").trim() || null
  const phone = String(formData.get("phone") || "").trim() || null
  const notes = String(formData.get("notes") || "").trim() || null

  if (name.length < 2) {
    return { error: "Client name is required." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const { data: created, error: insertError } = await supabase
    .from("clients")
    .insert({
      organization_id: orgId,
      name,
      email,
      phone,
      notes,
      created_by: user.id,
    })
    .select("id")
    .single()

  if (insertError || !created) {
    return { error: insertError?.message || "Could not create client." }
  }

  revalidatePath(`/app/org/${orgId}/clients`)
  revalidatePath(`/app/org/${orgId}/clients/${created.id}`)
  revalidatePath(`/app/org/${orgId}`)
  return { error: null, clientId: created.id }
}

export const updateClientRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const clientId = String(formData.get("client_id") || "")
  const name = String(formData.get("name") || "").trim()
  const email = String(formData.get("email") || "").trim() || null
  const phone = String(formData.get("phone") || "").trim() || null
  const notes = String(formData.get("notes") || "").trim() || null

  if (!clientId) {
    return { error: "Missing client." }
  }

  if (name.length < 2) {
    return { error: "Client name is required." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const { error: updateError } = await supabase
    .from("clients")
    .update({
      name,
      email,
      phone,
      notes,
    })
    .eq("id", clientId)
    .eq("organization_id", orgId)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath(`/app/org/${orgId}/clients`)
  revalidatePath(`/app/org/${orgId}/clients/${clientId}`)
  revalidatePath(`/app/org/${orgId}/projects`)
  return { error: null }
}

export const createProjectRecord = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const name = String(formData.get("name") || "").trim()
  const status = String(formData.get("status") || "draft")
  const clientId = String(formData.get("client_id") || "").trim() || null
  const currency = String(formData.get("currency") || "ETB").trim() || "ETB"
  const valueRaw = String(formData.get("commercial_value") || "").trim()
  const startDate = String(formData.get("start_date") || "").trim() || null
  const endDate = String(formData.get("end_date") || "").trim() || null

  if (name.length < 2) {
    return { error: "Project name is required." }
  }

  if (!["draft", "active", "done"].includes(status)) {
    return { error: "Invalid status." }
  }

  const commercialValue = valueRaw === "" ? null : Number(valueRaw)
  if (valueRaw !== "" && Number.isNaN(commercialValue)) {
    return { error: "Commercial value must be a number." }
  }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  if (clientId) {
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("id", clientId)
      .eq("organization_id", orgId)
      .maybeSingle()

    if (!client) {
      return { error: "That client is not in this workspace." }
    }
  }

  const { data: created, error: insertError } = await supabase
    .from("projects")
    .insert({
      organization_id: orgId,
      client_id: clientId,
      name,
      status,
      currency,
      commercial_value: commercialValue,
      start_date: startDate,
      end_date: endDate,
      created_by: user.id,
    })
    .select("id")
    .single()

  if (insertError || !created) {
    return { error: insertError?.message || "Could not create project." }
  }

  revalidatePath(`/app/org/${orgId}/projects`)
  revalidatePath(`/app/org/${orgId}`)
  redirect(`/app/org/${orgId}/projects/${created.id}`)
}
