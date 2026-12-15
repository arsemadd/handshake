"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

const safeNextPath = (value: FormDataEntryValue | null) => {
  const next = String(value || "").trim()
  if (next.startsWith("/") && !next.startsWith("//")) return next
  return "/app"
}

export const signUp = async (formData: FormData) => {
  const email = String(formData.get("email") || "").trim()
  const password = String(formData.get("password") || "")
  const next = safeNextPath(formData.get("next"))
  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect(next)
}

export const signIn = async (formData: FormData) => {
  const email = String(formData.get("email") || "").trim()
  const password = String(formData.get("password") || "")
  const next = safeNextPath(formData.get("next"))
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect(next)
}

export const signOut = async () => {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export const createWorkspace = async (formData: FormData) => {
  const name = String(formData.get("name") || "").trim()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "You must be signed in." }
  }

  const { data, error } = await supabase.rpc("create_organization", {
    org_name: name,
  })

  if (error) {
    return { error: error.message }
  }

  redirect(`/app?org=${data}`)
}
