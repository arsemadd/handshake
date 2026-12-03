-- Fix: infinite recursion in organization_members RLS
-- Run this in Supabase → SQL Editor → Run

create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = org_id
      and user_id = auth.uid()
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;

drop policy if exists "members read own organizations" on public.organizations;
create policy "members read own organizations"
  on public.organizations
  for select
  using (public.is_org_member(id));

drop policy if exists "members read memberships in own orgs" on public.organization_members;
create policy "members read own membership rows"
  on public.organization_members
  for select
  using (user_id = auth.uid());
