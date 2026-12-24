-- Day 19: project files + RAG chunks
-- Run in Supabase → SQL Editor after Day 13 finance tables
-- Search is project-scoped in app code. RLS still blocks other workspaces.

create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  source_kind text not null check (source_kind in ('paste', 'txt', 'pdf')),
  original_filename text,
  extracted_text text not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.project_file_chunks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  file_id uuid not null references public.project_files (id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding jsonb not null,
  created_at timestamptz not null default now(),
  unique (file_id, chunk_index)
);

create index if not exists project_files_project_id_idx
  on public.project_files (project_id);
create index if not exists project_file_chunks_project_id_idx
  on public.project_file_chunks (project_id);
create index if not exists project_file_chunks_file_id_idx
  on public.project_file_chunks (file_id);

alter table public.project_files enable row level security;
alter table public.project_file_chunks enable row level security;

drop policy if exists "members select project files" on public.project_files;
create policy "members select project files"
  on public.project_files for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert project files" on public.project_files;
create policy "members insert project files"
  on public.project_files for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members delete project files" on public.project_files;
create policy "members delete project files"
  on public.project_files for delete
  using (public.is_org_member(organization_id));

drop policy if exists "members select project file chunks" on public.project_file_chunks;
create policy "members select project file chunks"
  on public.project_file_chunks for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert project file chunks" on public.project_file_chunks;
create policy "members insert project file chunks"
  on public.project_file_chunks for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members delete project file chunks" on public.project_file_chunks;
create policy "members delete project file chunks"
  on public.project_file_chunks for delete
  using (public.is_org_member(organization_id));

grant select, insert, delete on table public.project_files to authenticated;
grant select, insert, delete on table public.project_file_chunks to authenticated;
