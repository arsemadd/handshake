-- ScopeFlow Day 2: workspaces (organisations) + membership
-- Run this in Supabase → SQL Editor → New query → Run

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index if not exists organization_members_user_id_idx
  on public.organization_members (user_id);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;

-- Members can read orgs they belong to
drop policy if exists "members read own organizations" on public.organizations;
create policy "members read own organizations"
  on public.organizations
  for select
  using (
    exists (
      select 1
      from public.organization_members m
      where m.organization_id = organizations.id
        and m.user_id = auth.uid()
    )
  );

-- Members can read membership rows for orgs they belong to
drop policy if exists "members read memberships in own orgs" on public.organization_members;
create policy "members read memberships in own orgs"
  on public.organization_members
  for select
  using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.organization_members me
      where me.organization_id = organization_members.organization_id
        and me.user_id = auth.uid()
    )
  );

-- Create workspace: owner only for the first membership (via secure function)
create or replace function public.create_organization(org_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;

  if length(trim(org_name)) < 2 then
    raise exception 'Workspace name is too short';
  end if;

  insert into public.organizations (name, created_by)
  values (trim(org_name), uid)
  returning id into new_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_id, uid, 'owner');

  return new_id;
end;
$$;

revoke all on function public.create_organization(text) from public;
grant execute on function public.create_organization(text) to authenticated;
