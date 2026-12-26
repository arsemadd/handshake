# Sprint progress

Hours: **10:00 start → 16:00 close** (Africa/Addis_Ababa). About 2.5–4 hours of work. Unfinished work rolls forward.

Working calendar: `sprint/CALENDAR.md` (not the long original plan).

| Day | Date | Status | Main outcome | Artifact | Next action |
|---|---|---|---|---|---|
| 0 | 2026-11-28 | Done | Pre-boarding + calendar change | This repo | Wait for Monday. No real outreach |
| 1 | 2026-11-30 | Done | Join company + live hypothesis page | https://scopeflow-teal.vercel.app/ | Stop. Day 2: three simulated interviews |
| 2 | 2026-12-03 | Done | Simulated customers + sign in | S01–S03; Bole digital workspace live | Day 3 competitors |
| 3 | 2026-12-03 | Done | Competitor look + clients/projects + light UI | CRM + Attio-like shell | Closed into Day 4 |
| 4 | 2026-12-04 | Done | Short PRD + baseline scope | prd + project agreement UI; no attachments | Day 5 version history |
| 5 | 2026-12-04 | Done | CEO scope cut + version history | v1 frozen on Habesha; D-013 | Day 6 pricing practice + polish |
| 6 | 2026-12-04 | Done | One-plan pricing hypothesis + UI redesign pass | `company/PRICING_HYPOTHESIS.md`; shell redesign inspired by reference | Day 7 flex or extra polish |
| 7 | 2026-12-07 | Done | UI polish for scope agreement + version history (readable snapshot, line cards, version links) | BaselineScopeForm + project/version pages | Continue only if issues appear |
| 8 | | Done | Change-request create/submit workflow (owner submits request + proposed changes) | 20261205_change_requests.sql; `submitScopeChangeRequest`; `ChangeRequestForm` | Day 9: approval / reject / revise rules |
| 9 | 2026-12-07 | Done | Approval rules + owner decide UI; Habesha approve verified | prd-change-requests; ChangeRequestPanel; D-016 | Day 10 client view |
| 10 | 2026-12-07 | Done | Client portal: secret link + invited email can decide; Habesha verified | /portal; D-017; portal hash fix | Day 11: lock totals / block unapproved money changes |
| 11 | 2026-12-17 | Done | Negotiated no bank pay-in; locked totals to approve path only | D-018; prd-lock-totals; read-only agreed price | Day 12 milestones + client accept |
| 12 | 2026-12-17 | Done | Milestones + client accept on portal | D-019; 20261217_milestones.sql; MilestonesPanel | Run SQL; Habesha milestone accept |
| 13 | 2026-12-17 | Done | Invoice/payment records + invoices grid (no tax ERP) | D-020; 20261217_invoices_payments.sql; ProjectFinancePanel | Run SQL; generate Habesha invoice |
| 14 | 2026-12-17 | Done | Week 2 path green + invoice status colors | Habesha INV-2026-0001; invoiceStatusBadge | Day 15 dashboard metrics |
| 15 | 2026-12-17 | Done | Owner dashboard: gap north star + timeline | D-021; prd-owner-dashboard; Overview rebuild | Day 16 break UX |
| 16 | 2026-12-17 | Done | Empty/denied/overdue UX (top 3) | prd-empty-error-states; invoices reset; portal denied; overdue CTAs | Spot-check 3 states; Day 17 QA plan | |
| 17 | 2026-12-22 | Done | QA cases + permission/balance run; P-01 and B-10 fixed | product/qa-day17.md; D-023 | Day 18 AI class + scope draft |
| 18 | 2026-12-22 | Done | Free local Ollama draft; PM saved Habesha lines after check | D-024; D-025; D-026; tinyllama | Day 19 RAG |
| 19 | 2026-12-22 | Done | Habesha RAG live: source quote, unknown, money quote, balance refusal, invoices unchanged | D-027; D-028; prd-project-rag | Day 20: 30 fake eval cases |
| 20 | 2026-12-24 | Done | PM accepted Day 20 after live conflict, tenant, and invoice checks. Full 30 live rerun still a known gap | D-033; eval-day20.md | Day 21 flex: catch up, do not start Day 22 if behind |
| 21 | 2026-12-24 | Done | Flex: Days 11–20 deployed. Live invoices checked. Gaps stay: leftover Day 20 cases; live AI localhost-only | D-034; D-035; D-036 | Day 22: AI incident + guardrails |
| 22 | 2026-12-25 | In progress | Online-shop ask: RAG said Found in Simulated Habesha proposal. Quote includes Out of scope: online shop. Not a wrong yes. Guardrails not built. PM asked to skip to Day 23 | Habesha Files asks | PM decides: is Found-on-a-yes/no ask the incident? Then guardrails, or name the leftover. Do not start Day 23 yet |
| 23 | | Not started | Pricing | | |
| 24 | | Not started | Landing page | | |
| 25 | | Not started | Sales demo | | |
| 26 | | Not started | Release candidate | | |
| 27 | | Not started | Simulated beta | | |
| 28 | | Not started | Flex | | |
| 29 | | Not started | Sales practice | | |
| 30 | | Not started | Board + portfolio | | |

## Carry-forward queue

- 1–2 Dec missed. Days 2 and 3 both run on Thu 3 Dec. Every day after shifts by one. Day 7 flex takes the slip.
- If Day 3 is not done by 16:00 on 3 Dec, it is the first work on 4 Dec.

## Rules we agreed

- No real emails, calls, or interviews.
- I play customers. Label that work **simulated**.
- We build and deploy from week 1.
- AI / RAG is week 3, while the core app already exists.
- Marketing, pricing, and sales are week 4, on a live product.




