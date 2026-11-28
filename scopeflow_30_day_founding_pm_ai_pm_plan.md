# ScopeFlow: 30-Day Founding Product Manager & AI Product Manager Sprint

**Version:** 1.0  
**Program length:** 30 calendar days, with four built-in recovery days  
**Cadence:** One numbered day at a time; never skip a learning gate  
**Recommended workload:** 2.5–4 focused hours on execution days  
**Working market:** Discover with service businesses in Addis Ababa and internationally; choose one beachhead segment using evidence  
**Working product name:** ScopeFlow (temporary; subject to naming and trademark checks)

> **Important expectation:** Thirty days can produce a credible product discovery record, a working deployed beta, real-user feedback, a commercial test, and a strong portfolio case study. It cannot make anyone an expert in every PM discipline. The goal is to build repeatable habits and demonstrable competence, then continue improving through real use.

---

## 0. Your assignment

You have joined **ScopeFlow** as its first Product Manager. The company has a founder, a small product and engineering team, an initial product hypothesis, limited time, and no validated product-market fit.

You are accountable for finding a painful customer problem, deciding what to build, aligning the team, shipping a usable product, getting it in front of customers, and learning whether the business can make money.

You are not here to write documents for their own sake. Every artifact must help the team make a decision, build the product, sell it, operate it, or learn from customers.

### Your operating mandate

1. Understand the customer before accepting the founder's solution hypothesis.
2. Identify a narrow customer segment with a frequent, expensive problem.
3. Test whether current alternatives already solve the problem well enough.
4. Define an MVP that can be built, tested, and deployed within this sprint.
5. Make trade-offs visible: scope, time, quality, risk, cost, and commercial value.
6. Coordinate design, engineering, QA, AI, sales, and customer success.
7. Build AI only where it improves a real workflow; use deterministic software for calculations and financial state.
8. Launch to real users, observe their behavior, and change the roadmap based on evidence.

### Definition of success by Day 30

By the end, aim to have:

- A validated or explicitly rejected problem hypothesis, supported by real interviews and observed workflows.
- A defined ICP, buyer, end user, jobs-to-be-done, positioning, and competitor map.
- A prioritised MVP, product requirements, user journeys, prototypes, data model, architecture, and delivery plan.
- A deployed web application on Vercel with authentication, tenant-aware data access, core workflow, and a client-facing view.
- One useful AI capability with a documented evaluation set, visible evidence/citations where relevant, and human approval controls.
- A usable Jira backlog, Slack operating rhythm, GitHub repository, QA plan, analytics events, and a product decision log.
- A landing page, demo, pricing hypothesis, outreach list, sales script, and at least a small number of real customer conversations or beta tests.
- A portfolio case study showing decisions, trade-offs, product evidence, technical understanding, AI evaluation, launch, and iteration.
- A skills assessment comparing your baseline with your Day 30 performance.

**Do not claim success just because the application is deployed.** Deployment is a delivery milestone. Customer use, task completion, trust, repeat usage, and willingness to pay are separate questions.

---

# 1. The company and product hypothesis

## 1.1 Company brief

**Company:** ScopeFlow  
**Category:** B2B SaaS / professional-services operations / receivables visibility  
**Product thesis:** Give small project-based service firms one traceable workflow connecting what was agreed, what changed, what was delivered, what the client approved, what was invoiced, and what has been paid.

ScopeFlow is not intended to become a full accounting package, a bank, a payment processor, or another general project-management app. The initial hypothesis is that a specific handoff is poorly managed: the handoff between **commercial agreement, changing project scope, milestone acceptance, and collection**.

### Problem hypothesis (not yet validated)

Small agencies and consultancies manage client agreements, deliverables, change requests, approvals, invoices, and payment records across proposals, chat threads, email, spreadsheets, project tools, and accounting software. When those records are disconnected, they may perform work without approved fees, forget to invoice approved changes, struggle to explain balances, or spend time reconstructing what a client agreed to.

### Initial beachhead hypothesis

Start discovery with **small digital, design, marketing, and software-service firms** that:

- Have approximately 3–20 team members.
- Run several client projects at the same time.
- Use fixed-price, milestone-based, retainer, or mixed engagements.
- Experience client-requested changes after work has started.
- Have an owner, operations lead, project manager, or finance/admin person responsible for billing and follow-up.

This is a research starting point, not the final target segment. Compare at least two adjacent segments before committing, such as independent consultants and other project-based professional services.

### Roles in the customer organisation

| Role | Likely person | Main concern |
|---|---|---|
| Economic buyer | Founder / agency owner / managing partner | Margin leakage, delayed collection, visibility, control |
| Daily operator | Operations lead / project manager / account manager | Scope clarity, approvals, handoffs, client communication |
| Finance user | Bookkeeper / finance administrator | Accurate invoice status, supporting evidence, reconciliation |
| External user | Client contact / approver | Clarity, confidence, easy approvals, fewer surprises |

### Core job-to-be-done hypothesis

“When a client asks for work that may not be in the original agreement, I need to compare the request with the approved scope, get a decision and record the fee/time impact, so the team does not perform unapproved work or lose track of what should be billed.”

### Secondary job hypotheses

- “When a milestone is delivered, I need the client to accept or request changes in one place, so billing is not blocked by an unclear approval trail.”
- “When I review the business, I need to see approved-but-not-invoiced work and overdue receivables, so I know what requires follow-up.”
- “When a client questions an invoice, I need to show the agreed scope, approved changes, completed milestones, and payment history, so we can resolve the issue with evidence.”

## 1.2 Differentiation hypothesis

The product should focus on a **change-to-cash evidence trail**, not attempt to replace every tool used by a service business.

The product's proposed centre of gravity:

1. A baseline version of the agreed scope.
2. A traceable change request with proposed fee, timing, and deliverable impact.
3. Explicit internal and client approval.
4. Milestone delivery and client acceptance.
5. Invoice references linked to agreed work.
6. Recorded payments linked to invoices.
7. A project timeline showing the evidence behind each state.

**Differentiation statement to test:** “ScopeFlow helps small service teams stop losing track of approved work and money due by connecting scope changes, client approvals, delivery milestones, and receivables in one auditable project record.”

This is not a proven competitive advantage. It is a hypothesis to test against existing tools and actual customer workflows.

## 1.3 Competitive landscape to investigate

Do not assume there is an empty market. Existing products already cover portions of this workflow.

| Product / category | Existing strength to investigate | Question ScopeFlow must answer |
|---|---|---|
| HoneyBook | Client pipeline, proposals, contracts, invoices, payments, automations, client management | Is its workflow too broad or insufficient for linking each approved scope change to delivery and receivable evidence for our target segment? |
| Bonsai | Freelancer CRM, proposals, contracts, invoices, projects, client portal | What do users still manage outside Bonsai when project scope changes? |
| Productive | Agency project management, budgets, resource planning, profitability | Is the missing workflow client-facing change approval and the resulting billing evidence, or does Productive already solve it? |
| Ethiopian e-invoicing/accounting products (e.g. Meda, LeHisab, Deresegn and others) | Local invoicing, bookkeeping, tax/fiscal workflows, payments, business management | Which systems should ScopeFlow integrate with or complement rather than replace? |
| Spreadsheets + WhatsApp + email + accounting software | Familiar, cheap, flexible workarounds | What specific failure or recurring cost makes a dedicated product worth paying for? |

**Required competitor research method:** Create trial accounts or inspect complete product demos where possible. Run the same workflow in each product: create a client, agree a scope, change the scope, request approval, record milestone delivery, create an invoice or payment record, and find the evidence later. Record clicks, friction, missing states, pricing, integrations, target customer, and customer reviews. Never infer a product limitation from its marketing page alone.

## 1.4 Financial and regulatory boundaries for this MVP

ScopeFlow is a commercial workflow and receivables visibility product for the first release. It will **not** hold funds, initiate transfers, store bank credentials, process card details, issue legally compliant fiscal invoices, calculate tax liabilities, or act as an accounting ledger.

For the beta:

- Users record invoice references and payment status manually or through a controlled CSV import.
- Amounts, totals, balances, and due-date logic are calculated in application code and the database, not generated by an LLM.
- The product links to external accounting/e-invoicing tools rather than claiming to replace them.
- Use synthetic data during development. Do not upload confidential customer contracts or financial records without explicit permission and an approved data-handling process.
- Implement tenant isolation, least-privilege access, audit history, data minimisation, retention rules, and clear AI data-use disclosures.
- Obtain appropriate legal and tax advice before handling real production financial data or making compliance claims.

