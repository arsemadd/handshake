-- Day 13: invoice + payment records (no real money / no tax e-invoice)
-- Run after: 20261217_milestones.sql

create table if not exists public.project_invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  invoice_number text not null,
  amount numeric(14, 2) not null check (amount >= 0),
  currency text not null default 'ETB',
  issue_date date not null default current_date,
  due_date date not null,
  notes text,
  status text not null default 'issued'
    check (status in ('draft', 'issued', 'void')),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_invoices_number_unique unique (organization_id, invoice_number)
);

create table if not exists public.project_payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  invoice_id uuid not null references public.project_invoices (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  paid_on date not null default current_date,
  method text not null default 'bank_transfer',
  notes text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists project_invoices_project_id_idx
  on public.project_invoices (project_id);
create index if not exists project_invoices_client_id_idx
  on public.project_invoices (client_id);
create index if not exists project_payments_invoice_id_idx
  on public.project_payments (invoice_id);
create index if not exists project_payments_project_id_idx
  on public.project_payments (project_id);

alter table public.project_invoices enable row level security;
alter table public.project_payments enable row level security;

drop policy if exists "members select project invoices" on public.project_invoices;
create policy "members select project invoices"
  on public.project_invoices for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert project invoices" on public.project_invoices;
create policy "members insert project invoices"
  on public.project_invoices for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update project invoices" on public.project_invoices;
create policy "members update project invoices"
  on public.project_invoices for update
  using (public.is_org_member(organization_id));

drop policy if exists "members select project payments" on public.project_payments;
create policy "members select project payments"
  on public.project_payments for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert project payments" on public.project_payments;
create policy "members insert project payments"
  on public.project_payments for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members delete project payments" on public.project_payments;
create policy "members delete project payments"
  on public.project_payments for delete
  using (public.is_org_member(organization_id));

grant select, insert, update on table public.project_invoices to authenticated;
grant select, insert, delete on table public.project_payments to authenticated;

create or replace function public.next_invoice_number(p_org uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year text := to_char(current_date, 'YYYY');
  v_prefix text := 'INV-' || v_year || '-';
  v_max int;
begin
  select coalesce(max(
    nullif(regexp_replace(invoice_number, '^INV-[0-9]{4}-', ''), '')::int
  ), 0)
  into v_max
  from public.project_invoices
  where organization_id = p_org
    and invoice_number ~ ('^INV-' || v_year || '-[0-9]+$');

  return v_prefix || lpad((v_max + 1)::text, 4, '0');
end;
$$;

create or replace function public.portal_finance_json(p_org uuid, p_project uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_agreed numeric;
  v_currency text;
  v_invoiced numeric;
  v_paid numeric;
  v_outstanding numeric;
  v_overdue numeric;
begin
  select commercial_value, currency
  into v_agreed, v_currency
  from public.projects
  where id = p_project
    and organization_id = p_org;

  select coalesce(sum(amount), 0)
  into v_invoiced
  from public.project_invoices
  where project_id = p_project
    and organization_id = p_org
    and status <> 'void';

  select coalesce(sum(p.amount), 0)
  into v_paid
  from public.project_payments p
  join public.project_invoices i on i.id = p.invoice_id
  where p.project_id = p_project
    and p.organization_id = p_org
    and i.status <> 'void';

  v_outstanding := greatest(v_invoiced - v_paid, 0);

  select coalesce(sum(greatest(i.amount - coalesce(paid.paid_amount, 0), 0)), 0)
  into v_overdue
  from public.project_invoices i
  left join (
    select invoice_id, sum(amount) as paid_amount
    from public.project_payments
    where organization_id = p_org
    group by invoice_id
  ) paid on paid.invoice_id = i.id
  where i.project_id = p_project
    and i.organization_id = p_org
    and i.status = 'issued'
    and i.due_date < current_date
    and coalesce(paid.paid_amount, 0) < i.amount;

  return jsonb_build_object(
    'currency', coalesce(v_currency, 'ETB'),
    'agreed_price', v_agreed,
    'invoiced', v_invoiced,
    'paid', v_paid,
    'outstanding', v_outstanding,
    'overdue', v_overdue
  );
end;
$$;

revoke all on function public.next_invoice_number(uuid) from public;
revoke all on function public.portal_finance_json(uuid, uuid) from public;
grant execute on function public.next_invoice_number(uuid) to authenticated;
grant execute on function public.portal_finance_json(uuid, uuid) to anon, authenticated;
