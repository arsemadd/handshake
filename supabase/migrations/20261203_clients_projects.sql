-- Day 3: clients + projects
-- Run in Supabase → SQL Editor after previous migrations

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  email text,
  phone text,
  notes text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  name text not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'done')),
  currency text not null default 'ETB',
  commercial_value numeric(14, 2),
  start_date date,
  end_date date,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists clients_organization_id_idx on public.clients (organization_id);
create index if not exists projects_organization_id_idx on public.projects (organization_id);
create index if not exists projects_client_id_idx on public.projects (client_id);

alter table public.clients enable row level security;
alter table public.projects enable row level security;

drop policy if exists "members select clients" on public.clients;
create policy "members select clients"
  on public.clients for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert clients" on public.clients;
create policy "members insert clients"
  on public.clients for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update clients" on public.clients;
create policy "members update clients"
  on public.clients for update
  using (public.is_org_member(organization_id));

drop policy if exists "members select projects" on public.projects;
create policy "members select projects"
  on public.projects for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert projects" on public.projects;
create policy "members insert projects"
  on public.projects for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update projects" on public.projects;
create policy "members update projects"
  on public.projects for update
  using (public.is_org_member(organization_id));

grant select, insert, update on table public.clients to authenticated;
grant select, insert, update on table public.projects to authenticated;
