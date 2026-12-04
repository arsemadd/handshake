-- Day 4: baseline scope + deliverable lines
-- Run in Supabase → SQL Editor after clients/projects migrations

create or replace function public.is_org_owner(org_id uuid)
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
      and role = 'owner'
  );
$$;

revoke all on function public.is_org_owner(uuid) from public;
grant execute on function public.is_org_owner(uuid) to authenticated;

create table if not exists public.scope_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  summary text not null default '',
  created_by uuid references auth.users (id),
  updated_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id)
);

create table if not exists public.scope_deliverables (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  scope_document_id uuid not null references public.scope_documents (id) on delete cascade,
  title text not null,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists scope_documents_organization_id_idx
  on public.scope_documents (organization_id);
create index if not exists scope_deliverables_scope_document_id_idx
  on public.scope_deliverables (scope_document_id);

alter table public.scope_documents enable row level security;
alter table public.scope_deliverables enable row level security;

drop policy if exists "members select scope documents" on public.scope_documents;
create policy "members select scope documents"
  on public.scope_documents for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope documents" on public.scope_documents;
create policy "owners insert scope documents"
  on public.scope_documents for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners update scope documents" on public.scope_documents;
create policy "owners update scope documents"
  on public.scope_documents for update
  using (public.is_org_owner(organization_id));

drop policy if exists "owners delete scope documents" on public.scope_documents;
create policy "owners delete scope documents"
  on public.scope_documents for delete
  using (public.is_org_owner(organization_id));

drop policy if exists "members select scope deliverables" on public.scope_deliverables;
create policy "members select scope deliverables"
  on public.scope_deliverables for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert scope deliverables" on public.scope_deliverables;
create policy "owners insert scope deliverables"
  on public.scope_deliverables for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners update scope deliverables" on public.scope_deliverables;
create policy "owners update scope deliverables"
  on public.scope_deliverables for update
  using (public.is_org_owner(organization_id));

drop policy if exists "owners delete scope deliverables" on public.scope_deliverables;
create policy "owners delete scope deliverables"
  on public.scope_deliverables for delete
  using (public.is_org_owner(organization_id));

grant select, insert, update, delete on table public.scope_documents to authenticated;
grant select, insert, update, delete on table public.scope_deliverables to authenticated;
