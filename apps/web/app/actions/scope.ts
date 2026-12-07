"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

type ScopeLine = {
  title: string
  notes: string | null
  sort_order: number
}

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

const parseLines = (formData: FormData) => {
  const titles = formData.getAll("deliverable_title").map((v) => String(v).trim())
  const notes = formData.getAll("deliverable_notes").map((v) => String(v).trim())

  return titles
    .map((title, index) => ({
      title,
      notes: notes[index] ? notes[index] : null,
      sort_order: index,
    }))
    .filter((line) => line.title.length > 0)
}

const upsertCurrentScope = async ({
  supabase,
  userId,
  orgId,
  projectId,
  summary,
  lines,
}: {
  supabase: Awaited<ReturnType<typeof createClient>>
  userId: string
  orgId: string
  projectId: string
  summary: string
  lines: ScopeLine[]
}) => {
  const { data: project } = await supabase
    .from("projects")
    .select("id, client_id")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) {
    return { error: "Project not found.", scopeId: null as string | null }
  }

  if (!project.client_id) {
    return {
      error: "Link a client to this project before saving baseline scope.",
      scopeId: null as string | null,
    }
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
        updated_by: userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", scopeId)
      .eq("organization_id", orgId)

    if (updateError) {
      return { error: updateError.message, scopeId: null as string | null }
    }
  } else {
    const { data: created, error: insertError } = await supabase
      .from("scope_documents")
      .insert({
        organization_id: orgId,
        project_id: projectId,
        summary,
        created_by: userId,
        updated_by: userId,
      })
      .select("id")
      .single()

    if (insertError || !created) {
      return {
        error: insertError?.message || "Could not create scope.",
        scopeId: null as string | null,
      }
    }

    scopeId = created.id
  }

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
    return {
      error: linesError?.message || "Could not save deliverables.",
      scopeId: null as string | null,
    }
  }

  const keepIds = inserted.map((row) => row.id)
  const { data: allLines, error: listError } = await supabase
    .from("scope_deliverables")
    .select("id")
    .eq("scope_document_id", scopeId)
    .eq("organization_id", orgId)

  if (listError) {
    return { error: listError.message, scopeId: null as string | null }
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
      return { error: deleteError.message, scopeId: null as string | null }
    }
  }

  return { error: null as string | null, scopeId }
}

const revalidateProject = (orgId: string, projectId: string) => {
  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  revalidatePath(`/app/org/${orgId}/projects`)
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

  revalidateProject(orgId, projectId)
  return { error: null }
}

