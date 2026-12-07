-- Day 9: approve / reject / revise + price impact
-- Run after: 20261205_change_requests.sql

alter table public.scope_change_requests
  add column if not exists proposed_price numeric(14, 2),
  add column if not exists decision_reason text,
  add column if not exists decided_by uuid references auth.users (id),
  add column if not exists decided_at timestamptz,
  add column if not exists updated_at timestamptz not null default now();

drop policy if exists "owners delete scope change request lines" on public.scope_change_request_lines;
create policy "owners delete scope change request lines"
  on public.scope_change_request_lines for delete
  using (public.is_org_owner(organization_id));

grant delete on table public.scope_change_request_lines to authenticated;
