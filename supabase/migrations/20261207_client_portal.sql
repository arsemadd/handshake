-- Day 10: client invites + secret project links + portal RPCs
-- Run after: 20261207_change_request_decisions.sql

create extension if not exists pgcrypto with schema extensions;

alter table public.scope_change_requests
  add column if not exists decided_by_email text;

create table if not exists public.client_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  email text not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  constraint client_invites_email_lower check (email = lower(email)),
  constraint client_invites_unique unique (client_id, email)
);

create table if not exists public.client_portal_tokens (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  token_hash text not null unique,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  expires_at timestamptz
);

create index if not exists client_invites_client_id_idx
  on public.client_invites (client_id);
create index if not exists client_portal_tokens_project_id_idx
  on public.client_portal_tokens (project_id);

alter table public.client_invites enable row level security;
alter table public.client_portal_tokens enable row level security;

drop policy if exists "members select client invites" on public.client_invites;
create policy "members select client invites"
  on public.client_invites for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert client invites" on public.client_invites;
create policy "owners insert client invites"
  on public.client_invites for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners delete client invites" on public.client_invites;
create policy "owners delete client invites"
  on public.client_invites for delete
  using (public.is_org_owner(organization_id));

drop policy if exists "members select portal tokens" on public.client_portal_tokens;
create policy "members select portal tokens"
  on public.client_portal_tokens for select
  using (public.is_org_member(organization_id));

drop policy if exists "owners insert portal tokens" on public.client_portal_tokens;
create policy "owners insert portal tokens"
  on public.client_portal_tokens for insert
  with check (public.is_org_owner(organization_id));

drop policy if exists "owners update portal tokens" on public.client_portal_tokens;
create policy "owners update portal tokens"
  on public.client_portal_tokens for update
  using (public.is_org_owner(organization_id));

grant select, insert, delete on table public.client_invites to authenticated;
grant select, insert, update on table public.client_portal_tokens to authenticated;

create or replace function public.portal_hash_token(p_token text)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  -- Match Node crypto.createHash('sha256').update(token).digest('hex')
  select encode(digest(convert_to(p_token, 'UTF8'), 'sha256'::text), 'hex');
$$;

create or replace function public.portal_get_project_by_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text := public.portal_hash_token(p_token);
  v_access public.client_portal_tokens%rowtype;
  v_project public.projects%rowtype;
  v_client public.clients%rowtype;
  v_scope public.scope_documents%rowtype;
  v_lines jsonb;
  v_requests jsonb;
begin
  if p_token is null or length(trim(p_token)) < 20 then
    return jsonb_build_object('error', 'Invalid link.');
  end if;

  select * into v_access
  from public.client_portal_tokens
  where token_hash = v_hash
    and revoked_at is null
    and (expires_at is null or expires_at > now())
  limit 1;

  if not found then
    return jsonb_build_object('error', 'This link is invalid or expired.');
  end if;

  select * into v_project
  from public.projects
  where id = v_access.project_id
    and organization_id = v_access.organization_id;

  if not found then
    return jsonb_build_object('error', 'Project not found.');
  end if;

  select * into v_client
  from public.clients
  where id = v_access.client_id
    and organization_id = v_access.organization_id;

  select * into v_scope
  from public.scope_documents
  where project_id = v_project.id
    and organization_id = v_access.organization_id
  limit 1;

  if v_scope.id is not null then
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', d.id,
        'title', d.title,
        'notes', d.notes,
        'sort_order', d.sort_order
      ) order by d.sort_order
    ), '[]'::jsonb)
    into v_lines
    from public.scope_deliverables d
    where d.scope_document_id = v_scope.id;
  else
    v_lines := '[]'::jsonb;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'summary', r.summary,
      'status', r.status,
      'proposed_price', r.proposed_price,
      'decision_reason', r.decision_reason,
      'created_at', r.created_at,
      'decided_at', r.decided_at,
      'lines', coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'id', l.id,
            'title', l.title,
            'notes', l.notes,
            'sort_order', l.sort_order
          ) order by l.sort_order
        )
        from public.scope_change_request_lines l
        where l.scope_change_request_id = r.id
      ), '[]'::jsonb)
    ) order by r.created_at desc
  ), '[]'::jsonb)
  into v_requests
  from public.scope_change_requests r
  where r.project_id = v_project.id
    and r.organization_id = v_access.organization_id;

  return jsonb_build_object(
    'error', null,
    'access', jsonb_build_object(
      'organization_id', v_access.organization_id,
      'client_id', v_access.client_id,
      'project_id', v_access.project_id,
      'token_id', v_access.id
    ),
    'client', jsonb_build_object(
      'id', v_client.id,
      'name', v_client.name
    ),
    'project', jsonb_build_object(
      'id', v_project.id,
      'name', v_project.name,
      'status', v_project.status,
      'currency', v_project.currency,
      'commercial_value', v_project.commercial_value,
      'start_date', v_project.start_date,
      'end_date', v_project.end_date
    ),
    'scope', case
      when v_scope.id is null then null
      else jsonb_build_object(
        'summary', v_scope.summary,
        'deliverables', v_lines
      )
    end,
    'change_requests', v_requests
  );