export const saveBaselineScope = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const summary = String(formData.get("summary") || "").trim()
  const lines = parseLines(formData)

  if (lines.length === 0) {
    return { error: "Add at least one deliverable with a title." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const result = await upsertCurrentScope({
    supabase,
    userId: user.id,
    orgId,
    projectId,
    summary,
    lines,
  })

  if (result.error) {
    return { error: result.error }
  }

  revalidateProject(orgId, projectId)
  return { error: null }
}

export const saveAsNewScopeVersion = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const summary = String(formData.get("summary") || "").trim()
  const lines = parseLines(formData)

  if (lines.length === 0) {
    return { error: "Add at least one deliverable with a title." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const result = await upsertCurrentScope({
    supabase,
    userId: user.id,
    orgId,
    projectId,
    summary,
    lines,
  })

  if (result.error || !result.scopeId) {
    return { error: result.error || "Could not save current scope." }
  }

  const { data: latest } = await supabase
    .from("scope_versions")
    .select("version_number")
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle()

  const nextNumber = (latest?.version_number || 0) + 1

  const { data: version, error: versionError } = await supabase
    .from("scope_versions")
    .insert({
      organization_id: orgId,
      project_id: projectId,
      scope_document_id: result.scopeId,
      version_number: nextNumber,
      summary,
      created_by: user.id,
    })
    .select("id, version_number")
    .single()

  if (versionError || !version) {
    return { error: versionError?.message || "Could not create version." }
  }

  const { error: snapError } = await supabase.from("scope_version_deliverables").insert(
    lines.map((line) => ({
      organization_id: orgId,
      scope_version_id: version.id,
      title: line.title,
      notes: line.notes,
      sort_order: line.sort_order,
    }))
  )

  if (snapError) {
    return { error: snapError.message }
  }

  revalidateProject(orgId, projectId)
  revalidatePath(`/app/org/${orgId}/projects/${projectId}/versions/${version.id}`)
  return { error: null, versionId: version.id, versionNumber: version.version_number }
}

const parseChangeLines = (formData: FormData) => {
  // Reuse the same field names as baseline deliverables for simplicity.
  // Each line is a proposed change item to capture "what changed".
  return parseLines(formData)
}

export const submitScopeChangeRequest = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const summary = String(formData.get("summary") || "").trim()
  const priceRaw = String(formData.get("proposed_price") || "").trim()
  const lines = parseChangeLines(formData)

  if (!summary) {
    return { error: "Add a short description of the requested change." }
  }

  if (lines.length === 0) {
    return { error: "Add at least one change line with a title." }
  }

  const proposedPrice = priceRaw === "" ? null : Number(priceRaw)
  if (priceRaw !== "" && Number.isNaN(proposedPrice)) {
    return { error: "Proposed price must be a number." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) {
    return { error: error || "Not signed in." }
  }

  const { data: request, error: requestError } = await supabase
    .from("scope_change_requests")
    .insert({
      organization_id: orgId,
      project_id: projectId,
      summary,
      proposed_price: proposedPrice,
      status: "submitted",
      created_by: user.id,
    })
    .select("id")
    .single()

  if (requestError || !request?.id) {
    return { error: requestError?.message || "Could not submit change request." }
  }

  const { error: linesError } = await supabase
    .from("scope_change_request_lines")
    .insert(
      lines.map((line) => ({
        organization_id: orgId,
        scope_change_request_id: request.id,
        title: line.title,
        notes: line.notes,
        sort_order: line.sort_order,
      }))
    )

  if (linesError) {
    return { error: linesError.message }
  }

  revalidateProject(orgId, projectId)
  return { error: null, changeRequestId: request.id }
}

export const updateScopeChangeRequest = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const requestId = String(formData.get("change_request_id") || "")
  const summary = String(formData.get("summary") || "").trim()
  const priceRaw = String(formData.get("proposed_price") || "").trim()
  const lines = parseChangeLines(formData)

  if (!requestId) return { error: "Missing change request." }
  if (!summary) return { error: "Add a short description of the requested change." }
  if (lines.length === 0) return { error: "Add at least one change line with a title." }

  const proposedPrice = priceRaw === "" ? null : Number(priceRaw)
  if (priceRaw !== "" && Number.isNaN(proposedPrice)) {
    return { error: "Proposed price must be a number." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: existing } = await supabase
    .from("scope_change_requests")
    .select("id, status")
    .eq("id", requestId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!existing) return { error: "Change request not found." }
  if (!["submitted", "revisions_requested"].includes(existing.status)) {
    return { error: "Only submitted or revise-requested items can be edited." }
  }

  const { error: updateError } = await supabase
    .from("scope_change_requests")
    .update({
      summary,
      proposed_price: proposedPrice,
      status: "submitted",
      decision_reason: null,
      decided_by: null,
      decided_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .eq("organization_id", orgId)

  if (updateError) return { error: updateError.message }

  const { error: deleteError } = await supabase
    .from("scope_change_request_lines")
    .delete()
    .eq("scope_change_request_id", requestId)
    .eq("organization_id", orgId)

  if (deleteError) return { error: deleteError.message }

  const { error: linesError } = await supabase
    .from("scope_change_request_lines")
    .insert(
      lines.map((line) => ({
        organization_id: orgId,
        scope_change_request_id: requestId,
        title: line.title,
        notes: line.notes,
        sort_order: line.sort_order,
      }))
    )

  if (linesError) return { error: linesError.message }

  revalidateProject(orgId, projectId)
  return { error: null }
}

export const decideScopeChangeRequest = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const requestId = String(formData.get("change_request_id") || "")
  const decision = String(formData.get("decision") || "").trim()
  const reason = String(formData.get("decision_reason") || "").trim()

  if (!requestId) return { error: "Missing change request." }
  if (!["approved", "rejected", "revisions_requested"].includes(decision)) {
    return { error: "Invalid decision." }
  }
  if ((decision === "rejected" || decision === "revisions_requested") && !reason) {
    return { error: "Write a reason for reject or ask to revise." }
  }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: request } = await supabase
    .from("scope_change_requests")
    .select("id, status, summary, proposed_price")
    .eq("id", requestId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!request) return { error: "Change request not found." }
  if (!["submitted", "revisions_requested"].includes(request.status)) {
    return { error: "This request is already decided." }
  }

  if (decision === "approved") {
    const { data: changeLines } = await supabase
      .from("scope_change_request_lines")
      .select("title, notes, sort_order")
      .eq("scope_change_request_id", requestId)
      .eq("organization_id", orgId)
      .order("sort_order", { ascending: true })

    if (!changeLines?.length) {
      return { error: "Approved request needs at least one line." }
    }

    const { data: existingScope } = await supabase
      .from("scope_documents")
      .select("id, summary")
      .eq("project_id", projectId)
      .eq("organization_id", orgId)
      .maybeSingle()

    let currentLines: ScopeLine[] = []
    if (existingScope?.id) {
      const { data: existingLines } = await supabase
        .from("scope_deliverables")
        .select("title, notes, sort_order")
        .eq("scope_document_id", existingScope.id)
        .eq("organization_id", orgId)
        .order("sort_order", { ascending: true })

      currentLines = (existingLines || []).map((line, index) => ({
        title: line.title,
        notes: line.notes,
        sort_order: index,
      }))
    }

    const nextSummary = existingScope?.summary
      ? (existingScope.summary + "\n\nApproved change: " + request.summary).trim()
      : request.summary

    const mergedLines = [
      ...currentLines,
      ...changeLines.map((line) => ({
        title: line.title,
        notes: line.notes,
        sort_order: 0,
      })),
    ].map((line, index) => ({ ...line, sort_order: index }))

    const applied = await upsertCurrentScope({
      supabase,
      userId: user.id,
      orgId,
      projectId,
      summary: nextSummary,
      lines: mergedLines,
    })

    if (applied.error) return { error: applied.error }

    if (request.proposed_price != null) {
      const { error: priceError } = await supabase
        .from("projects")
        .update({ commercial_value: request.proposed_price })
        .eq("id", projectId)
        .eq("organization_id", orgId)

      if (priceError) return { error: priceError.message }
    }
  }

  const { error: decideError } = await supabase
    .from("scope_change_requests")
    .update({
      status: decision,
      decision_reason: reason || null,
      decided_by: user.id,
      decided_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", requestId)
    .eq("organization_id", orgId)

  if (decideError) return { error: decideError.message }

  revalidateProject(orgId, projectId)
  return { error: null }
}