Ethiopia's Personal Data Protection Proclamation No. 1321/2024 is listed as in force by the Ministry of Justice. The team must review its applicability and obligations with qualified counsel before any live customer-data processing. This plan is a product-learning guide, not legal advice.

---

# 2. Product scope: what we will and will not build

## 2.1 MVP workflow

The MVP should prove one connected workflow:

**Agree scope → record a change → approve/reject → deliver milestone → accept milestone → record invoice → record payment → see outstanding balance.**

### P0: required for the beta

1. Workspace creation and secure sign-in.
2. Organisation membership and role permissions.
3. Client records.
4. Project creation with project value, currency, dates, and status.
5. Baseline scope with deliverables, amounts, due dates, and a version history.
6. Change request with description, affected deliverables, proposed fee/time impact, status, requester, and decision history.
7. Client approval or rejection of a change request.
8. Milestone status and client acceptance.
9. Invoice record: number/reference, amount, issue date, due date, status, related milestone or approved change, and optional file/link.
10. Payment record: amount, date, method/reference, invoice allocation, and source (manual/imported).
11. Dashboard: total invoiced, paid, outstanding, overdue, approved-but-not-invoiced, and changes awaiting approval.
12. Project activity timeline and audit history.
13. Client-facing project view with access only to the relevant project and explicit approval actions.
14. Seeded demo workspace and realistic synthetic data.

### P1: build only if the P0 workflow is stable

- AI-assisted draft of a project scope from meeting notes or an existing proposal.
- AI-assisted comparison of a new request against approved scope, with cited source sections and an “unclear / ask a human” outcome.
- RAG question answering over project documents with document-level and page/section references.
- Draft client communication for a human to review and send.
- CSV export or import for invoice/payment records.
- Basic notification automation for due dates and pending approvals.

### Explicitly out of scope for the 30-day beta

- Payment processing, wallets, bank transfers, card storage, bank credential collection, or automated payouts.
- Fiscal/e-invoice issuance or tax filing.
- General ledger, payroll, inventory, tax advice, or full accounting.
- Full resource scheduling or replacement for Jira, Asana, Trello, or Productive.
- Automated legal interpretation or a definitive declaration that a request is contractually out of scope.
- Unreviewed AI actions that approve scope changes, send financial communications, alter invoice amounts, or mark invoices as paid.
- Complex multi-currency settlement or exchange-rate accounting.

## 2.2 Core product rules

- One project has one current approved scope version, with previous versions preserved.
- A proposed change never alters the approved scope until the required approver accepts it.
- A client can only see projects explicitly shared with that client contact.
- An invoice total is calculated from stored line items; AI cannot calculate or overwrite it.
- A payment record must be traceable to a user action or import row.
- Editing an approved scope, invoice, payment, or milestone creates an audit event.
- “AI suggested” is visually distinct from “user approved.”
- When the documents conflict or evidence is missing, AI must say so rather than make up an answer.

## 2.3 Product success measures

Do not use vanity metrics alone. Define event names and formulas before implementation.

| Metric | Definition | Why it matters |
|---|---|---|
| Time to first project | Median time from account creation to first project with a saved baseline scope | Activation friction |
| Change-request completion | % of created change requests reaching a recorded decision | Core workflow adoption |
| Approval cycle time | Median time from change submission to client decision | Workflow efficiency |
| Approved-but-not-invoiced value | Sum of approved change amounts without a linked invoice record | Potential leakage visibility |
| Invoice status coverage | % of active project invoices with current status and due date | Data completeness |
| Overdue receivables visibility | % of overdue invoice value represented in the workspace | Operational value |
| Weekly active organisations | Organisations completing at least one core workflow action in a week | Repeat use |
| Client portal completion | % of invited client contacts completing a required approval or acceptance | External-user usability |
| Task success | % of users completing a defined workflow without help | Usability |
| AI suggestion acceptance | % of AI drafts accepted with no or minor edits | AI usefulness, not truth by itself |
| AI unsupported-claim rate | % of AI answers that assert a material fact not supported by retrieved evidence | AI safety and quality |
| Cost per AI task | Model + embedding + retrieval cost per completed AI workflow | Unit economics |

**Never interpret a rise in AI acceptance as proof of correctness.** Pair adoption with factuality, correction rate, task completion, and customer trust.

---

# 3. Your simulated startup team

You are the Product Manager. The assistant can play the roles below during the simulation, but simulated stakeholder statements are practice material, not evidence from real people. Real customer discovery must involve people you actually recruit and speak to.

| Role | Responsibility | How they will challenge you |
|---|---|---|
| CEO / Founder | Vision, funding, strategic choices, commercial goals | Wants a feature promised to a prospect; pushes for launch sooner; asks why this market is worth pursuing |
| CTO | Architecture, reliability, security, engineering capacity | Challenges scope, dependencies, data risks, and technical assumptions |
| Product Designer | Research, flows, prototypes, usability | Questions confusing workflows and weak user evidence |
| Tech Lead / Full-stack Engineer | Application architecture and implementation | Needs clear requirements, acceptance criteria, APIs, and decisions |
| AI Engineer | LLM, RAG, evaluation, model cost and reliability | Challenges whether AI is necessary, testable, safe, and economically viable |
| QA Engineer | Test strategy, defect triage, release quality | Challenges ambiguous acceptance criteria and missing edge cases |
| Finance Advisor | Receivables, billing operations, financial definitions | Challenges misleading metrics, incorrect balances, and unsupported accounting claims |
| Sales / Customer Success Lead | Lead generation, discovery, demos, onboarding, retention | Challenges positioning, pricing, objections, and customer adoption |
| Real customers | Buyers, daily users, and client approvers | Tell us what actually happens, what they use, what they dislike, and whether they will pay |

### Team capacity assumption

Simulate a small team with limited capacity:

- 1 CTO/tech lead.
- 1 full-stack engineer.
- 1 AI engineer available part-time.
- 1 product designer available part-time.
- 1 QA engineer available part-time.
- 1 sales/customer-success lead available part-time.

The exercise is not to pretend six people can build an enterprise product in a month. You will manage a narrow beta, explicit trade-offs, and realistic dependencies. You will build and operate the real prototype with available tools; the other team roles are simulated for decision practice unless real collaborators are recruited.

### Your responsibilities as PM

- Own problem framing, discovery plan, product strategy, roadmap, prioritisation, requirements, and success metrics.
- Keep stakeholder decisions and assumptions visible.
- Protect the team from unvalidated scope and uncontrolled requests.
- Make sure engineering and QA understand the same expected behaviour.
- Make AI quality, privacy, cost, and fallback behaviour part of product requirements.
- Align sales and marketing claims with what the product really does.
- Present progress, risks, decisions, and asks to the CEO.
- Ensure every release has a clear purpose, acceptance criteria, test evidence, and rollback/fallback plan.

---

# 4. Tools and operating system

Use the tools you can access reliably. Don't spend the sprint configuring an elaborate tool stack.

| Tool | Purpose | Minimum setup |
|---|---|---|
| Jira | Backlog, roadmap, sprint, bugs, dependencies | One project, board, epics, issue templates, labels, workflows |
| Slack | Simulated company communication and decisions | Channels listed below; use threads and decision links |
| GitHub | Source control, issues/PRs, review history | Repository, README, branch protection if available, PR template |
| Figma | Journey maps, wireframes, clickable prototype | One product file with flows, components, and usability notes |
| Notion or Google Drive | PRD, discovery, research, decision log, portfolio | One indexed workspace with versioned documents |
| Next.js + TypeScript | Web application | App Router, typed UI and server logic |
| Supabase | Postgres, Auth, Storage, row-level security, pgvector if needed | Separate dev project, schema migrations, RLS policies |
| Vercel | Preview and production deployment | Git connection, environment variables, preview deployment |
| Postman | API exploration and validation | Collections for core API paths and negative cases |
| PostHog or Vercel Analytics | Product usage and funnel evidence | Consent-aware events; avoid collecting sensitive content |
| n8n (later) | Notifications and internal workflow automation | Start only after the manual process is clear and tested |
| Sentry (optional) | Error monitoring | Capture errors without leaking sensitive payloads |

