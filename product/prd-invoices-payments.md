# PRD — Invoices + payments (Day 13)

**Status:** Locked 2026-12-17 (`D-020`)  
**Owner:** Founding PM  

## Buyer words

- **Invoiced** = billed amount recorded  
- **Paid** = received amount recorded (outside ScopeFlow bank)  
- **Outstanding** = invoiced − paid  
- **Overdue** = unpaid remainder past due date  

## Beta cut (not full ERP)

Ship: auto invoice numbers, autofill client/currency/suggested remainder, project tables, workspace invoice grid + filters, portal money summary.  
Do **not** ship: tax e-invoice, PDF generator, bank/card capture, GL/accounting.

## Rules

- Payments link to one invoice; overpay warns.  
- Owner or member can create records.  
- Client portal sees invoiced / paid / outstanding only.
