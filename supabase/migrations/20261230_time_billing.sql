-- Time tracking, billing profiles, and printable monthly invoices.
-- Run in Supabase → SQL Editor after 20261217_invoices_payments.sql

alter table public.projects
  add column if not exists hourly_rate numeric(12, 2),
  add column if not exists service_title text;

alter table public.clients
  add column if not exists legal_name text,
  add column if not exists company_id text,
  add column if not exists vat_id text,
  add column if not exists billing_address text;

alter table public.project_invoices
  add column if not exists document jsonb,
  add column if not exists period_start date,
  add column if not exists period_end date;

create table if not exists public.organization_billing_profiles (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  legal_name text,
  tax_id text,
  address_line text,
  city_country text,
  email text,
  payment_heading text not null default 'Wise Account:',
  account_holder text,
  bic text,
  iban text,
  bank_address text,
  next_invoice_number integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.time_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  worked_on date not null,
  hours numeric(8, 2) not null check (hours > 0),
  description text,
  rate numeric(12, 2) not null check (rate >= 0),
  amount numeric(14, 2) not null check (amount >= 0),
  entry_kind text not null default 'day' check (entry_kind in ('day', 'total')),
  invoice_id uuid references public.project_invoices (id) on delete set null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists time_entries_project_id_idx on public.time_entries (project_id);
create index if not exists time_entries_org_worked_on_idx on public.time_entries (organization_id, worked_on);
create index if not exists time_entries_invoice_id_idx on public.time_entries (invoice_id);

alter table public.organization_billing_profiles enable row level security;
alter table public.time_entries enable row level security;

drop policy if exists "members select billing profiles" on public.organization_billing_profiles;
create policy "members select billing profiles"
  on public.organization_billing_profiles for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert billing profiles" on public.organization_billing_profiles;
create policy "members insert billing profiles"
  on public.organization_billing_profiles for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update billing profiles" on public.organization_billing_profiles;
create policy "members update billing profiles"
  on public.organization_billing_profiles for update
  using (public.is_org_member(organization_id));

drop policy if exists "members select time entries" on public.time_entries;
create policy "members select time entries"
  on public.time_entries for select
  using (public.is_org_member(organization_id));

drop policy if exists "members insert time entries" on public.time_entries;
create policy "members insert time entries"
  on public.time_entries for insert
  with check (public.is_org_member(organization_id));

drop policy if exists "members update time entries" on public.time_entries;
create policy "members update time entries"
  on public.time_entries for update
  using (public.is_org_member(organization_id));

drop policy if exists "members delete time entries" on public.time_entries;
create policy "members delete time entries"
  on public.time_entries for delete
  using (public.is_org_member(organization_id));

grant select, insert, update on table public.organization_billing_profiles to authenticated;
grant select, insert, update, delete on table public.time_entries to authenticated;
