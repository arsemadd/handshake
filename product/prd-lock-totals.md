# PRD — Lock totals (Day 11)

**Status:** Locked 2026-12-17 (D-018)  
**Owner:** Founding PM  

## Buyer answer (no bank payments)

ScopeFlow will make sure only client-approved changes increase the project's agreed price, so you know exactly how much to invoice, while payments continue through your existing bank account.

## Rules

- Project `commercial_value` updates **only** when a change request is **approved** and includes a `proposed_price`.
- Submitting or editing an open change request must **not** change the project total.
- Owner cannot manually edit agreed price on the project details form.
- Initial price may still be set when creating a project (starting baseline).
- Real bank/card payments stay out of beta (Day 13 = payment **records** only).
