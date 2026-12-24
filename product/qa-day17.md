# Day 17 QA — permissions + balances

**Date:** 2026-12-22  
**Author:** Founding PM  
**Runner:** QA (simulated)

## Challenge before run

1. **B-02 expect is wrong for this product.** Proposed price is the *new agreed total*, not `50,000 + 9,999`. Approve with proposed `9,999` sets agreed to `9,999`. Corrected run rule: unapproved CR does not change price; approve sets `commercial_value` to `proposed_price`.
2. **P-03** must also expect agreed price to move only if proposed price is set.
3. **P-01** as written matches D-017: secret link + invited login. Before today, the secret link showed project + finance with no login. That was a fail. Fixed in code.

## Permissions

| ID | Setup | Steps | Expect |
|---|---|---|---|
| P-01 | Client portal invitation sent to client@example.com. | Open the portal link and attempt access using a different email. | Access denied. No project or financial information is exposed. |
| P-02 | An open change request exists. The test email has not been invited. | Attempt to approve the change request using the uninvited email. | Approval denied. Request status and commercial totals remain unchanged. |
| P-03 | An invited client has an open change request worth ETB 9,999. | Access the portal using the authorized email and approve the request. | Request becomes Approved. Decision, approver and timestamp are recorded. |
| P-04 | A client has access to Project A but not Project B. | Attempt to access Project B directly through its URL. | Access denied. Project B's information remains private. |
| P-05 | A client has authorized portal access. | Attempt to edit the agreed price, baseline scope or change request amount. | Editing denied. The client can approve or reject authorized requests but cannot modify commercial terms. |
| P-06 | User belongs to Workspace A. Workspace B contains separate projects and invoices. | Attempt to retrieve Workspace B's records through a direct URL or API request. | Access denied. No cross-workspace data is exposed. |

## Balances (ETB, independent)

| ID | Setup | Steps | Expect |
|---|---|---|---|
| B-01 | Agreed price: 50,000. | Create an open change request worth 9,999. | Agreed price remains 50,000. |
| B-02 | Agreed price: 50,000. Open change request: 9,999. | Approve the change request. | **Corrected:** agreed price becomes the proposed total, not 50,000+9,999. Original baseline lines stay in version history only if a version was saved. |
| B-03 | Agreed price: 50,000. Open change request: 9,999. | Reject the change request. | Agreed price remains 50,000. |
| B-04 | Agreed: 50,000. Issued invoices: 30,000. Payments: 20,000. | Open the financial overview. | Gap = 20,000. Outstanding = 10,000. Distinct. |
| B-05 | Issued 10,000. Due yesterday. No payments. | Open overview. | Outstanding = 10,000. Overdue = 10,000. |
| B-06 | Issued 10,000. Due tomorrow. No payments. | Open overview. | Outstanding = 10,000. Overdue = 0. |
| B-07 | Issued 10,000. Due yesterday. Fully paid. | Open overview. | Outstanding = 0. Overdue = 0. |
| B-08 | Issued 10,000. Due yesterday. Payment 4,000. | Open overview. | Outstanding = 6,000. Overdue = 6,000. |
| B-09 | Agreed 50,000. Unpaid issued 20,000 + 10,000. | Void the 10,000 invoice. | Invoiced 20,000. Outstanding 20,000. Gap 30,000. Void stays in history. |
| B-10 | Agreed 50,000. Draft 15,000. | Save draft without issuing. | Invoiced = 0. Outstanding = 0. Gap = 50,000. |
| B-11 | CR already approved. | Repeat approve. | Price not counted twice. |
| B-12 | Agreed 50,000. Issued 20,000. | Payment 5,000. | Outstanding 15,000. Invoiced 20,000. Gap 30,000. |

## Results (2026-12-22)

Balance math script: `apps/web/scripts/qa-day17-balances.ts` — B-04..B-10, B-12 **PASS** after draft exclusion fix.

| ID | Result | Evidence |
|---|---|---|
| P-01 | **Fail → fixed** | Secret `/portal/t/...` loaded project + finance with no login. Now requires invited portal login. |
| P-02 | **Pass (code)** | Portal decide RPC: uninvited email error. Token decide now uses signed-in email only. |
| P-03 | **Pass (code)** | Invited email RPC sets approved + decided_by_email + decided_at. Price updates if proposed_price set. |
| P-04 | **Pass (code)** | `portal_get_project_for_email` requires invite on that client/project. |
| P-05 | **Pass (code)** | Portal view is read-only for price/scope; client can decide, not edit terms. |
| P-06 | **Pass (code)** | `requireOrgAccess` + RLS `is_org_member`. Non-member org URL → notFound. |
| B-01 | **Pass (code)** | CR submit does not update `commercial_value`. |
| B-02 | **Corrected + pass (code)** | Approve sets price to `proposed_price` (replacement, not add). |
| B-03 | **Pass (code)** | Reject does not touch price. |
| B-04 | **Pass (script)** | gap 20000 ≠ outstanding 10000 |
| B-05 | **Pass (script)** | overdue 10000 |
| B-06 | **Pass (script)** | overdue 0 |
| B-07 | **Pass (script)** | both 0 |
| B-08 | **Pass (script)** | both 6000 |
| B-09 | **Pass (script)** | void excluded |
| B-10 | **Fail → fixed** | Project `summarizeFinance` counted drafts. Now issued-only. Run SQL `20261222_portal_finance_issued_only.sql` for portal totals. |
| B-11 | **Pass (code)** | Already-decided CR returns “already decided”; price not rewritten. |
| B-12 | **Pass (script)** | outstanding 15000; invoiced/gap unchanged |

## Live Habesha (2026-12-22)

- Project strip: agreed 676.98, invoiced 676.98, paid 0, outstanding 676.98, overdue 0 (due 12/31/2026).
- Overview: gap **ETB 0**, outstanding **ETB 676.98**. Distinct. Matches B-04 rule.
- Logged-out fake secret link: HTTP 307 → `/portal/login?next=...` (no project body).
- Logged-in invalid token: Access denied card, no finance.

## PM live click (2026-12-22)

PM reported **pass** on: logged-out secret link, non-invited email denied, portal finance SQL. Day 17 closed on that confirmation. No screenshot attached.