### Tool setup principles

- Jira is the source of truth for work status; Slack is for discussion, not the only place a requirement exists.
- GitHub is the source of truth for code and technical changes.
- The decision log is the source of truth for why a product decision was made.
- Figma is the source of truth for approved interaction designs.
- Production secrets belong in environment variables / secret storage, never in code or Slack.
- Use separate development and production environments.
- Use synthetic data for demos until security and consent practices are ready.
- Preview deployments should be reviewed before production deployment.

### Slack channel structure

- `#announcements` — founder decisions, launch dates, company-wide updates.
- `#product-discovery` — user evidence, interview notes, research questions.
- `#product-decisions` — decision proposals and final decision records.
- `#design-review` — flows, Figma links, usability findings.
- `#engineering` — implementation questions and technical dependencies.
- `#ai-quality` — prompt versions, RAG tests, evaluations, model issues.
- `#qa-release` — test execution, defects, release readiness.
- `#sales-customer-success` — prospects, demos, objections, onboarding.
- `#customer-feedback` — support themes and product feedback, without exposing unnecessary personal or financial data.
- `#incidents` — release problems, severity, owner, mitigation, updates.

### Daily communication rhythm

**Start of day (10 minutes):** Post the top outcome, planned tickets, dependencies, and help needed.  
**During the day:** Raise blockers in Slack, then record the decision or required work in Jira.  
**End of day (10 minutes):** Update ticket status, add evidence, log decisions, and record what remains.  
**Weekly product review (30–45 minutes):** Demo the current product, review metrics/evidence, challenge assumptions, and agree the next priority.

### Daily Slack stand-up template

```text
DAILY PRODUCT UPDATE — Day __
Outcome I am driving:
Completed since last update:
Today’s Jira tickets:
Blockers / dependencies:
Decision needed from:
Evidence or link:
```

### Jira workflow

`Backlog → Ready → In Progress → Code Review → QA → Done`

Use `Blocked` as a visible status or flag, with blocker owner and next update. Do not move work to Done because code was written. It is Done only when acceptance criteria, tests, review, and required documentation are satisfied.

### Jira issue types

- **Epic:** A meaningful outcome or capability (e.g. Scope and change control).
- **Story:** User-facing value that can be accepted.
- **Task:** Technical or operational work.
- **Bug:** Existing behaviour fails an expected result.
- **Spike:** Time-boxed investigation with a decision or artifact as output.

### Jira ticket template

```text
Title:
Issue type / Epic:
User / role:
Problem and context:
Expected outcome:
In scope:
Out of scope:
Acceptance criteria (Given / When / Then):
Business rules:
Data / permissions:
Dependencies:
Edge cases:
Analytics events:
Test notes:
Design / PRD links:
Owner:
Estimate:
```

### GitHub pull request template

```text
What problem does this solve?
Jira ticket:
What changed?
How was it tested?
Screenshots / preview URL:
Database migration / rollback notes:
Security and permission impact:
AI prompt / evaluation impact (if applicable):
Known limitations:
```

### Minimum automation plan

Automate only after the manual process has been used and is understood.

1. Jira issue moves to `Blocked` → notify `#engineering` with ticket link and blocker owner.
2. GitHub PR opened or merged → link PR and Jira ticket; do not auto-close until QA accepts.
3. Invoice due date approaching → create an internal reminder; do not send an external financial message without human approval.
4. Pending client approval older than an agreed threshold → create a follow-up task.
5. New beta feedback form submitted → create a feedback record for triage.

Use n8n or native integrations. Keep automation logs and a manual fallback. Do not automate money movement, invoice state, client approvals, or external messages during this sprint.

---

# 5. Technical product and AI learning map

The technical goal is not to become a full-stack or ML engineer in 30 days. It is to become a PM who can understand architecture, ask precise questions, evaluate trade-offs, define AI requirements, and work effectively with engineers.

## 5.1 Technical PM competencies

| Area | What you must understand and demonstrate |
|---|---|
| Web architecture | Browser, frontend, backend, API, database, hosting, serverless functions, environment variables |
| Data modelling | Entities, relationships, primary/foreign keys, status transitions, audit events, migrations |
| Multi-tenancy | Tenant isolation, organisation membership, project-level client permissions, row-level security |
| API literacy | HTTP methods, request/response, status codes, authentication, pagination, validation, idempotency basics |
| Integrations | Webhooks, retries, rate limits, authentication scopes, failure handling, reconciliation |
| Security | Authentication vs authorisation, least privilege, data minimisation, secrets, audit logs, secure file access |
| QA | Acceptance criteria, functional, negative, regression, integration, permission, accessibility and usability tests |
| Delivery | Git branches, pull requests, code review, CI/CD, preview environments, rollback, release notes |
| Reliability | Error monitoring, logging, backup, incident severity, recovery and support ownership |
| Analytics | Event design, funnels, activation, retention, cohort analysis, metric definitions and data quality |

## 5.2 AI PM competencies

| Area | What you must understand and demonstrate |
|---|---|
| LLM fundamentals | Tokens, context windows, model choice, temperature, structured outputs, tool calling, latency and cost |
| Prompt design | System instructions, examples, output schemas, versioning, prompt injection awareness |
| Document processing | PDF/text extraction, OCR limitations, parsing, metadata, source tracking |
| Embeddings | Semantic representation, similarity, chunking trade-offs, embedding model selection |
| RAG | Ingestion, chunking, metadata filtering, retrieval, hybrid search, reranking, context assembly, citations |
| Grounding | Evidence-backed response, abstention, source traceability, conflict handling |
| Evaluation | Gold set, expected answers, retrieval recall, answer relevance, groundedness, citation correctness, human review |
| Agents and tools | Tool permissions, function calling, state, retries, human approval, action logging |
| AI UX | Draft vs approved, confidence communication, correction, fallback, source inspection, user control |
| AI economics | Cost per task, token use, caching, latency, model routing, usage limits |
| AI safety | Sensitive data minimisation, tenant isolation, prompt injection, data leakage, harmful overconfidence |

## 5.3 Proposed AI feature: Scope Review Assistant

The MVP may include a bounded assistant that helps a project manager compare a new client request against the approved scope and relevant project documents.

**Input:** Approved scope versions, change requests, proposal/contract excerpts, and a new request written by a user.  
**Output:** A structured draft containing:

- Relevant approved scope items.
- Relevant exclusions or assumptions, if present.
- The new request's apparent relationship to the existing scope: `likely_in_scope`, `likely_change`, or `unclear`.
- Source references (document name and section/page when extraction supports it).
- Missing information / clarifying questions.
- Suggested next step.

**Important:** The AI does not determine legal meaning, decide entitlement, set a fee, change a contract, approve work, or send a client message. A human reviews and edits the suggestion.

### AI evaluation dataset

Create at least 30 synthetic cases across these categories:

- Clearly in scope.
- Clearly a new request.
- Partially covered by existing scope.
- Ambiguous wording.
- Conflicting scope versions.
- Missing source document.
- Unsupported claim in a user prompt.
- Prompt-injection text embedded in an uploaded document.
- Similar terminology with different meaning.
- Request that affects price, timeline, or both.

For each case record the expected classification, required evidence, unacceptable claims, and whether the correct result should be `unclear`.

### AI quality metrics

- Classification accuracy by category.
- Evidence/citation correctness.
- Unsupported-claim rate.
- Correct abstention rate on ambiguous or unsupported cases.
- Human correction rate and edit distance.
- Task completion time compared with a manual baseline.
- Average response latency and cost per review.

A plausible answer with the wrong evidence is a failure. A confident answer without evidence is a failure. The product must be able to say “not enough information.”

## 5.4 Suggested architecture

```text
User browser
   │
   ▼
Next.js application (Vercel)
   ├── Authentication / session
   ├── Organisation and project permissions
   ├── Project, scope, change, milestone, invoice and payment APIs
   ├── Deterministic financial calculations
   └── AI orchestration endpoint
          ├── Document parsing
          ├── Chunking + metadata
          ├── Embedding generation
          ├── Retrieval (keyword + vector / hybrid)
          ├── LLM structured response
          ├── Source references + validation
          └── Human review / audit log
   │
   ▼
Supabase Postgres + Storage
   ├── Relational product data
   ├── Row-level security
   ├── Document metadata
   ├── pgvector (only if RAG is built)
   └── Audit events
```

