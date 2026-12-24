# PRD — Owner dashboard (Day 15)

**Status:** Locked 2026-12-17 (D-021)  
**Owner:** Founding PM  

## Goal

Monday-morning Overview shows where money is at risk and what needs a decision — not client/project vanity counts.

## North star

**Agreed vs invoiced gap** = current agreed project price (baseline + approved financial adjustments) − issued invoice amounts.

### Rules

- Unapproved change requests must never affect the gap (`commercial_value` only moves on approve — D-018).
- Draft and void invoices do not count as issued.
- Gap ≠ outstanding ≠ overdue. Gap is “still to bill vs agreed.” Outstanding/overdue are about issued invoices and payments.
- Not all uninvoiced revenue is lost; some waits on future milestones.

## Other KPIs (keep)

1. Outstanding balance — owed on issued invoices  
2. Overdue amount — past due remaining  
3. Open change requests — `submitted` + `revisions_requested`  
4. Milestones awaiting acceptance — `in_review`  
5. Recent commercial activity — approvals, invoices, milestone decisions, payments  

## Cut

- Active project count  
- Client count  

## Out of scope

AI, charts beyond the strip, multi-currency merged into one fake number (show primary currency; ETB preferred when present).
