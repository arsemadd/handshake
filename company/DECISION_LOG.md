# Decision log

Rule: a verbal agreement that is not written here is not a decision.

| ID | Date | Decision | Context | Alternatives considered | Rationale | Owner | Revisit if |
|---|---|---|---|---|---|---|---|
| D-000 | 2026-11-28 | Run this as a company, not a quiz. HQ: Documents/ScopeFlow. | Kickoff | Study-only path | Learning by doing the job | Founding PM | Sprint cancelled |
| D-001 | 2026-11-28 | Work window is 10:00–16:00 Africa/Addis_Ababa. | Kickoff | Evening-only | User chose 4pm close | Founding PM | Hours change |
| D-002 | 2026-11-28 | No real people. Assistant plays customers. Label all of that `simulated`. Still review real competitor products. | User constraint | Real interviews | Time, access, learning focus | Founding PM | User later wants real interviews |
| D-003 | 2026-11-28 | Follow `sprint/CALENDAR.md`. Build and deploy in week 1. RAG/eval in week 3. Pricing/marketing/sales in week 4 on a live app. | Week 4 was too full in the old plan | Follow the original day-by-day plan | Need time to build, test AI, and still learn GTM | Founding PM | Calendar slips more than 4 days |
| D-004 | 2026-11-28 | Keep the original “out of scope” list. Learn those topics. Do not build real payments, tax invoices, full accounting, a Jira clone, or unsupervised AI on money. | User asked to include them | Build them in the beta | Law, safety, 30-day time, product focus | Founding PM + CTO | A real licensed partner exists and PM reopens this |
| D-005 | 2026-11-28 | Day 1 tools: GitHub, Next.js, Supabase, Vercel, this folder. Slack and Jira are files here unless already set up. Figma later. No n8n/Sentry/PostHog on Monday. | 12-tool setup would eat Day 1 | Install the full original stack on Day 1 | Time | Founding PM | A listed tool is already ready |
| D-006 | 2026-11-28 | GitHub is `arsemadd/scopeflow`, a new private repo on the same account as Daymark. Do not reuse another repo. | Need a home for code | Reuse Daymark or another project | Keep this product separate | Founding PM | Repo renamed |
| D-007 | 2026-11-30 | Public URL is https://scopeflow-teal.vercel.app/ . Root directory `apps/web`. Page states the problem as a hypothesis, not a slogan. | Day 1 deploy | Slogan homepage | Discovery first | PM + CTO | Domain change |
| D-008 | 2026-12-03 | Auth: email+password. Owner creates first workspace. One user may join multiple orgs. Supabase project xkrtyofozcidlegzvikn. | Day 2 build | Magic link | PM choice for Addis agencies | PM + CTO | Auth method change |
| D-009 | 2026-12-03 | Do not compete head-on with HoneyBook/Bonsai first. Complement LeHisab for local invoicing. Beachhead stays agencies/studios with informal scope extras — not solo collection pain. | Day 3 teardown | Copy HoneyBook; replace LeHisab | Matrix + Day 2 interviews | Founding PM | HoneyBook trial shows no gap |
| D-010 | 2026-12-04 | Baseline scope: cannot save without a client; deliverables = title + optional note lines; price/dates stay on project; owner-only edit; no member invites yet. | Day 4 PRD | Free-text only; duplicate money on scope; client always required on project | Week 1 clarity + week 2 change-ready structure | Founding PM | Change-request design forces money per line |
| D-011 | 2026-12-04 | Ship baseline create + persist + readable view this week. Explicitly defer CR/approvals, client portal, AI, invoices, chat, tasks. | Day 4 scope cut | Bigger week 1 surface | Calendar week 1 done-when | Founding PM | Flex day absorbs slip |
