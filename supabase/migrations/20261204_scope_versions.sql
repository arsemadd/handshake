-- Day 5: scope version snapshots (explicit "Save as new version")
-- Run after 20261204_baseline_scope.sql

create table if not exists public.scope_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  scope_document_id uuid not null references public.scope_documents (id) on delete cascade,
  version_number int not null,
  summary text not null default '',
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (project_id, version_number)
);

create table if not exists public.scope_version_deliverables (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  scope_version_id uuid not null references public.scope_versions (id) on delete cascade,
  title text not null,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists scope_versions_project_id_idx
  on public.scope_versions (project_id);
create index if not exists scope_version_deliverables_version_id_idx
  on public.scope_version_deliverables (scope_version_id);

alter table public.scope_versions enable row level security;
alter table public.scope_version_deliverables enable row level security;

drop policy if exists "members select scope versions" on public.scope_versions;
create policy "members select scope versions"
  on public.scope_versions for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope versions" on public.scope_versions;
create policy "owners insert scope versions"
  on public.scope_versions for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "members select scope version deliverables" on public.scope_version_deliverables;
create policy "members select scope version deliverables"
  on public.scope_version_deliverables for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope version deliverables" on public.scope_version_deliverables;
create policy "owners insert scope version deliverables"
  on public.scope_version_deliverables for insert
  with check (public.is_org_owner(organization_id));

grant select, insert on table public.scope_versions to authenticated;
grant select, insert on table public.scope_version_deliverables to authenticated;
