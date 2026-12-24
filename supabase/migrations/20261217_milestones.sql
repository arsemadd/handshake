-- Day 12: project milestones + client accept/reject
-- Run after: 20261207_client_portal_hash_fix.sql (or client_portal.sql)

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  notes text,
  due_date date,
  scope_deliverable_id uuid references public.scope_deliverables (id) on delete set null,
  status text not null default 'todo'
    check (status in ('todo', 'in_review', 'accepted', 'rejected')),
  decision_reason text,
  decided_by_email text,
  decided_at timestamptz,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_milestones_project_id_idx
  on public.project_milestones (project_id);

alter table public.project_milestones enable row level security;

drop policy if exists "members select project milestones" on public.project_milestones;
create policy "members select project milestones"
  on public.project_milestones for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert project milestones" on public.project_milestones;
create policy "members insert project milestones"
  on public.project_milestones for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update project milestones" on public.project_milestones;
create policy "members update project milestones"
  on public.project_milestones for update
  using (public.is_org_member(organization_id));

drop policy if exists "members delete project milestones" on public.project_milestones;
create policy "members delete project milestones"
  on public.project_milestones for delete
  using (public.is_org_member(organization_id));

grant select, insert, update, delete on table public.project_milestones to authenticated;

create or replace function public.portal_milestones_json(p_org uuid, p_project uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', m.id,
      'title', m.title,
      'notes', m.notes,
      'due_date', m.due_date,
      'scope_deliverable_id', m.scope_deliverable_id,
      'deliverable_title', d.title,
      'status', m.status,
      'decision_reason', m.decision_reason,
      'decided_by_email', m.decided_by_email,
      'decided_at', m.decided_at,
      'created_at', m.created_at
    ) order by m.due_date nulls last, m.created_at
  ), '[]'::jsonb)
  from public.project_milestones m
  left join public.scope_deliverables d on d.id = m.scope_deliverable_id
  where m.organization_id = p_org
    and m.project_id = p_project;
$$;

create or replace function public.portal_get_project_by_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text := public.portal_hash_token(p_token);
  v_access public.client_portal_tokens%rowtype;
  v_project public.projects%rowtype;
  v_client public.clients%rowtype;
  v_scope public.scope_documents%rowtype;
  v_lines jsonb;
  v_requests jsonb;
  v_milestones jsonb;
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

  v_milestones := public.portal_milestones_json(v_access.organization_id, v_project.id);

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
    'change_requests', v_requests,
    'milestones', v_milestones
  );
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
  v_milestones jsonb;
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

  v_milestones := public.portal_milestones_json(v_project.organization_id, v_project.id);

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
    'change_requests', v_requests,
    'milestones', v_milestones
  );
end;
$$;

create or replace function public.portal_decide_milestone(
  p_token text,
  p_email text,
  p_milestone_id uuid,
  p_decision text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(p_email));
  v_reason text := trim(coalesce(p_reason, ''));
  v_payload jsonb;
  v_org uuid;
  v_project uuid;
  v_client uuid;
  v_milestone public.project_milestones%rowtype;
begin
  if p_decision not in ('accepted', 'rejected') then
    return jsonb_build_object('error', 'Invalid decision.');
  end if;

  if p_decision = 'rejected' and v_reason = '' then
    return jsonb_build_object('error', 'Write a reason for rejection.');
  end if;

  if v_email is null or position('@' in v_email) = 0 then
    return jsonb_build_object('error', 'Invited email is required.');
  end if;

  if p_token is null or length(trim(p_token)) < 20 then
    return jsonb_build_object('error', 'Secret link token is required.');
  end if;

  v_payload := public.portal_get_project_by_token(p_token);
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

  select * into v_milestone
  from public.project_milestones
  where id = p_milestone_id
    and project_id = v_project
    and organization_id = v_org;

  if not found then
    return jsonb_build_object('error', 'Milestone not found.');
  end if;

  if v_milestone.status <> 'in_review' then
    return jsonb_build_object('error', 'Only milestones in review can be decided.');
  end if;

  update public.project_milestones
  set status = p_decision,
      decision_reason = nullif(v_reason, ''),
      decided_by_email = v_email,
      decided_at = now(),
      updated_at = now()
  where id = v_milestone.id;

  return jsonb_build_object('error', null);
end;
$$;

create or replace function public.portal_decide_milestone_for_email(
  p_email text,
  p_project_id uuid,
  p_milestone_id uuid,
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
  v_milestone public.project_milestones%rowtype;
begin
  if p_decision not in ('accepted', 'rejected') then
    return jsonb_build_object('error', 'Invalid decision.');
  end if;

  if p_decision = 'rejected' and v_reason = '' then
    return jsonb_build_object('error', 'Write a reason for rejection.');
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

  select * into v_milestone
  from public.project_milestones
  where id = p_milestone_id
    and project_id = v_project.id
    and organization_id = v_project.organization_id;

  if not found then
    return jsonb_build_object('error', 'Milestone not found.');
  end if;

  if v_milestone.status <> 'in_review' then
    return jsonb_build_object('error', 'Only milestones in review can be decided.');
  end if;

  update public.project_milestones
  set status = p_decision,
      decision_reason = nullif(v_reason, ''),
      decided_by_email = v_email,
      decided_at = now(),
      updated_at = now()
  where id = v_milestone.id;

  return jsonb_build_object('error', null);
end;
$$;

revoke all on function public.portal_milestones_json(uuid, uuid) from public;
revoke all on function public.portal_decide_milestone(text, text, uuid, text, text) from public;
revoke all on function public.portal_decide_milestone_for_email(text, uuid, uuid, text, text) from public;

grant execute on function public.portal_milestones_json(uuid, uuid) to anon, authenticated;
grant execute on function public.portal_get_project_by_token(text) to anon, authenticated;
grant execute on function public.portal_get_project_for_email(text, uuid) to authenticated;
grant execute on function public.portal_decide_milestone(text, text, uuid, text, text) to anon, authenticated;
grant execute on function public.portal_decide_milestone_for_email(text, uuid, uuid, text, text) to authenticated;