Use API keys only on the server. Do not put secrets in browser code. Apply tenant-aware filters before retrieval; vector similarity must never allow one organisation to retrieve another organisation's documents.

---

# 6. The 30-day plan

## How to use the calendar

- Days 1–30 are numbered work packets in sequence. Each has a clear output and completion test.
- Days 7, 14, 21, and 28 are **flex days** for catch-up, review, and recovery. If you miss a day, resume the next unfinished task; do not skip it.
- If you miss more than four days, move the finish date rather than compressing discovery, QA, or security.
- A day is complete only when the deliverable exists and the completion check is met.
- Recommended execution-day workload: 2.5–4 hours. Flex days: 30–90 minutes if no catch-up is needed.
- Use the `Minimum viable day` rule: if busy, do 25 minutes on the current task, update Jira, and record the next action. This preserves continuity without pretending the work is complete.

### Week 1 — Understand the customer and market

#### Day 1 — Join the company and set up the operating system

**Mission:** Become operational as the founding PM.  
**Work:** Read this brief; create the Jira project, Slack channels, GitHub repository, product workspace, decision log, risk register, and skill baseline. Draft a one-page company charter with what is known, assumed, and unknown.  
**Team interaction:** CEO gives you the ambition: “We need to stop small agencies losing money between client agreements and payments. Show me why this deserves a product.” Ask for the evidence behind the claim.  
**Deliverables:** Company charter v0; tool links; team/role map; Jira board; Slack workspace structure; baseline skills scorecard.  
**Done when:** You can find the source of truth for product decisions, work, code, design, research, and risks.

#### Day 2 — Define customer hypotheses, not personas from imagination

**Mission:** Identify the people who might have the problem and the situations in which it occurs.  
**Work:** Create 3 segment hypotheses: digital/creative agencies, independent consultants, and another project-based professional service. For each, define buyer, daily user, client approver, project type, current tools, frequency of scope changes, and payment model. Write 5 job stories.  
**Team interaction:** Sales lead says “Every small business needs this.” Challenge the statement: which business, which user, how often, and what financial impact?  
**Deliverables:** Segment hypothesis table; 5 job stories; assumptions register; recruitment list of at least 12 potential interviewees.  
**Done when:** Each hypothesis can be tested through a specific interview or observation.

#### Day 3 — Competitor teardown

**Mission:** Find out what customers can already do with existing tools.  
**Work:** Investigate HoneyBook, Bonsai, Productive, and at least two locally relevant business/invoicing/accounting products. Inspect workflows, not just landing pages. Build a feature and positioning matrix.  
**Team interaction:** CTO asks, “Why don't users just use their accounting app plus a spreadsheet?” Prepare an evidence-seeking answer, not a defensive pitch.  
**Deliverables:** Competitor matrix; 3 workflow teardown notes; pricing observations with date/source; initial differentiation hypotheses.  
**Done when:** You can explain what the product will deliberately not compete with and what gap requires user validation.

#### Day 4 — Prepare discovery properly

**Mission:** Learn to interview without pitching.  
**Work:** Write a 30-minute interview guide focused on the last real client project, a real scope change, a recent invoice, and a delayed payment. Build a consent note, note-taking template, and evidence tracker. Recruit the first 6–8 interviewees.  
**Team interaction:** Designer reviews your questions and removes leading wording.  
**Deliverables:** Interview guide; consent wording; interview tracker; outreach messages; observation template.  
**Done when:** Questions ask about past behaviour and artifacts, not whether people like your idea.

#### Day 5 — Conduct the first customer interviews

**Mission:** Observe the real workflow.  
**Work:** Conduct 3 interviews if possible. Ask people to walk through a recent project from proposal to payment. Ask where scope, approvals, delivery evidence, invoice, and payment records live. Request a redacted example only if they are comfortable.  
**Team interaction:** Post evidence summaries to `#product-discovery`, separating direct quotes, observation, and interpretation.  
**Deliverables:** 3 interview records; workflow maps; verbatim evidence; open questions.  
**Done when:** Each record includes a specific recent event, current workaround, cost/consequence, and what happened next.

#### Day 6 — Continue discovery and test segment differences

**Mission:** Learn whether the problem differs by business type.  
**Work:** Conduct 2–3 more interviews, ideally from a second segment. Compare how agencies, consultants, and other service firms handle scope changes and collection. Ask who experiences the pain and who controls the budget.  
**Scenario:** A founder says a client delayed payment, but the client says the work was incomplete. Reconstruct both perspectives; do not assume the business is right.  
**Deliverables:** 5–6 interview records total; segment comparison; problem frequency and impact notes.  
**Done when:** You can identify the most promising segment to investigate further, or explain why evidence is still insufficient.

#### Day 7 — Flex day and discovery checkpoint

**Mission:** Recover, review, and challenge your own bias.  
**Work:** Catch up on interviews or competitor teardown. Cluster evidence into themes. Mark each claim as `observed`, `reported`, `inferred`, or `unknown`.  
**CEO checkpoint:** Present what surprised you, what evidence contradicts the founding hypothesis, and what you need to learn next.  
**Deliverables:** Discovery readout v1; assumption update; next interview targets.  
**Done when:** No invented persona or unverified metric is presented as fact.

### Week 2 — Validate the problem and make strategic choices

#### Day 8 — Synthesize research into an opportunity

**Mission:** Turn raw research into a clear problem definition.  
**Work:** Create an affinity map, current-state journey, pain-point ranking, and job-to-be-done. Estimate frequency and impact from evidence; label sample size and uncertainty. Identify the moment where work or money gets lost.  
**Team interaction:** Designer challenges the journey; finance advisor challenges your use of terms such as revenue, billed, paid, outstanding, and profit.  
**Deliverables:** Research synthesis; current journey map; problem statement; opportunity tree or opportunity solution tree.  
**Done when:** The problem statement identifies a user, situation, unmet need, consequence, and evidence.

#### Day 9 — Select the beachhead ICP and positioning hypothesis

**Mission:** Choose whom to serve first.  
**Work:** Compare segments by pain frequency, impact, access, willingness-to-pay signals, existing alternatives, implementation complexity, and sales cycle. Choose one initial ICP or document why a choice is premature. Draft positioning and value proposition.  
**Scenario:** CEO wants to serve every freelancer, agency, contractor, and consultant. Negotiate a narrower starting segment.  
**Deliverables:** ICP v1; buyer/user map; positioning statement; exclusions; segment decision record.  
**Done when:** The team can say who the first product is for and who it is not for.

#### Day 10 — Validate willingness to pay and business model

**Mission:** Understand how the product could become a business.  
**Work:** Ask interviewees how they currently spend money or time on the problem, who approves software purchases, and what a successful outcome is worth. Test pricing structures (per organisation, per active project, per seat, or tiered); do not present arbitrary prices as researched. Map alternative spending and switching costs.  
**Finance exercise:** Model example monthly recurring revenue, gross margin, customer acquisition cost, payback period, churn, and break-even using explicitly labelled assumptions.  
**Deliverables:** Pricing hypotheses; business model canvas/lean canvas; simple unit economics sheet; willingness-to-pay evidence.  
**Done when:** You can explain who pays, what triggers purchase, how revenue recurs, and what assumptions remain unproven.

#### Day 11 — CEO presentation: problem and opportunity review

**Mission:** Win alignment on the problem before selling a solution.  
**Work:** Prepare a 7–10 slide presentation: customer, problem, evidence, current alternatives, segment comparison, business impact, competitive landscape, risks, recommendation, and decisions requested.  
**Role-play:** CEO challenges sample size, segment choice, market size, and whether ScopeFlow is just another project tool. Defend with evidence and acknowledge gaps.  
**Deliverables:** Presentation deck; speaker notes; decision log; updated charter.  
**Done when:** CEO/board simulation approves further validation or sends you back to gather more evidence.

#### Day 12 — Map the future workflow and service blueprint

**Mission:** Design the problem-solving workflow before designing screens.  
**Work:** Map internal team actions, client actions, system states, notifications, documents, approval points, failure points, and manual workarounds from agreement to payment. Identify which handoffs matter most.  
**Deliverables:** To-be journey; service blueprint; state-transition diagrams for scope changes, milestones, invoices, and payments.  
**Done when:** Every state has an owner, transition trigger, and next action.

