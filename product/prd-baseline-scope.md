# PRD — Baseline scope (Week 1)

**Status:** Locked Day 4 · 2026-12-04  
**Owner:** Founding PM  
**Build:** Baseline scope on a project  

---

## 1. Summary

Agency owners need one place to record what was agreed with a client: deliverables, price, and timeline. This PRD covers **creating and viewing** that baseline only — not changes, approvals, or client login.

## 2. Job

When an agency owner starts a project with a client, they want to record and preserve the agreed deliverables, price, and timeline in one place, so they can show what the agency committed to and what the client agreed to.

## 3. Happy path

1. Owner signs in.  
2. Owner selects or creates a client.  
3. Owner creates a project (client may be attached then or before scope save).  
4. Owner opens the project and enters baseline scope: short description + deliverable lines.  
5. Owner saves. Price and dates come from the project. Owner can reopen and read the agreement.

## 4. Must ship (this week)

| # | Requirement | Done when |
|---|---|---|
| 1 | Create baseline scope | Description + ≥1 deliverable line (title; optional note) saved on a project |
| 2 | Persist and reload | After leave / re-login, same scope loads on that project |
| 3 | Readable view | Clean screen showing client, project, price, dates, description, deliverable list |

## 5. Rules locked Day 4

- **Client required to save baseline.** Project may exist without a client; scope save fails until a client is linked.  
- **Deliverables = structured list.** Each line: title + optional note. No money per line.  
- **Price and dates live on the project.** Scope does not copy them.  
- **Owner edits.** Only workspace **owner** can create/update baseline. View: any org member (today: only the owner).  
- **Member invites:** later. Do not promise in this release.

## 6. Won’t ship yet

- Change requests, amendments, approvals  
- Client portal, client sign-in, e-sign  
- AI drafting / document parse  
- Invoices, payments, tax  
- Chat / WhatsApp / notifications  
- Tasks, time tracking, delivery board  
- PDF export  
- File attachments on deliverables (deferred; Day 4 cut D-012)  
- Version history (Day 5)

## 7. Out of product (always for beta)

See `sprint/SCOPE.md` — real money movement, legal e-invoice, unsupervised AI on money.

## 8. Success (practice metric)

Simulated walkthrough: create client → project with client → save baseline with 2+ lines → sign out → sign in → still readable. Label evidence **simulated** until real users exist.
