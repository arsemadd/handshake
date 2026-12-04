"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

const assertOwner = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { supabase, user: null, error: "You must be signed in." }
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!membership) {
    return { supabase, user, error: "You do not belong to this workspace." }
  }

  if (membership.role !== "owner") {
    return { supabase, user, error: "Only the workspace owner can edit baseline scope." }
  }

  return { supabase, user, error: null }
}

export const updateProjectCommercial = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const clientId = String(formData.get("client_id") || "").trim() || null
  const currency = String(formData.get("currency") || "ETB").trim() || "ETB"
  const valueRaw = String(formData.get("commercial_value") || "").trim()
  const startDate = String(formData.get("start_date") || "").trim() || null
  const endDate = String(formData.get("end_date") || "").trim() || null
  const status = String(formData.get("status") || "draft")

  const commercialValue = valueRaw === "" ? null : Number(valueRaw)
  if (valueRaw !== "" && Number.isNaN(commercialValue)) {
    return { error: "Commercial value must be a number." }
  }

  if (!["draft", "active", "done"].includes(status)) {
    return { error: "Invalid status." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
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

  const { error: updateError } = await supabase
    .from("projects")
    .update({
      client_id: clientId,
      currency,
      commercial_value: commercialValue,
      start_date: startDate,
      end_date: endDate,
      status,
    })
    .eq("id", projectId)
    .eq("organization_id", orgId)

  if (updateError) {
    return { error: updateError.message }
  }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  revalidatePath(`/app/org/${orgId}/projects`)
  return { error: null }
}

export const saveBaselineScope = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const summary = String(formData.get("summary") || "").trim()
  const titles = formData.getAll("deliverable_title").map((v) => String(v).trim())
  const notes = formData.getAll("deliverable_notes").map((v) => String(v).trim())

  const lines = titles
    .map((title, index) => ({
      title,
      notes: notes[index] ? notes[index] : null,
      sort_order: index,
    }))
    .filter((line) => line.title.length > 0)

  if (lines.length === 0) {
    return { error: "Add at least one deliverable with a title." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, client_id")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) {
    return { error: "Project not found." }
  }

  if (!project.client_id) {
    return { error: "Link a client to this project before saving baseline scope." }
  }

  const { data: existing } = await supabase
    .from("scope_documents")
    .select("id")
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  let scopeId = existing?.id as string | undefined

  if (scopeId) {
    const { error: updateError } = await supabase
      .from("scope_documents")
      .update({
        summary,
        updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", scopeId)
      .eq("organization_id", orgId)

    if (updateError) {
      return { error: updateError.message }
    }
  } else {
    const { data: created, error: insertError } = await supabase
      .from("scope_documents")
      .insert({
        organization_id: orgId,
        project_id: projectId,
        summary,
        created_by: user.id,
        updated_by: user.id,
      })
      .select("id")
      .single()

    if (insertError || !created) {
      return { error: insertError?.message || "Could not create scope." }
    }

    scopeId = created.id
  }

  // Insert new lines first, then remove old ones — avoids empty state if insert fails
  const { data: inserted, error: linesError } = await supabase
    .from("scope_deliverables")
    .insert(
      lines.map((line) => ({
        organization_id: orgId,
        scope_document_id: scopeId,
        title: line.title,
        notes: line.notes,
        sort_order: line.sort_order,
      }))
    )
    .select("id")

  if (linesError || !inserted?.length) {
    return { error: linesError?.message || "Could not save deliverables." }
  }

  const keepIds = inserted.map((row) => row.id)
  const { data: allLines, error: listError } = await supabase
    .from("scope_deliverables")
    .select("id")
    .eq("scope_document_id", scopeId)
    .eq("organization_id", orgId)

  if (listError) {
    return { error: listError.message }
  }

  const staleIds = (allLines || [])
    .map((row) => row.id)
    .filter((id) => !keepIds.includes(id))

  if (staleIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("scope_deliverables")
      .delete()
      .in("id", staleIds)
      .eq("organization_id", orgId)

    if (deleteError) {
      return { error: deleteError.message }
    }
  }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  revalidatePath(`/app/org/${orgId}/projects`)
  return { error: null }
}
