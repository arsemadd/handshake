-- Fix: permission denied for table organization_members
-- Run in Supabase → SQL Editor → Run

grant usage on schema public to authenticated;

grant select, insert on table public.organizations to authenticated;
grant select, insert on table public.organization_members to authenticated;

-- Keep create function usable
grant execute on function public.create_organization(text) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
