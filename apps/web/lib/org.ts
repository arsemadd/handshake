import { createClient } from "@/lib/supabase/server"

export const requireOrgAccess = async (orgId: string) => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { supabase, user: null, allowed: false as const, org: null }
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name)")
    .eq("organization_id", orgId)
    .eq("user_id", user.id)
    .maybeSingle()

  if (!membership) {
    return { supabase, user, allowed: false as const, org: null }
  }

  const orgValue = membership.organizations as
    | { id: string; name: string }
    | { id: string; name: string }[]
    | null
  const org = Array.isArray(orgValue) ? orgValue[0] : orgValue

  return {
    supabase,
    user,
    allowed: true as const,
    org,
    role: membership.role as string,
  }
}
