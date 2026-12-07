-- Day 8: change requests (create + submit only)
-- Run after: 20261204_scope_versions.sql

create table if not exists public.scope_change_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  summary text not null default '',
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'rejected', 'revisions_requested')),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.scope_change_request_lines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  scope_change_request_id uuid not null references public.scope_change_requests (id) on delete cascade,
  title text not null,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists scope_change_requests_project_id_idx
  on public.scope_change_requests (project_id);
create index if not exists scope_change_request_lines_request_id_idx
  on public.scope_change_request_lines (scope_change_request_id);

alter table public.scope_change_requests enable row level security;
alter table public.scope_change_request_lines enable row level security;

drop policy if exists "members select scope change requests" on public.scope_change_requests;
create policy "members select scope change requests"
  on public.scope_change_requests for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope change requests" on public.scope_change_requests;
create policy "owners insert scope change requests"
  on public.scope_change_requests for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners update scope change requests" on public.scope_change_requests;
create policy "owners update scope change requests"
  on public.scope_change_requests for update
  using (public.is_org_owner(organization_id));

drop policy if exists "members select scope change request lines" on public.scope_change_request_lines;
create policy "members select scope change request lines"
  on public.scope_change_request_lines for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope change request lines" on public.scope_change_request_lines;
create policy "owners insert scope change request lines"
  on public.scope_change_request_lines for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners update scope change request lines" on public.scope_change_request_lines;
create policy "owners update scope change request lines"
  on public.scope_change_request_lines for update
  using (public.is_org_owner(organization_id));

grant select, insert, update on table public.scope_change_requests to authenticated;
grant select, insert, update on table public.scope_change_request_lines to authenticated;