#### Day 13 — Prioritise the MVP and negotiate scope

**Mission:** Decide what not to build.  
**Work:** Create an opportunity backlog. Score by customer impact, frequency, strategic fit, confidence, effort, and risk. Use RICE as one comparison tool, not an automatic truth. Define P0/P1/later and a 30-day delivery forecast.  
**Scenario:** CEO asks for bank integration, automated payments, and a full accounting dashboard for the demo. Explain the risk and propose a smaller evidence-producing alternative.  
**Deliverables:** Prioritised roadmap; MVP scope; non-goals; capacity assumptions; trade-off record.  
**Done when:** The MVP can be explained in one workflow sentence and fits the available team capacity.

#### Day 14 — Flex day and strategy checkpoint

**Mission:** Catch up and confirm the product thesis.  
**Work:** Finish missing interviews, pricing research, competitor tests, or prioritisation. Revisit the problem statement and ICP.  
**CTO checkpoint:** Present the proposed MVP and ask for feasibility, data, integration, security, and delivery risks.  
**Deliverables:** Strategy v1; validated/invalidated assumption list; agreed MVP; risks and dependencies.  
**Done when:** Product and engineering agree on the first release boundary.

### Week 3 — Requirements, design, architecture, and core build

#### Day 15 — Write the PRD and acceptance criteria

**Mission:** Translate the chosen workflow into buildable requirements.  
**Work:** Write the PRD: problem, goals, non-goals, users, scenarios, workflow, functional requirements, business rules, permissions, analytics, edge cases, dependencies, risks, and release criteria. Create epics and stories in Jira.  
**Team interaction:** Engineer asks what happens when a client rejects a change, edits it, or approves an old version. Add explicit rules.  
**Deliverables:** PRD v1; Jira epics and stories; acceptance criteria; open questions.  
**Done when:** Engineering and QA can describe the expected behaviour without guessing.

#### Day 16 — Design the experience in Figma

**Mission:** Make the workflow understandable.  
**Work:** Design low-fidelity flows for owner dashboard, project page, baseline scope, change-request comparison, approval page, milestone acceptance, invoice/payment record, and client view. Include empty, loading, error, overdue, rejected, and permission-denied states.  
**Deliverables:** User flows; wireframes; clickable prototype; design decisions.  
**Done when:** A user can complete the core workflow in the prototype without verbal explanation.

#### Day 17 — Run usability tests and revise

**Mission:** Test behaviour, not whether users say they like the design.  
**Work:** Test the prototype with 3–5 target users if possible. Give them tasks: create a project, find an outstanding balance, submit a change, approve a milestone, and find the evidence behind a figure. Observe without coaching.  
**Scenario:** One user misunderstands “approved scope” and “approved change.” Decide whether to change language, hierarchy, or flow.  
**Deliverables:** Usability notes; severity-ranked friction list; revised prototype; design decisions.  
**Done when:** Critical task failures are addressed or explicitly accepted as known risks.

#### Day 18 — Technical architecture and data model

**Mission:** Understand how the system will work and where it can fail.  
**Work:** Create a system context diagram, data model, API outline, role/permission matrix, environment plan, security checklist, and integration assumptions. Decide what data must be structured versus stored as documents.  
**Technical learning:** Review browser/server boundary, REST endpoints, relational design, authentication, authorisation, row-level security, migrations, webhooks, idempotency, and audit events.  
**Deliverables:** Architecture decision record; ERD; API contract outline; threat/risk model; data handling plan.  
**Done when:** CTO can identify the main components, data boundaries, and delivery risks.

#### Day 19 — Build foundation and deploy a skeleton

**Mission:** Establish the real application pipeline.  
**Work:** Create Next.js TypeScript app, connect GitHub, set up Supabase development project, configure environment variables, build sign-in/workspace skeleton, add migrations and RLS, deploy a preview to Vercel.  
**Team interaction:** Engineer raises a database connection or auth issue. Reproduce it, create a bug ticket, agree owner and test.  
**Deliverables:** Running skeleton; README; environment setup; first deployment; auth/permission tests.  
**Done when:** A user can sign in to a development environment and data cannot be read across organisations in tests.

#### Day 20 — Build clients, projects, and baseline scope

**Mission:** Create the first real workflow data.  
**Work:** Implement client records, projects, scope items, baseline scope version, project status, and audit events. Add list/detail/create/edit flows. Build seed data for a realistic demo.  
**PM work:** Review the implementation against stories and update Jira; do not silently change requirements in chat.  
**Deliverables:** Working client/project/scope workflow; database migrations; QA test cases; updated backlog.  
**Done when:** A user can create a project with a versioned baseline scope and retrieve it securely.

#### Day 21 — Flex day and engineering review

**Mission:** Stabilise before adding more workflow.  
**Work:** Catch up on auth, RLS, project/scope build, design gaps, or tests. Review PRs, update technical debt and blocker list, test a fresh deployment.  
**CTO review:** Challenge data ownership, version history, access control, and whether any sensitive fields are exposed.  
**Deliverables:** Working build checkpoint; QA report; updated risks; next sprint plan.  
**Done when:** Core data foundation is stable enough to extend.

### Week 4 — Commercial workflow, AI, launch, and learning

#### Day 22 — Build change requests and approvals

**Mission:** Implement the central differentiation hypothesis.  
**Work:** Create a change request against a baseline scope; add proposed price/time impact; show affected items; support submit, approve, reject, request revision; preserve history; update current scope only after approval. Add client-specific permissions.  
**Scenario:** A client approves an older change request after a newer version has been created. Define expected behaviour and test it.  
**Deliverables:** Change request workflow; state machine; audit trail; acceptance and negative tests.  
**Done when:** No unapproved request can silently alter the approved scope or project financial totals.

#### Day 23 — Build milestones, invoices, and payment records

**Mission:** Make the financial status explainable.  
**Work:** Add milestones and acceptance, invoice records, payment records, invoice allocations, and receivables dashboard. All arithmetic is deterministic. Add a trace from invoice/payment back to project, milestone, and approved scope/change.  
**Finance learning:** Distinguish project value, approved changes, invoiced amount, collected amount, outstanding balance, overdue balance, and estimated margin. Do not label cash collected as recognised revenue without accounting rules.  
**Deliverables:** Working milestone/invoice/payment workflow; metric definitions; test data; reconciliation test cases.  
**Done when:** A user can explain every dashboard balance by drilling down to records.

#### Day 24 — QA, permissions, and beta release candidate

**Mission:** Prove the product is safe enough for controlled user testing.  
**Work:** Run functional, regression, API, permission, usability, accessibility, and negative testing. Test duplicated payments, partial payments, rejected changes, overdue invoices, deleted client access, old scope versions, and concurrent edits. Fix critical defects.  
**Release practice:** Prepare release notes, known limitations, support contact, rollback plan, and smoke tests.  
**Deliverables:** Test plan/results; bug triage; release checklist; beta candidate on Vercel.  
**Done when:** No critical tenant-isolation, wrong-balance, or approval-state defect remains open.

#### Day 25 — LLM fundamentals and structured AI feature

**Mission:** Learn where an LLM belongs in this workflow.  
**Work:** Compare at least two model configurations or providers on synthetic scope examples. Learn tokens, context limits, structured outputs, system prompts, model latency, cost, and tool calling. Build a server-side proof of concept that converts meeting notes into a draft structured scope.  
**PM decision:** Decide which fields require exact human confirmation. Define what the model must never invent.  
**Deliverables:** Model comparison; prompt/version record; structured output schema; 10 test cases; AI feature spec.  
**Done when:** The AI produces a reviewable draft and invalid/ambiguous inputs are handled safely.

#### Day 26 — Build a small RAG pipeline

**Mission:** Make project information retrievable with evidence.  
**Work:** Use synthetic proposal/scope/change documents. Extract text, preserve metadata, chunk by sections, create embeddings, store vectors, retrieve relevant chunks, and produce an answer with source references. Test keyword versus semantic or hybrid retrieval.  
**Security work:** Filter by organisation and project before retrieval; confirm a user cannot retrieve another tenant's content.  
**Deliverables:** Ingestion flow; chunk metadata schema; vector/retrieval configuration; source-linked answer UI; retrieval tests.  
**Done when:** A question can be answered from a permitted document with visible supporting evidence, or the system abstains.

