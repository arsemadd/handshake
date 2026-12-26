# Problem hypothesis and assumptions register

Source of truth for discovery guesses. Update status only with evidence.  
Simulated answers from me **do not** change status to `supported` in the real market. Mark those `simulated-only`.

Status: `untested` | `simulated-only` | `supported` | `contradicted` | `replaced`

## Problem hypothesis (one sentence)

Small project firms lose time or money because agreed scope, changes, delivery, invoices, and payments do not live in one trail.

This is **A01**. It is not known.

## PM’s list (from Day 1) — cleaned

### Treated as known (company facts / limits — not market facts)

| ID | Statement | Note |
|---|---|---|
| K01 | We are building a product currently named Handshake | OK |
| K04 | The PM’s job this sprint is to test the hypothesis and ship a narrow beta | OK |
| K05 | We will not process payments, issue tax invoices, or replace accounting | Decision, not research |
| K06 | No real customer outreach this sprint | Decision |

### Moved out of Known (you had these as facts)

| ID | Statement | Put here instead | Why |
|---|---|---|---|
| K02 | The customer is small agencies | **A02** | Direction, not proof this is the right beachhead |
| K03 | Small agencies lose money between agreement and payment | **A01** | CEO belief |

### Assumptions to test

| ID | Assumption | Risk type | Why it matters | How we test (this sprint) | Status |
|---|---|---|---|---|---|
| A01 | They lose money or time between agreement and payment | Value | If false, no product | Simulated last-project stories | simulated-only (S01/S02/S03 each in different ways) |
| A02 | Small digital/creative/software agencies, ~3–20 people, are the first segment | Strategy | Wrong beachhead wastes the build | Compare 3 simulated segments | simulated-only lean-in; solo consultants deprioritised |
| A03 | It happens often enough to care | Value | Rare pain ≠ product | Ask “last time” and “how often” | simulated-only partial (S01 monthly; S03 short delays common) |
| A04 | The amount hurts relative to their size | Value | Tiny leaks may be ignored | Ask what it cost on a real job | simulated-only partial (S01 Habesha; S02 delay; S03 savings/freelancer) |
| A05 | Work is done that never gets invoiced | Value | Different from unpaid invoices | Walk last project: work vs invoice | simulated-only (S01 strong; S02 likely; S03 contradicted) |
| A06 | Unpaid invoices are a different problem (client won’t pay a clear bill) | Value | Wrong problem → wrong product | Separate “unclear bill” vs “won’t pay” | simulated-only support (S03); keep out of P0 centre |
| A07 | The trail is split across tools, and that split causes the leak | Value | Maybe the cause is contracts or clients, not tools | Workflow reconstruction | simulated-only partial (S01/S02); S03 split ≠ cause |
| A08 | People copy data by hand between contract, tasks, invoice, accounting | Usability / Value | Supports a connected trail | Ask where each fact lives | simulated-only partial (S01 Excel→accountant; S02 forward to Tigist) |
| A09 | The owner will pay for software if the trail is visible | Viability | No pay → no business | Ask what they already spend; not “would you buy?” | untested (conditions from S01; barrier from S02 Yonas; none from S03) |
| A10 | A client will approve changes in a portal | Usability | Core workflow dies without them | Simulated client on Day 9–10 | untested |
| A11 | Current tools leave this gap | Market | If HoneyBook already does it, we copy | Day 3 teardown | simulated-only / weak — HB strong on formal path; informal chat→bill and Bonsai change-order still unverified; LeHisab is complement not competitor |
| A12 | AI that reads scope is useful and safe enough | AI Quality | Week 3 only, after the manual flow | Eval set; human must approve | untested |

### Unknowns (good questions — keep asking these)

You wrote strong unknowns. These stay the research agenda:

1. Do they actually lose money between agreement and payment?
2. What “lose money” means: unbilled, unpaid, dispute, undercharge, discount, collection cost?
3. One problem or many?
4. Who has none of this, and why?
5. Cause: process, client, contract, or tools?
6. Which firm types and sizes?
7. Does billing model (fixed / milestone / retainer) change it?
8. Who feels it vs who pays for a tool?
9. What they use today, and what still happens on paper/chat?
10. What they already spend to cope?

## Extra risks you did not list (new product)

| ID | Assumption | Category | Test |
|---|---|---|---|
| A13 | We can explain the product in one sentence a buyer understands | Go-to-market | Your slogan test today; landing page week 4 |
| A14 | We can reach buyers without a sales team | Go-to-market | Practice only this sprint |
| A15 | A 30-day team can ship the trail without becoming accounting software | Feasibility / Team | Calendar + scope list |
| A16 | Users will not blindly trust AI on money | Ethics / AI Trust | Human approval required |
| A17 | Ethiopia data rules will not block a beta with synthetic data | Viability | Synthetic data only until legal review |