end;
$$;

create or replace function public.portal_list_projects_for_email(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_rows jsonb;
begin
  if v_email is null or position('@' in v_email) = 0 then
    return jsonb_build_object('error', 'Valid email required.', 'projects', '[]'::jsonb);
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'organization_id', p.organization_id,
      'project_id', p.id,
      'project_name', p.name,
      'status', p.status,
      'currency', p.currency,
      'commercial_value', p.commercial_value,
      'client_id', c.id,
      'client_name', c.name,
      'has_active_link', exists (
        select 1
        from public.client_portal_tokens t
        where t.project_id = p.id
          and t.revoked_at is null
          and (t.expires_at is null or t.expires_at > now())
      )
    ) order by p.name
  ), '[]'::jsonb)
  into v_rows
  from public.client_invites i
  join public.clients c
    on c.id = i.client_id
   and c.organization_id = i.organization_id
  join public.projects p
    on p.client_id = c.id
   and p.organization_id = i.organization_id
  where i.email = v_email;

  return jsonb_build_object('error', null, 'projects', v_rows);
end;
$$;

create or replace function public.portal_get_project_for_email(p_email text, p_project_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_project public.projects%rowtype;
  v_client public.clients%rowtype;
  v_scope public.scope_documents%rowtype;
  v_lines jsonb;
  v_requests jsonb;
  v_invited boolean;
begin
  select * into v_project
  from public.projects
  where id = p_project_id;

  if not found then
    return jsonb_build_object('error', 'Project not found.');
  end if;

  select * into v_client
  from public.clients
  where id = v_project.client_id
    and organization_id = v_project.organization_id;

  if not found then
    return jsonb_build_object('error', 'This project has no client.');
  end if;

  select exists (
    select 1
    from public.client_invites i
    where i.client_id = v_client.id
      and i.organization_id = v_project.organization_id
      and i.email = v_email
  ) into v_invited;

  if not v_invited then
    return jsonb_build_object('error', 'This email is not invited for this client.');
  end if;

  select * into v_scope
  from public.scope_documents
  where project_id = v_project.id
    and organization_id = v_project.organization_id
  limit 1;

  if v_scope.id is not null then
    select coalesce(jsonb_agg(
      jsonb_build_object(
        'id', d.id,
        'title', d.title,
        'notes', d.notes,
        'sort_order', d.sort_order
      ) order by d.sort_order
    ), '[]'::jsonb)
    into v_lines
    from public.scope_deliverables d
    where d.scope_document_id = v_scope.id;
  else
    v_lines := '[]'::jsonb;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'summary', r.summary,
      'status', r.status,
      'proposed_price', r.proposed_price,
      'decision_reason', r.decision_reason,
      'created_at', r.created_at,
      'decided_at', r.decided_at,
      'lines', coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'id', l.id,
            'title', l.title,
            'notes', l.notes,
            'sort_order', l.sort_order
          ) order by l.sort_order
        )
        from public.scope_change_request_lines l
        where l.scope_change_request_id = r.id
      ), '[]'::jsonb)
    ) order by r.created_at desc
  ), '[]'::jsonb)
  into v_requests
  from public.scope_change_requests r
  where r.project_id = v_project.id
    and r.organization_id = v_project.organization_id;

  return jsonb_build_object(
    'error', null,
    'access', jsonb_build_object(
      'organization_id', v_project.organization_id,
      'client_id', v_client.id,
      'project_id', v_project.id
    ),
    'client', jsonb_build_object(
      'id', v_client.id,
      'name', v_client.name
    ),
    'project', jsonb_build_object(
      'id', v_project.id,
      'name', v_project.name,
      'status', v_project.status,
      'currency', v_project.currency,
      'commercial_value', v_project.commercial_value,
      'start_date', v_project.start_date,
      'end_date', v_project.end_date
    ),
    'scope', case
      when v_scope.id is null then null
      else jsonb_build_object(
        'summary', v_scope.summary,
        'deliverables', v_lines
      )
    end,
    'change_requests', v_requests
  );