#### Day 27 — Evaluate AI and create human-in-the-loop controls

**Mission:** Test whether the AI is useful and trustworthy.  
**Work:** Complete the 30-case evaluation set. Measure retrieval quality, classification quality, citation correctness, unsupported claims, abstention, correction rate, latency, and cost. Add prompt-injection and conflicting-version tests. Provide approve/edit/reject controls.  
**Scenario:** AI labels an out-of-scope request as included. The client relies on the response. Run an incident review: root cause, user impact, mitigation, monitoring, and release decision.  
**Deliverables:** AI evaluation report; failure taxonomy; prompt/model changes; guardrails; release recommendation.  
**Done when:** Known failure modes, limits, and human controls are documented; no claim of perfect accuracy.

#### Day 28 — Flex day and go-to-market readiness

**Mission:** Recover and prepare the product for actual users.  
**Work:** Catch up on build, AI, security, or QA. Finalise beta onboarding, analytics events, privacy copy, demo dataset, support process, and feedback form.  
**Sales lead checkpoint:** Challenge the value proposition and ask what measurable outcome a buyer receives in the first week.  
**Deliverables:** Beta onboarding pack; analytics plan; support and incident process; launch readiness list.  
**Done when:** A new beta user can understand the promise, access a demo workspace, complete the core task, and report a problem.

#### Day 29 — Market entry, sales, pricing, and launch campaign

**Mission:** Find the first users and make the offer understandable.  
**Work:** Build a simple landing page with ICP, problem, outcome, workflow screenshots, limitations, CTA, and contact form. Create a 90-second demo, discovery call script, objection handling sheet, pricing hypothesis, prospect list, and personalised outreach. Contact 5–10 qualified prospects or request feedback from people already interviewed.  
**Marketing learning:** Positioning, message-market fit, acquisition channels, lead qualification, conversion funnel, content, referrals, and trust signals.  
**Sales learning:** Discovery, demo, qualification, objection handling, next-step agreement, follow-up, and CRM hygiene.  
**Deliverables:** Landing page; demo; one-page sales brief; pricing test; prospect pipeline; outreach evidence.  
**Done when:** At least five relevant prospects have been approached or scheduled; do not count generic social likes as demand.

#### Day 30 — Beta launch, executive presentation, and portfolio review

**Mission:** Close the loop from discovery to delivery and decide what happens next.  
**Work:** Invite 3–5 beta users if available. Observe them completing the core workflow. Record task success, confusion, time, errors, and follow-up requests. Review product analytics and AI quality. Prepare a CEO/board presentation: problem evidence, product, architecture, release, demo, adoption, commercial learning, risks, and next roadmap. Complete your skills reassessment.  
**Final scenario:** CEO asks whether to scale marketing, add bank integrations, or improve the current workflow. Use user evidence, product metrics, technical risk, and business economics to recommend the next investment.  
**Deliverables:** Beta feedback report; launch metrics; final presentation; portfolio case study; 90-day next-step roadmap; skills scorecard.  
**Done when:** You can explain what was validated, what failed, what was shipped, what customers did, what the business learned, and what decision comes next.

---

# 7. Jira epics and starter backlog

Create these epics in Jira on Day 1 or Day 15. Keep ticket scope small enough to review and test.

| Epic | Outcome |
|---|---|
| EPIC-01 Workspace and access | Secure organisation, user, role, and client access |
| EPIC-02 Client and project records | Create and manage client projects |
| EPIC-03 Scope versioning | Preserve agreed baseline and revisions |
| EPIC-04 Change control | Record, review, approve, reject, and audit scope changes |
| EPIC-05 Milestone acceptance | Track delivery and client acceptance |
| EPIC-06 Receivables visibility | Link invoice records, payment records, and balances |
| EPIC-07 AI scope assistant | Draft/review scope with RAG evidence and human control |
| EPIC-08 Release, analytics, and growth | Instrument, deploy, support, and improve the product |

### Starter tickets

**SF-001 — Create organisation workspace**  
As a business owner, I want to create a workspace so my projects and records belong to my organisation.  
Acceptance criteria: organisation created once; creator becomes owner; workspace has unique ID; user only sees their permitted workspace; duplicate submission is safe.

**SF-002 — Enforce organisation-level data isolation**  
As a workspace user, I must not access another organisation's clients, projects, documents, invoices, or vectors.  
Acceptance criteria: database policies enforce tenant scope; API rejects cross-tenant IDs; automated negative tests cover read/update/delete; no tenant ID is trusted solely from browser input.

**SF-003 — Create a client and project**  
As a project manager, I want to create a client and project with dates, currency, and commercial value.  
Acceptance criteria: required fields validated; currency stored explicitly; project belongs to one organisation and client; activity event recorded.

**SF-004 — Save a versioned baseline scope**  
As a project manager, I want to save the agreed deliverables and amounts so future changes can be compared with the approved baseline.  
Acceptance criteria: first approved version is immutable; later changes create a new version; each item has description, amount or pricing rule, due date where relevant, and status.

**SF-005 — Submit a scope change request**  
As a team member, I want to propose a change with rationale and estimated fee/time impact.  
Acceptance criteria: request starts as draft; submission freezes the submitted version; current approved scope does not change; requester and timestamp are stored.

**SF-006 — Approve or reject a change**  
As an authorised client approver, I want to approve or reject a submitted change.  
Acceptance criteria: only the authorised contact can decide; decision and timestamp are recorded; approval creates a new approved scope version; rejection leaves the current scope unchanged; stale approvals are blocked or explicitly re-reviewed.

**SF-007 — Record milestone delivery and acceptance**  
As a project manager, I want to submit milestone evidence and receive a client decision.  
Acceptance criteria: status history is preserved; client can accept or request revision; acceptance can link to the agreed scope version and related change request.

**SF-008 — Record an invoice**  
As a finance user, I want to record an external invoice reference against approved work.  
Acceptance criteria: amount, currency, issue date, due date, status, and linked project/work are required; invoice number uniqueness is scoped; this record does not claim to issue a fiscal invoice.

**SF-009 — Record and allocate a payment**  
As a finance user, I want to record a received payment and allocate it to one or more invoices.  
Acceptance criteria: payment amount must be positive; allocation cannot exceed available unallocated payment or invoice balance; partial payments are supported; audit event created.

**SF-010 — Calculate project receivables**  
As an owner, I want to see invoiced, paid, outstanding, and overdue amounts.  
Acceptance criteria: all totals are calculated from database records; currency totals are not mixed; drill-down shows source records; tests cover partial, duplicate, voided, and overpayment cases.

**SF-011 — Upload project documents securely**  
As an authorised user, I want to attach project documents so the team can refer to the approved evidence.  
Acceptance criteria: allowed file types and size enforced; storage path is tenant/project scoped; client access is permissioned; signed URLs expire; deletion/retention behaviour documented.

**SF-012 — Retrieve project evidence using RAG**  
As a project manager, I want to ask a question about permitted project documents and see the supporting sources.  
Acceptance criteria: retrieval is filtered by organisation/project; answer includes source metadata; insufficient evidence produces abstention; prompt injection is tested; query and answer are logged without unnecessary sensitive content.

**SF-013 — Generate a scope-change assessment draft**  
As a project manager, I want AI to compare a new request with approved scope and identify relevant evidence.  
Acceptance criteria: structured output; possible statuses are constrained; every material claim has evidence or is marked unsupported; user must review before any scope state changes.

**SF-014 — Instrument core product events**  
As the product team, we need usage events to measure activation and task completion.  
Acceptance criteria: event naming documented; no invoice text, contract text, or sensitive personal data in analytics properties; events tested in staging.

**SF-015 — Prepare beta release and rollback**  
As the release owner, I need a controlled deployment.  
Acceptance criteria: smoke tests pass; known issues listed; environment secrets checked; previous release/rollback procedure documented; support channel ready.

---

# 8. Financial, commercial, and growth curriculum

The product sits near finance workflows. You need enough domain literacy to ask good questions and avoid misleading users, while recognising when a qualified accountant or legal professional is needed.

## 8.1 Financial concepts to learn

