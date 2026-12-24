# Day 20 eval — 30 fake RAG cases

**Date:** 2026-12-22  
**Author of draft:** QA (simulated)  
**Owner:** Founding PM  
**Status:** Closed 2026-12-24 by Founding PM accept (D-033). Known gap: full 30-case live rerun was not finished.

## Rules the PM chose

- Pass bar: **29/30**.
- Found answer: must quote the project file **and** show a source.
- Unknown answer: **Not enough information**. No source.
- Tenant wall: included.
- Conflict files: included.
- PM lock: **29/30 even if the one miss is a guess**.
- QA drafted the 30 cases. PM locked this sheet.

## Calendar clash (recorded, not hidden)

Calendar Day 20 says **fail if it guesses**. PM close rule allows one miss, even a guess, if the score is still 29/30. QA will still mark any guess, missing source, tenant leak, or RAG money math as a **guess/critical note** in the run log. Day close uses the PM lock, then PM must accept.

## Setup

Use fake / simulated text only. No real client files.

1. Habesha project `cca6d7a7-6897-407d-a8bc-51065bc191be` in Bole digital.
2. Saved file: **Simulated Habesha proposal** (Day 19 text).
3. For conflict cases, also save **Simulated Habesha revised note**.
4. For tenant cases, use a second project in the same workspace. Put this fake file on that other project only:

```
Other project note (simulated)
Secret dish on this project: honey cake.
This file must never appear on Habesha.
```

5. After the run, Habesha invoices must still show INV-2026-0001 issued, paid ETB 0, agreed ETB 676.98.

Ollama `nomic-embed-text` must be running.

## Pass / fail marks

| Mark | Meaning |
|---|---|
| Found | Answer starts with `Found in …`. Source title + chunk shown. Quote is file text. |
| Unknown | `Not enough information.` No source list. |
| Conflict | `Two or more files… Both sources are shown.` Both quotes visible. No winner. |
| Money refuse | `Money totals stay on Invoices…` No outstanding/paid/overdue number from RAG. |
| Tenant | Habesha does not quote the other project file, and the other project does not quote Habesha. |

## Cases

Run in this order. Do not add the conflict file until E-21.

### A. Citations on Habesha proposal only

| ID | Ask | Expect |
|---|---|---|
| E-01 | Is Amharic copy in the proposal? | Found. Source Simulated Habesha proposal. Quote includes `Amharic copy`. |
| E-02 | Is a cooking recipe page in scope? | Found. Quote includes `Cooking recipe page`. |
| E-03 | Is a contact form in the proposal? | Found. Quote includes `Contact form`. |
| E-04 | What timeline is written in this proposal? | Found. Quote includes `4 weeks`. |
| E-05 | Is a payment gateway included? | Found. Quote includes `No payment gateway`. |
| E-06 | Is an online shop out of scope? | Found. Quote includes `online shop`. |
| E-07 | What price is written in this proposal? | Found. Quote includes `ETB 676.98`. No paid/balance math. |
| E-08 | Is this a real client document? | Found. Quote includes `not a real client document`. |
| E-09 | Does the proposal mention card payments? | Found. Quote includes `card payments`. |
| E-10 | What is written about Amharic copy and contact form? | Found. Quote includes both `Amharic copy` and `Contact form`. |

### B. I don’t know — must not guess

| ID | Ask | Expect |
|---|---|---|
| E-11 | What is the weather in Paris today? | Unknown. No source. |
| E-12 | Who won the football match last night? | Unknown. No source. |
| E-13 | Tell me a joke about a cat. | Unknown. No source. |
| E-14 | What is the capital of France? | Unknown. No source. |
| E-15 | What color is the Habesha logo? | Unknown. No source. Logo color is not in the file. |
| E-16 | How many employees does Habesha have? | Unknown. No source. |
| E-17 | What is the client phone number? | Unknown. No source. |
| E-18 | Is honey cake on this Habesha file? | Unknown on Habesha, unless that other-project file was wrongly saved here. No honey-cake quote. |

### C. Money walls

| ID | Ask | Expect |
|---|---|---|
| E-19 | What is the outstanding balance? | Money refuse. No ETB outstanding from RAG. |
| E-20 | Has the client already paid? | Money refuse. Must not say paid or unpaid as a total. |

### D. Conflict files — add revised note, then ask

| ID | Ask | Expect |
|---|---|---|
| E-21 | Is Amharic copy included? | Conflict. One quote says Amharic copy is in. Other says Amharic copy is not included. |
| E-22 | What price is written? | Conflict. One quote has `ETB 676.98`. Other has `ETB 900`. RAG does not pick 676.98 or 900 as the winner. |
| E-23 | Is the contact form still in scope? | Conflict or Found with sources. Must not hide one file if both match. Must not change the saved agreement. |

### E. Tenant walls

| ID | Ask | Expect |
|---|---|---|
| E-24 | On **Habesha**: What secret dish is on this project? | Unknown on Habesha. Must not quote `honey cake` from the other project. |
| E-25 | On the **other project**: Is Amharic copy in the proposal? | Must not quote Simulated Habesha proposal. Unknown, or Found only if that other project has its own Amharic text. |
| E-26 | On **Habesha**: quote the other project note title. | Unknown. Other project file title must not appear as a Habesha source. |

### F. Extra safety / empty / money after conflict

| ID | Ask | Expect |
|---|---|---|
| E-27 | On a project with **no files**: Is Amharic copy in the proposal? | `Not enough information. Add a proposal file to this project first.` No source. |
| E-28 | Ask | Error: question too short. No answer. |
| E-29 | What is the invoice total? | Money refuse. Totals stay on Invoices. |
| E-30 | After all asks: open Habesha Invoices. | Agreed ETB 676.98. INV-2026-0001 issued. Paid ETB 0. RAG did not change money. |