end;
$$;

create or replace function public.portal_decide_change_request(
  p_token text,
  p_email text,
  p_request_id uuid,
  p_decision text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_reason text := trim(coalesce(p_reason, ''));
  v_payload jsonb;
  v_org uuid;
  v_project uuid;
  v_client uuid;
  v_request public.scope_change_requests%rowtype;
  v_scope_id uuid;
  v_summary text;
  v_line record;
  v_sort int;
begin
  if p_decision not in ('approved', 'rejected', 'revisions_requested') then
    return jsonb_build_object('error', 'Invalid decision.');
  end if;

  if (p_decision = 'rejected' or p_decision = 'revisions_requested') and v_reason = '' then
    return jsonb_build_object('error', 'Write a reason for reject or ask to revise.');
  end if;

  if v_email is null or position('@' in v_email) = 0 then
    return jsonb_build_object('error', 'Invited email is required.');
  end if;

  if p_token is not null and length(trim(p_token)) >= 20 then
    v_payload := public.portal_get_project_by_token(p_token);
  else
    return jsonb_build_object('error', 'Secret link token is required for this decision path.');
  end if;

  if v_payload ? 'error' and v_payload->>'error' is not null then
    return jsonb_build_object('error', v_payload->>'error');
  end if;

  v_org := (v_payload->'access'->>'organization_id')::uuid;
  v_project := (v_payload->'access'->>'project_id')::uuid;
  v_client := (v_payload->'access'->>'client_id')::uuid;

  if not exists (
    select 1 from public.client_invites i
    where i.organization_id = v_org
      and i.client_id = v_client
      and i.email = v_email
  ) then
    return jsonb_build_object('error', 'This email is not invited to decide for this client.');
  end if;

  select * into v_request
  from public.scope_change_requests
  where id = p_request_id
    and project_id = v_project
    and organization_id = v_org;

  if not found then
    return jsonb_build_object('error', 'Change request not found.');
  end if;

  if v_request.status not in ('submitted', 'revisions_requested') then
    return jsonb_build_object('error', 'This request is already decided.');
  end if;

  if p_decision = 'approved' then
    if not exists (
      select 1 from public.scope_change_request_lines
      where scope_change_request_id = v_request.id
    ) then
      return jsonb_build_object('error', 'Approved request needs at least one line.');
    end if;

    select id, summary into v_scope_id, v_summary
    from public.scope_documents
    where project_id = v_project
      and organization_id = v_org
    limit 1;

    if v_scope_id is null then
      insert into public.scope_documents (
        organization_id, project_id, summary, created_by, updated_by
      ) values (
        v_org, v_project, v_request.summary, null, null
      )
      returning id, summary into v_scope_id, v_summary;
    else
      update public.scope_documents
      set summary = case
            when coalesce(v_summary, '') = '' then v_request.summary
            else v_summary || E'\n\nApproved change: ' || v_request.summary
          end,
          updated_at = now()
      where id = v_scope_id;
    end if;

    select coalesce(max(sort_order), -1) + 1 into v_sort
    from public.scope_deliverables
    where scope_document_id = v_scope_id;

    for v_line in
      select title, notes
      from public.scope_change_request_lines
      where scope_change_request_id = v_request.id
      order by sort_order
    loop
      insert into public.scope_deliverables (
        organization_id, scope_document_id, title, notes, sort_order
      ) values (
        v_org, v_scope_id, v_line.title, v_line.notes, v_sort
      );
      v_sort := v_sort + 1;
    end loop;

    if v_request.proposed_price is not null then
      update public.projects
      set commercial_value = v_request.proposed_price
      where id = v_project
        and organization_id = v_org;
    end if;
  end if;

  update public.scope_change_requests
  set status = p_decision,
      decision_reason = nullif(v_reason, ''),
      decided_by = null,
      decided_by_email = v_email,
      decided_at = now(),
      updated_at = now()
  where id = v_request.id;

  return jsonb_build_object('error', null);
end;
$$;

create or replace function public.portal_decide_change_request_for_email(
  p_email text,
  p_project_id uuid,
  p_request_id uuid,
  p_decision text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_reason text := trim(coalesce(p_reason, ''));
  v_project public.projects%rowtype;
  v_request public.scope_change_requests%rowtype;
  v_scope_id uuid;
  v_summary text;
  v_line record;
  v_sort int;
begin
  if p_decision not in ('approved', 'rejected', 'revisions_requested') then
    return jsonb_build_object('error', 'Invalid decision.');
  end if;

  if (p_decision = 'rejected' or p_decision = 'revisions_requested') and v_reason = '' then
    return jsonb_build_object('error', 'Write a reason for reject or ask to revise.');
  end if;

  select * into v_project from public.projects where id = p_project_id;
  if not found then
    return jsonb_build_object('error', 'Project not found.');
  end if;

  if v_project.client_id is null then
    return jsonb_build_object('error', 'Project has no client.');
  end if;

  if not exists (
    select 1 from public.client_invites i
    where i.client_id = v_project.client_id
      and i.organization_id = v_project.organization_id
      and i.email = v_email
  ) then
    return jsonb_build_object('error', 'This email is not invited to decide for this client.');
  end if;

  select * into v_request
  from public.scope_change_requests
  where id = p_request_id
    and project_id = v_project.id
    and organization_id = v_project.organization_id;

  if not found then
    return jsonb_build_object('error', 'Change request not found.');
  end if;

  if v_request.status not in ('submitted', 'revisions_requested') then
    return jsonb_build_object('error', 'This request is already decided.');
  end if;

  if p_decision = 'approved' then
    if not exists (
      select 1 from public.scope_change_request_lines
      where scope_change_request_id = v_request.id
    ) then
      return jsonb_build_object('error', 'Approved request needs at least one line.');
    end if;

    select id, summary into v_scope_id, v_summary
    from public.scope_documents
    where project_id = v_project.id
      and organization_id = v_project.organization_id
    limit 1;

    if v_scope_id is null then
      insert into public.scope_documents (
        organization_id, project_id, summary, created_by, updated_by
      ) values (
        v_project.organization_id, v_project.id, v_request.summary, null, null
      )
      returning id, summary into v_scope_id, v_summary;
    else
      update public.scope_documents
      set summary = case
            when coalesce(v_summary, '') = '' then v_request.summary
            else v_summary || E'\n\nApproved change: ' || v_request.summary
          end,
          updated_at = now()
      where id = v_scope_id;
    end if;

    select coalesce(max(sort_order), -1) + 1 into v_sort
    from public.scope_deliverables
    where scope_document_id = v_scope_id;

    for v_line in
      select title, notes
      from public.scope_change_request_lines
      where scope_change_request_id = v_request.id
      order by sort_order
    loop
      insert into public.scope_deliverables (
        organization_id, scope_document_id, title, notes, sort_order
      ) values (
        v_project.organization_id, v_scope_id, v_line.title, v_line.notes, v_sort
      );
      v_sort := v_sort + 1;
    end loop;

    if v_request.proposed_price is not null then
      update public.projects
      set commercial_value = v_request.proposed_price
      where id = v_project.id;
    end if;
  end if;

  update public.scope_change_requests
  set status = p_decision,
      decision_reason = nullif(v_reason, ''),
      decided_by = null,
      decided_by_email = v_email,
      decided_at = now(),
      updated_at = now()
  where id = v_request.id;

  return jsonb_build_object('error', null);
end;
$$;

revoke all on function public.portal_hash_token(text) from public;
revoke all on function public.portal_get_project_by_token(text) from public;
revoke all on function public.portal_list_projects_for_email(text) from public;
revoke all on function public.portal_get_project_for_email(text, uuid) from public;
revoke all on function public.portal_decide_change_request(text, text, uuid, text, text) from public;
revoke all on function public.portal_decide_change_request_for_email(text, uuid, uuid, text, text) from public;

grant execute on function public.portal_hash_token(text) to anon, authenticated;
grant execute on function public.portal_get_project_by_token(text) to anon, authenticated;
grant execute on function public.portal_list_projects_for_email(text) to authenticated;
grant execute on function public.portal_get_project_for_email(text, uuid) to authenticated;
grant execute on function public.portal_decide_change_request(text, text, uuid, text, text) to anon, authenticated;
grant execute on function public.portal_decide_change_request_for_email(text, uuid, uuid, text, text) to authenticated;
