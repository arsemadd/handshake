"use server"

import { createHash, randomBytes } from "crypto"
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

  if (!membership || membership.role !== "owner") {
    return {
      supabase,
      user,
      error: "Only the workspace owner can manage client access.",
    }
  }

  return { supabase, user, error: null }
}

const normalizeEmail = (email: string) => email.trim().toLowerCase()

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex")

export const inviteClientEmail = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const clientId = String(formData.get("client_id") || "")
  const email = normalizeEmail(String(formData.get("email") || ""))

  if (!clientId) return { error: "Missing client." }
  if (!email || !email.includes("@")) return { error: "Enter a valid email." }

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: client } = await supabase
    .from("clients")
    .select("id")
    .eq("id", clientId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!client) return { error: "Client not found." }

  const { error: insertError } = await supabase.from("client_invites").insert({
    organization_id: orgId,
    client_id: clientId,
    email,
    created_by: user.id,
  })

  if (insertError) {
    if (insertError.code === "23505") {
      return { error: "That email is already invited." }
    }
    return { error: insertError.message }
  }

  revalidatePath(`/app/org/${orgId}/clients/${clientId}`)
  revalidatePath(`/app/org/${orgId}/projects`)
  return { error: null }
}

export const removeClientInvite = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const clientId = String(formData.get("client_id") || "")
  const inviteId = String(formData.get("invite_id") || "")

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { error: deleteError } = await supabase
    .from("client_invites")
    .delete()
    .eq("id", inviteId)
    .eq("client_id", clientId)
    .eq("organization_id", orgId)

  if (deleteError) return { error: deleteError.message }

  revalidatePath(`/app/org/${orgId}/clients/${clientId}`)
  return { error: null }
}

export const createProjectPortalLink = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { data: project } = await supabase
    .from("projects")
    .select("id, client_id")
    .eq("id", projectId)
    .eq("organization_id", orgId)
    .maybeSingle()

  if (!project) return { error: "Project not found." }
  if (!project.client_id) {
    return { error: "Link a client before creating a client portal link." }
  }

  const rawToken = randomBytes(32).toString("hex")
  const tokenHash = hashToken(rawToken)

  const { error: insertError } = await supabase
    .from("client_portal_tokens")
    .insert({
      organization_id: orgId,
      client_id: project.client_id,
      project_id: projectId,
      token_hash: tokenHash,
      created_by: user.id,
    })

  if (insertError) return { error: insertError.message }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  return { error: null, token: rawToken }
}

export const revokeProjectPortalLink = async (formData: FormData) => {
  const orgId = String(formData.get("organization_id") || "")
  const projectId = String(formData.get("project_id") || "")
  const tokenId = String(formData.get("token_id") || "")

  const { supabase, user, error } = await assertOwner(orgId)
  if (error || !user) return { error: error || "Not signed in." }

  const { error: updateError } = await supabase
    .from("client_portal_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", tokenId)
    .eq("project_id", projectId)
    .eq("organization_id", orgId)

  if (updateError) return { error: updateError.message }

  revalidatePath(`/app/org/${orgId}/projects/${projectId}`)
  return { error: null }
}

export const decidePortalChangeRequest = async (formData: FormData) => {
  const token = String(formData.get("token") || "").trim()
  const email = normalizeEmail(String(formData.get("email") || ""))
  const requestId = String(formData.get("change_request_id") || "")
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

  const actorEmail = normalizeEmail(user.email)
  if (email && email !== actorEmail) {
    return { error: "Signed-in email must match the invited email." }
  }

  if (token) {
    const { data, error } = await supabase.rpc("portal_decide_change_request", {
      p_token: token,
      p_email: actorEmail,
      p_request_id: requestId,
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
    "portal_decide_change_request_for_email",
    {
      p_email: actorEmail,
      p_project_id: projectId,
      p_request_id: requestId,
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
