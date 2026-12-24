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

const revalidateMilestonePaths = (orgId: string, projectId: string) => {
  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  revalidatePath(`/portal/projects/${projectId}`)
}

export const createMilestone = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const title = String(formData.get("title") || "").trim()
  const notes = String(formData.get("notes") || "").trim() || null
  const dueDate = String(formData.get("due_date") || "").trim() || null
  const deliverableId =
    String(formData.get("scope_deliverable_id") || "").trim() || null

  if (!title) return { error: "Milestone title is required." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: project } = await supabase
    .from("projects")
    .select("id, client_id")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) return { error: "Project not found." }
  if (!project.client_id) {
    return { error: "Link a client before adding milestones." }
  }

  if (deliverableId) {
    const { data: deliverable } = await supabase
      .from("scope_deliverables")
      .select("id, scope_document_id")
      .eq("id", deliverableId)
      .eq("organization_id", orgId)
      .maybeSingle()

    if (!deliverable) {
      return { error: "That deliverable is not on this project." }
    }

    const { data: scopeDoc } = await supabase
      .from("scope_documents")
      .select("id")
      .eq("id", deliverable.scope_document_id)
      .eq("project_id", projectId)
      .eq("organization_id", orgId)
      .maybeSingle()

    if (!scopeDoc) {
      return { error: "That deliverable is not on this project." }
    }
  }

  const { error: insertError } = await supabase.from("project_milestones").insert({
    organization_id: orgId,
    project_id: projectId,
    title,
    notes,
    due_date: dueDate,
    scope_deliverable_id: deliverableId,
    status: "todo",
    created_by: user.id,
  })

  if (insertError) return { error: insertError.message }

  revalidateMilestonePaths(orgId, projectId)
  return { error: null }
}

export const updateMilestone = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const milestoneId = String(formData.get("milestone_id") || "")
  const title = String(formData.get("title") || "").trim()
  const notes = String(formData.get("notes") || "").trim() || null
  const dueDate = String(formData.get("due_date") || "").trim() || null
  const deliverableId =
    String(formData.get("scope_deliverable_id") || "").trim() || null

  if (!milestoneId) return { error: "Missing milestone." }
  if (!title) return { error: "Milestone title is required." }

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: existing } = await supabase
    .from("project_milestones")
    .select("id, status")
    .eq("id", milestoneId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!existing) return { error: "Milestone not found." }
  if (!["todo", "rejected"].includes(existing.status)) {
    return { error: "Only todo or rejected milestones can be edited." }
  }

  const { error: updateError } = await supabase
    .from("project_milestones")
    .update({
      title,
      notes,
      due_date: dueDate,
      scope_deliverable_id: deliverableId,
      status: "todo",
      decision_reason: null,
      decided_by_email: null,
      decided_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", milestoneId)
    .eq("organization_id", orgId)

  if (updateError) return { error: updateError.message }

  revalidateMilestonePaths(orgId, projectId)
  return { error: null }
}

export const sendMilestoneForReview = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const milestoneId = String(formData.get("milestone_id") || "")

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: existing } = await supabase
    .from("project_milestones")
    .select("id, status")
    .eq("id", milestoneId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!existing) return { error: "Milestone not found." }
  if (!["todo", "rejected"].includes(existing.status)) {
    return { error: "Only todo or rejected milestones can be sent for review." }
  }

  const { error: updateError } = await supabase
    .from("project_milestones")
    .update({
      status: "in_review",
      decision_reason: null,
      decided_by_email: null,
      decided_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", milestoneId)
    .eq("organization_id", orgId)

  if (updateError) return { error: updateError.message }

  revalidateMilestonePaths(orgId, projectId)
  return { error: null }
}

export const deleteMilestone = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const milestoneId = String(formData.get("milestone_id") || "")

  const { supabase, user, error } = await assertMember(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: existing } = await supabase
    .from("project_milestones")
    .select("id, status")
    .eq("id", milestoneId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!existing) return { error: "Milestone not found." }
  if (existing.status === "accepted") {
    return { error: "Accepted milestones cannot be deleted." }
  }

  const { error: deleteError } = await supabase
    .from("project_milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("organization_id", orgId)

  if (deleteError) return { error: deleteError.message }

  revalidateMilestonePaths(orgId, projectId)
  return { error: null }
}

export const decidePortalMilestone = async (formData: FormData) => {
  const token = String(formData.get("token") || "").trim()
  const email = String(formData.get("email") || "").trim().toLowerCase()
  const milestoneId = String(formData.get("milestone_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const decision = String(formData.get("decision") || "").trim()
  const reason = String(formData.get("decision_reason") || "").trim()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) {
    return { error: "Sign in to the client portal with an invited email." }
  }

  const actorEmail = user.email.toLowerCase()
  if (email && email !== actorEmail) {
    return { error: "Signed-in email must match the invited email." }
  }

  if (token) {
    const { data, error } = await supabase.rpc("portal_decide_milestone", {
      p_token: token,
      p_email: actorEmail,
      p_milestone_id: milestoneId,
      p_decision: decision,
      p_reason: reason,
    })
    if (error) return { error: error.message }
    const payload = data as { error?: string | null }
    if (payload?.error) return { error: payload.error }
    revalidatePath(`/portal/t/${token}`)
    return { error: null }
  }

  const { data, error } = await supabase.rpc(
    "portal_decide_milestone_for_email",
    {
      p_email: actorEmail,
      p_project_id: projectId,
      p_milestone_id: milestoneId,
      p_decision: decision,
      p_reason: reason,
    }
  )

  if (error) return { error: error.message }
  const payload = data as { error?: string | null }
  if (payload?.error) return { error: payload.error }

  revalidatePath(`/portal/projects/${projectId}`)
  revalidatePath("/portal")
  return { error: null }
}
