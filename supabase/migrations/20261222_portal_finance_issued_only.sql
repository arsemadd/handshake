-- Day 17: portal money totals count issued invoices only (draft/void excluded)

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
    and status = 'issued';

  select coalesce(sum(p.amount), 0)
  into v_paid
  from public.project_payments p
  join public.project_invoices i on i.id = p.invoice_id
  where p.project_id = p_project
    and p.organization_id = p_org
    and i.status = 'issued';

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