- Quote / proposal value versus contracted value.
- Approved change value versus proposed change value.
- Invoiced amount versus cash collected.
- Accounts receivable and ageing buckets.
- Partial payments, credit notes, write-offs, disputed invoices, and reconciliation concepts.
- Cash flow versus revenue and profit.
- Direct costs, contribution, gross margin, and project-level profitability assumptions.
- Days Sales Outstanding (DSO) as a portfolio-level measure, with its assumptions and limitations.
- Currency, exchange-rate exposure, and why mixed-currency totals must not be added without conversion rules.
- Subscription revenue, annual recurring revenue, monthly recurring revenue, churn, expansion, and contraction for ScopeFlow's own SaaS model.

## 8.2 SaaS business metrics

- MRR / ARR (only after defining recurring revenue correctly).
- Activation rate and time-to-value.
- Trial-to-paid conversion.
- Logo churn and revenue churn.
- Gross margin, including model/API and infrastructure cost.
- CAC, payback period, and lifetime value assumptions.
- Net revenue retention when expansion and contraction data exist.
- Support cost and onboarding effort per customer.

Do not invent benchmark values. Build a baseline from the beta, mark sample size, and distinguish actuals from assumptions.

## 8.3 Sales skills to practice

1. Prospect research and ICP qualification.
2. First-contact outreach that references a relevant business problem.
3. Discovery calls using open questions and recent examples.
4. Qualification: pain, urgency, buyer, budget, current solution, decision process.
5. Demo around the buyer's workflow, not a feature tour.
6. Objection handling and negotiation.
7. Clear next step, owner, and date.
8. Follow-up and CRM hygiene.
9. Customer onboarding and adoption review.

### Discovery call structure

- Context: “How do new client projects usually begin?”
- Workflow: “Walk me through the last project where the client requested extra work.”
- Evidence: “Where was the original scope and approval recorded?”
- Consequence: “What happened to time, price, delivery, or collection?”
- Current workaround: “What tools did you use? What was still manual?”
- Frequency: “How often does this happen?”
- Buyer: “Who owns this process and who would approve a tool?”
- Switching: “What would stop you changing the process?”
- Close: “Could we observe the workflow or test a prototype with you?”

Avoid asking “Would you use this?” as the main validation question. Past behaviour, current workarounds, time/money spent, and a real commitment to test or pay are stronger evidence.

## 8.4 Marketing skills to practice

- ICP-specific positioning and category framing.
- Problem-first landing-page copy.
- Value proposition and proof hierarchy.
- Acquisition channel hypotheses.
- Lead magnet or diagnostic content, if useful to the segment.
- Referral and partner channel ideas.
- Funnel measurement from visit → lead → qualified conversation → demo → trial → activation → paid.
- Launch messaging matched to actual product capability.

---

# 9. Stakeholder scenarios and PM pressure tests

The assistant should introduce these as new work arrives. Your job is to ask questions, choose a response, create artifacts, and explain the trade-off. Do not simply state what a PM “should do.”

| Trigger | Stakeholder pressure | Your required PM action |
|---|---|---|
| CEO promises bank integrations to a prospect | Scope expansion | Clarify the customer need, cost, risk, dependency, and smallest testable alternative; negotiate a decision |
| CTO says RLS and client portal permissions need another day | Deadline pressure | Reprioritise; do not remove tenant isolation to meet a demo date |
| Sales says a prospect needs accounting exports immediately | Deal pressure | Qualify the deal, determine whether export is repeatable demand, and define a scoped solution |
| Client disputes a change request | Relationship risk | Reconstruct evidence, show approved versions and decision history, avoid taking sides without facts |
| AI says a request is out of scope without evidence | AI quality incident | Stop/limit the feature, log the case, fix evaluation, add abstention and user review |
| Engineer says a ticket is ambiguous | Delivery friction | Run a refinement session and rewrite acceptance criteria and edge cases |
| Designer says users cannot understand the financial dashboard | Usability | Observe task failure, revisit language and hierarchy, test revised design |
| Beta user uploads sensitive financial documents | Data protection | Pause unsafe processing, check consent and storage/access controls, explain retention and deletion |
| Users create projects but never return | Retention risk | Interview activated and churned users, inspect task success, re-evaluate frequency and value |
| CEO wants to increase marketing spend | Growth pressure | Review activation, retention, conversion, customer fit, gross margin, and evidence of repeat value before scaling |
| Two major prospects request conflicting features | Prioritisation conflict | Compare segment fit, strategic value, recurrence, effort, risk, and opportunity cost; communicate what will not be built |
| A release creates incorrect outstanding balances | Financial integrity incident | Freeze affected workflows, identify scope, correct data, communicate, test regression, and document root cause |

### Negotiation framework

When negotiating with a stakeholder, state:

1. The goal they are trying to achieve.
2. The evidence you have.
3. The cost/risk of the requested solution.
4. Two or more options, including a smaller test.
5. Your recommendation and why.
6. The decision needed, owner, and date.

Record the outcome in the decision log and Jira. Do not let a verbal agreement create invisible scope.

---

# 10. Reminders, progress tracking, and skill development

The learning system must tell you what to do next. You should not start a session wondering what to study.

## 10.1 Daily routine

**Start (10–15 minutes)**

- Open the current numbered day in this plan.
- Review the day's mission and required outputs.
- Check Jira `Ready` and `In Progress` tickets.
- Post the daily Slack update.
- Choose one primary outcome; avoid starting unrelated work.

**Execution (2–3 hours)**

- Do the task, not passive watching.
- Use a short reference or documentation only when it unblocks the work.
- Capture evidence, decisions, and questions as you go.
- Ask the simulated teammate to review a concrete artifact.

**Close (10–15 minutes)**

- Update Jira statuses and attach links/screenshots.
- Add a decision or risk if one changed.
- Record what is done, not done, and the next physical action.
- Rate the relevant skill only when there is evidence.

## 10.2 Reminder schedule to activate at kickoff

Set reminders in the user's local time zone, **Africa/Addis_Ababa**:

- **Daily start reminder:** “Open ScopeFlow Day [current day]. Read the mission. Choose today's outcome. Update Jira.”
- **Daily close reminder:** “Update tickets, save today's artifact, log decisions, and write the next action.”
- **Weekly review reminder:** “Prepare the CEO review: shipped work, user evidence, metrics, risks, decisions, and next priorities.”
- **Missed-day recovery reminder:** “Do not skip the unfinished day. Resume the next incomplete task or use the next flex day.”

The actual reminder time should be chosen when the sprint begins. Do not schedule reminders before confirming the user's preferred start and close times.

## 10.3 Progress dashboard

Create a Notion database, spreadsheet, or Jira dashboard with these fields:

| Field | Example |
|---|---|
| Sprint day | Day 12 |
| Status | Not started / In progress / Blocked / Done |
| Main outcome | To-be service blueprint |
| Artifact link | Figma / Drive / Jira URL |
| Evidence | Interview, test, PR, analytics, demo |
| Skill practiced | Journey mapping, stakeholder alignment |
| Confidence (1–4) | 2 — needs prompts |
| Blocker | Need client-side approver interview |
| Next action | Recruit 2 more agency owners |
| Decision required | Which segment becomes beachhead? |

## 10.4 Skill scorecard

Score yourself at Day 1, Day 14, and Day 30.

- **0 — Not attempted:** No practical evidence.
- **1 — Guided:** Can do it with substantial examples and prompting.
- **2 — Developing:** Can perform the task with some gaps or review.
- **3 — Independent:** Can produce a sound result, explain trade-offs, and respond to feedback.
- **4 — Strong:** Can teach the method, handle ambiguity, and adapt it to new situations.

| Competency | Baseline | Day 14 | Day 30 | Evidence link |
|---|---:|---:|---:|---|
| Customer interviews and discovery | | | | |
| Research synthesis and problem framing | | | | |
| ICP, positioning, and strategy | | | | |
| Competitor and market analysis | | | | |
| Prioritisation and roadmap | | | | |
| PRD and requirements | | | | |
| User stories and acceptance criteria | | | | |
| UX flows and usability testing | | | | |
| Data modelling and architecture literacy | | | | |
| API/integration literacy | | | | |
| QA, release readiness, and incident handling | | | | |
| Analytics and experimentation | | | | |
| LLM fundamentals and model selection | | | | |
| RAG design and retrieval testing | | | | |
| AI evaluation and guardrails | | | | |
| Privacy, security, and responsible AI | | | | |
| Stakeholder communication and negotiation | | | | |
| Executive presentations and demos | | | | |
| Sales discovery and objection handling | | | | |
| Marketing, positioning, and acquisition | | | | |
| Pricing, unit economics, and revenue | | | | |
| Launch, onboarding, retention, and growth | | | | |