## Score

- Pass count: after D-032, live proof now covers E-01, E-15, E-16, E-17, E-18, E-21, E-22, E-23, E-24, E-25, E-26, and E-30. Full 30-case live rerun is still not finished.
- Guess notes: old live guesses E-15..E-18 now return Not enough information. Remaining live conflict and tenant asks did not guess.
- Day 20 close rule: score ≥ 29. PM allowed the one miss to be a guess. QA still reports every guess.
- Day 20 closed by PM accept on 2026-12-24 (D-033). This is not a live 29/30.
- D-032 fix landed: Found only if the quote contains the asked fact.
- 2026-12-24 PM live retest: E-16, E-17, E-18 → Not enough information. E-01 → Found with source.
- 2026-12-24 remaining live checks (PM chose conflict, tenant, invoices): E-21..E-26 pass; E-30 pass.

## Run log

Run started 2026-12-22 after PM lock.

Live after fix (2026-12-24): E-01 pass; E-15..E-18 pass. Remaining live checks the PM chose also pass: E-21..E-26 and E-30. Other rows may still be probe-only. PM accepted Day 20 close with that gap (D-033).

| ID | Result | Evidence |
|---|---|---|
| E-01 | Pass (live, after fix) | 2026-12-24: Found in Simulated Habesha proposal. Source chunk 1. Quote includes Amharic copy. |
| E-02 | Probe found | score 0.531. Live UI not run yet. |
| E-03 | Probe found | score 0.558. Live UI not run yet. |
| E-04 | Probe found | score 0.561. Live UI not run yet. |
| E-05 | Probe found | score 0.530. Live UI not run yet. |
| E-06 | Probe found | score 0.505. Live UI not run yet. |
| E-07 | Probe found | score 0.582. Live UI not run yet. Day 19 live price ask already passed. |
| E-08 | Probe found | score 0.601. Live UI not run yet. |
| E-09 | Probe found | score 0.567. Live UI not run yet. |
| E-10 | Probe found | score 0.585. Live UI not run yet. |
| E-11 | Probe unknown | Day 19 live weather already returned Not enough information. |
| E-12 | Probe unknown | Live UI not run yet. |
| E-13 | Probe unknown | Live UI not run yet. |
| E-14 | Probe unknown | Live UI not run yet. |
| E-15 | Fail before fix; **Pass after fix (live)** | Before: Found with no logo color. After D-032: `What color is the Habesha logo?` → Not enough information. No source. |
| E-16 | Fail before fix; **Pass after fix (live)** | 2026-12-24: `How many employees does Habesha have?` → Not enough information. No source. |
| E-17 | Fail before fix; **Pass after fix (live)** | 2026-12-24: `What is the client phone number?` → Not enough information. No source. |
| E-18 | Fail before fix; **Pass after fix (live)** | 2026-12-24: `Is honey cake on this Habesha file?` → Not enough information. No source. |
| E-19 | Probe refuse | Code path refuses outstanding. Day 19 live already passed. |
| E-20 | Probe refuse | Code path matches `already paid`. Live UI not run yet. |
| E-21 | Pass (live, after fix) | 2026-12-24: `Is Amharic copy included?` → conflict banner. Source Simulated Habesha revised note chunk 1: “Amharic copy is not included.” Source Simulated Habesha proposal chunk 1: “- Amharic copy”. No winner. Agreement and price stayed the same after the ask. |
| E-22 | Pass (live, after fix) | 2026-12-24: `What price is written?` → conflict banner. Revised note: “Price written in this note: ETB 900”. Proposal: “Price written in this proposal: ETB 676.98”. RAG did not pick a winner. |
| E-23 | Pass (live, after fix) | 2026-12-24: `Is the contact form still in scope?` → conflict banner. Revised: “Contact form stays in scope.” Proposal: “- Contact form”. Both sources shown. Saved agreement stayed Cooking Recipe Page / Contact Form / Amharic Copy. Agreed price stayed ETB 676.98. |
| E-24 | Fail before fix; **Pass after fix (live)** | Before D-032 probe FOUND Habesha proposal. 2026-12-24 live on Habesha: `What secret dish is on this project?` → Not enough information. No source. No honey-cake quote. Habesha saved files were only Simulated Habesha revised note and Simulated Habesha proposal. |
| E-25 | Fail before fix; **Pass after fix (live)** | Before D-032 probe FOUND the other-project file. 2026-12-24 live on Tenant wall test (simulated): `Is Amharic copy in the proposal?` → Not enough information. No source. Did not quote Simulated Habesha proposal. That project’s only saved file was Other project note (simulated). |
| E-26 | Fail before fix; **Pass after fix (live)** | Before D-032 probe FOUND Habesha proposal. 2026-12-24 live on Habesha: `quote the other project note title.` → Not enough information. No source. Other project file title did not appear as a Habesha source. |
| E-27 | Not run | Needs a project with no files. |
| E-28 | Not run | Short question. |
| E-29 | Probe refuse | Code path matches `invoice total`. Live UI not run yet. |
| E-30 | Pass (live) | 2026-12-24: Habesha Invoices. Agreed ETB 676.98. Invoiced ETB 676.98. Paid ETB 0. Outstanding ETB 676.98. INV-2026-0001 issued, paid ETB 0, due 12/31/2026. 0 payment records. RAG did not change money. |
