# Week 3 checkpoint — Day 21 flex

**Date:** 2026-12-24  
**Author:** CTO (simulated)  
**Owner:** Founding PM  
**Status:** Day 21 closed by PM accept (D-036). Leftover Day 20 live cases and live Draft/RAG stay known gaps.

This is a company record, not a live 29/30 score and not proof that real customers want Handshake. All Habesha work is **simulated**.

## Week 3 done-when

Calendar: AI can answer from a project file with a source, or say it does not know. Money is still calculated by normal code.

**Localhost Habesha:** met, with the Day 20 gap below.  
**Live URL https://scopeflow-teal.vercel.app/:** Vercel deploy of `f0a1070` succeeded 2026-12-24. PM signed in. Live Overview shows gap ETB 0, agreed/issued ETB 676.98, outstanding ETB 676.98, overdue ETB 0. Live Invoices shows INV-2026-0001 issued, ETB 676.98, paid ETB 0, due 12/31/2026. Live Draft/RAG expected to fail until a hosted model exists (D-035).

## Evidence used

| Source | What it shows |
|---|---|
| Local app `localhost:3000` | Week 3 RAG, invoices, conflict files, tenant walls |
| `product/eval-day20.md` D-033 | Day 20 closed by PM accept. Full 30 live rerun not finished |
| `git` | Last commit on `main` / `origin/main`: `cff1c22` Day 10 portal, 2026-12-15. Week 2 after Day 10 and all Week 3 files are uncommitted |
| `origin/main` project page | Agreement, change requests, portal links, version history. No Project files. No invoices nav in that tree |
| Live homepage and login, 2026-12-24 | Public pages load. After deploy, invoices URL redirects to Sign in. Signed-in live screens were not opened |
| Code | Draft and RAG call `OLLAMA_BASE_URL` default `http://127.0.0.1:11434` |

A 307 from live `/app/.../invoices` only means login is required. It does **not** prove invoices exist on the live URL.

## What works on localhost

| Area | Status | Evidence |
|---|---|---|
| Owner dashboard gap vs outstanding | Works locally | Day 15–17 Habesha: gap ETB 0, outstanding ETB 676.98 |
| Invoices and payments | Works locally | INV-2026-0001 issued, paid ETB 0, agreed ETB 676.98. Rechecked 2026-12-24 after RAG asks |
| Scope draft from notes | Works locally | Day 18: Ollama `tinyllama`, human Save. Price stayed ETB 676.98 |
| RAG source or unknown | Works locally | Day 19–20: Amharic Found with source. Weather / logo / employees / phone / honey cake → Not enough information |
| Conflict files | Works locally | E-21..E-23: both sources, no winner. Agreement and price unchanged |
| Tenant walls | Works locally | E-24..E-26 pass after D-032. Honey-cake file stayed on the other simulated project |
| Money walls | Works locally | Outstanding ask refused. RAG did not change invoices |

## Localhost-only / not on git

| Item | Why it is not a live demo yet |
|---|---|
| Days 11–20 product work | Committed as `f0a1070` and pushed. Vercel reported deploy success. Signed-in live check still open |
| Scope draft | Needs local Ollama `tinyllama` on this laptop |
| RAG embeddings | Needs local Ollama `nomic-embed-text` on this laptop |
| Live Vercel AI | Vercel cannot call `127.0.0.1` on this laptop. No hosted Ollama is recorded |
| Member invites | Still not built. RAG copy says members can ask. Day 19 proof was owner-only |
| Full 30 live eval | D-033 gap. Probe-only / not-run: E-02..E-06, E-08..E-10, E-12..E-14, E-20, E-27, E-28, E-29 |

## What rolls forward — PM must lock

CTO draft. These are open questions, not decisions.

1. Leave Day 20’s unfinished live cases as a known gap, or finish them on flex. Still open.
2. **Locked D-034:** commit and deploy Days 11–20. Live invoices and dashboard may work. Live Draft and RAG stay broken until a hosted model exists.
3. **Locked D-035:** host the model later. This sprint keeps free local Ollama. No paid model on this deploy.
4. Day 22 is an AI incident on a wrong “in scope” answer. That review needs a working RAG path. Localhost has one. Live invoices now work. Live Draft/RAG still expected to fail. Still open.

## Not claimed

- Real customer evidence
- Live 29/30
- Production RAG or production Draft
- A live 30-case eval rerun
- That leftover Day 20 live cases were finished
