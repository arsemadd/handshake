# Problem Statement: agreement to cash (draft)

Status: **hypothesis**. Evidence strength: **weak** (founder belief only). Not validated.  
Date: 2026-11-30  
Author: Founding PM, reviewed by CEO

## This is not the problem

These are **product slogans**. They describe a solution. They do not describe a user’s pain.

- “Manage client work from agreement to invoice.”
- “From client agreement to invoice, all in one workflow.”

A problem statement must still make sense if ScopeFlow does not exist.

## Problem statement (working) — PM v1, 30 Nov, accepted with nits

Small agencies may struggle to keep a clear view of what they agreed to deliver, what work changed or was completed, and what they should bill. As a result, billable work may go unrecorded, invoices may be late or wrong, and teams may spend extra time fixing mismatches.

**Still a hypothesis.** Word “may” is correct. No product name in the sentence. Good.

**Nits (do not ignore):**

- Name the **role**, not only “small agencies” — owner vs project lead vs finance may not share the same pain.
- “Following up on payments” can be a **different** problem (client has no money, bill was clear). Keep it separate from “we cannot see what to bill.”
- No evidence yet. Do not present this as research.

## User segment

- **Who (hypothesis):** Small project firms. Not “all small businesses.”
- **Buyer vs user:** Owner may pay. Project/account person may feel the daily pain. Finance may feel invoice chaos. Client approves.
- **Size:** Guess only — about 3–20 people. Not a fact.
- **How we know:** CEO direction. Not research.

## Current behavior

- What they do today: **unknown**. Guess: contracts in docs, changes in WhatsApp/email, tasks in a PM tool, invoices in accounting.
- Workarounds: **unknown**. Guess: spreadsheets, memory, chasing in chat.
- Tools: HoneyBook, Bonsai, Productive, Meda, LeHisab, spreadsheets — to inspect on Day 3. Not proof of a gap.

## Pain points (all untested)

1. Work is done that was never approved as a paid change.
2. Approved extra work is never invoiced.
3. Client delays payment because the bill does not match “what we agreed.”
4. Reconstructing the story takes hours.

These may be **one problem** or **four different problems**. That is an unknown.

## Business impact

- **User impact:** unknown money, unknown hours, unknown how often.
- **ScopeFlow impact:** if the pain is rare or already solved, we should not build this.
- Do not write “agencies lose money” as a number. We have no number.

## Evidence

| Evidence | Source | Strength |
|---|---|---|
| Founder says agencies lose money between agreement and payment | CEO | Weak |
| Existing tools cover parts of the workflow | Public product pages | Moderate that alternatives exist; weak that they fail |
| Simulated interviews | Day 2+ (me playing customers) | Practice only — not market proof |
| Real interviews | None this sprint | None |

## Root cause (5 Whys) — still a guess

1. Why might an agency get paid less than the work done? → Invoice does not match the work. (`assumption`)
2. Why? → Extra work or changes never made it onto the invoice. (`assumption`)
3. Why? → The approved change lived in chat, not next to the scope. (`assumption`)
4. Why? → No one source of “agreed / changed / delivered / billed.” (`assumption`)
5. Why? → Tools are split by job (proposal, tasks, accounting), not by the money trail. (`assumption`)

**Root cause is not proven.** If interviews show the real pain is “clients are slow to pay even when the bill is clear,” this chain is wrong.

## Success criteria (for the *problem*, not the app)

We will treat the problem as real enough to keep building only if simulated (and later real) stories show:

- a recent project where scope, change, delivery, and payment did not line up
- a cost in time or money the person can describe
- a workaround they already use
- the owner or operator cares enough to change how they work

## What this is not

- Not “help agencies manage projects.”
- Not “replace accounting or e-invoicing.”
- Not “all in one tool for everything.”
- Not unpaid invoices caused only by client cash-flow, if the bill itself is clear.