A score without an artifact is only a feeling. Add evidence links: interview guide, recording notes with consent, PRD, Jira tickets, Figma, code/PR, test report, AI eval, demo, sales calls, and analytics.

---

# 11. Portfolio package by Day 30

Your portfolio should show judgment and evidence, not just a screenshot of an app.

## Case study outline

1. **Context:** What the startup believed and what you were responsible for.
2. **Problem discovery:** Target users, interview approach, workflow evidence, and surprising findings.
3. **Market and competitor analysis:** Existing alternatives, what they do well, and the gap you tested.
4. **Product strategy:** ICP, job-to-be-done, positioning, business model, and non-goals.
5. **Prioritisation:** What made the MVP, what was rejected, and why.
6. **Product design:** User journeys, prototypes, usability findings, and changes.
7. **Technical product decisions:** Architecture, data model, APIs, access control, integrations, and trade-offs.
8. **AI product decisions:** Why AI was used, why deterministic logic was used elsewhere, RAG pipeline, evaluation set, quality limits, and human review.
9. **Delivery:** Jira epics, stories, acceptance criteria, release plan, QA, and deployment.
10. **Go-to-market:** Positioning, landing page, pricing hypothesis, sales/demo process, and outreach.
11. **Outcomes:** Actual user behaviour and results, with sample sizes and limitations.
12. **What changed:** Failed assumptions, bugs, AI failures, and product decisions changed by evidence.
13. **Next 90 days:** The highest-value opportunities and risks.

## Evidence to capture throughout

- Redacted interview notes and consent, not private customer documents.
- Competitor teardown screenshots and dated notes.
- Opportunity tree and decision log.
- PRD and Jira backlog.
- Figma prototype and usability findings.
- Architecture diagram and data model.
- GitHub commits and pull requests.
- Deployed application URL and release notes.
- QA report and bug triage.
- AI evaluation set and results, using synthetic or permitted data.
- Product analytics screenshots with sample size and time range.
- Landing page, pitch deck, demo video, sales script, and outreach log.
- Reflection on what you would do differently.

Never publish customer names, contracts, financial documents, personal data, or confidential company material without clear permission.

---

# 12. Post-sprint: a realistic 90-day continuation

A 30-day beta is the start of learning, not the end. If real customers use the product, the next 90 days should focus on evidence-led iteration.

| Period | Focus | Potential outcomes |
|---|---|---|
| Days 31–45 | Beta learning | Observe usage, fix blockers, measure time-to-value, interview activated and inactive users |
| Days 46–60 | Retention and workflow depth | Improve change approval and receivables workflow; evaluate accounting exports/integrations requested by multiple customers |
| Days 61–75 | Commercial validation | Test pricing, onboarding, sales conversion, willingness to pay, customer support effort, and channel economics |
| Days 76–90 | Scale decision | Decide whether to deepen the segment, change ICP, expand integrations, or stop/pivot based on evidence |

### Scale / pivot / stop criteria

Do not set arbitrary success thresholds before user research. Establish a baseline and agree thresholds after the first beta cohort. At minimum, review:

- Are target users repeatedly completing the core workflow?
- Does the product reduce a measurable manual burden or improve decision visibility?
- Are clients willing to use the approval portal?
- Do users trust the records and understand the source of each balance?
- Is there willingness to pay from the economic buyer?
- Can the team support customers at a sustainable cost?
- Does AI improve task success enough to justify cost and risk?

---

# 13. Rules of engagement for the learning simulation

Use these rules every time you work with the assistant as your simulated startup team.

1. **No passive lessons as the main activity.** Every concept should result in a work product, decision, test, or review.
2. **One role at a time.** Ask the assistant to act as CEO, CTO, designer, engineer, QA, finance advisor, or sales lead when you need a specific challenge.
3. **No invented customer evidence.** Simulations can help rehearse interviews, but actual customer findings must come from real conversations.
4. **Challenge the user's first answer.** The assistant should identify assumptions, ask why, surface trade-offs, and request evidence before approving major decisions.
5. **Use realistic constraints.** Limited time, budget, engineering capacity, data quality, dependencies, and competing stakeholder requests are part of the exercise.
6. **Make decisions explicit.** Capture the decision, rationale, alternatives, owner, date, and reversal condition.
7. **Show the work.** Present actual Jira tickets, Slack messages, Figma links, API contracts, test cases, demos, and reports for review.
8. **Separate fact from hypothesis.** Mark statements as `evidence`, `assumption`, `decision`, or `open question`.
9. **No unsafe financial automation.** No money movement, bank credentials, payment initiation, or unapproved financial messages in the beta.
10. **Do not polish the portfolio at the expense of the product.** Capture evidence as you work; write the case study after the product and user testing exist.

## Standard instruction to start a daily session

Copy this into the conversation at the start of each session:

```text
We are running the ScopeFlow founding PM sprint.
Current sprint day: Day __.
Review the 30-day plan and the previous day's status.
Act as the relevant simulated team members for today's assignment.
Give me the exact mission, constraints, scenario, tools to use, deliverables, and definition of done.
Do not do the work for me. Challenge my decisions and review my artifacts.
Keep simulated customer evidence separate from real customer research.
At the end, update the progress tracker and tell me the next physical action.
```

## Standard end-of-day review

```text
SCOPEFLOW END-OF-DAY REVIEW — Day __
1. What did I complete? Link the artifact.
2. What evidence did I collect?
3. What decision did I make and why?
4. What did I get wrong or change?
5. Which Jira tickets moved and why?
6. What is blocked, by whom, and what is the next action?
7. Which skills did I practice? Score only with evidence.
8. What is the first action for the next session?
```

---

# 14. Research and technical references

These links are starting points for investigation. Product capabilities and prices change; re-check them during the competitor teardown and record the date. Do not treat marketing copy as proof of product quality.

## Competitors and market alternatives

- [HoneyBook features and FAQs](https://www.honeybook.com/faqs) — client workflow, projects, invoices, payments, proposals, contracts, and automations.
- [Bonsai](https://www.hellobonsai.com/software/freelancing) — proposals, contracts, invoices, CRM, and client portal.
- [Bonsai client portal](https://www.hellobonsai.com/client-portal) — project and client collaboration.
- [Productive agency profitability](https://productive.io/profitability/) — budgets, project profitability, utilization, and agency operations.
- [Meda](https://www.meda.et/aa/) — Ethiopian business management, invoicing, accounting, inventory, and local workflows.
- [LeHisab](https://lehisab.com/) — Ethiopian e-invoicing, accounting, payment and business-management functions.
- [Deresegn](https://deresegn.et/) — Ethiopian digital receipt and invoice management.
- [Ghion Financial](https://ghion.financial/) — payment and business finance infrastructure; investigate as an ecosystem/partner reference, not necessarily a direct competitor.

## Privacy and responsible data handling

- [Ethiopian Ministry of Justice — Personal Data Protection Proclamation No. 1321/2024](https://justice.gov.et/en/law/personal-data-protection-proclamation/). Review with qualified counsel before processing live customer data.

## Build stack and AI architecture

- [Vercel documentation](https://vercel.com/docs) — deployments, environment variables, integrations, and hosting.
- [Supabase AI and vector documentation](https://supabase.com/docs/guides/ai) — Postgres, pgvector, embeddings, semantic and hybrid search.
- [Supabase: vector search with Next.js and OpenAI](https://supabase.com/docs/guides/ai/examples/nextjs-vector-search) — a practical RAG implementation reference.
- [Supabase: Next.js on Vercel](https://supabase.com/kb/faqs/database/nextjs-on-vercel) — connection guidance for this deployment pattern.

---

# Final commitment

At the end of each day, the product should be more understood, more usable, more reliable, or more commercially validated than it was before. If the only output is a set of notes, the day is not complete.

**Your job is not to prove that the original ScopeFlow idea was right. Your job is to discover what customers need, make responsible decisions, and build the most valuable product the evidence justifies.**
