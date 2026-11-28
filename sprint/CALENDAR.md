# Working calendar (simple)

This is the calendar we follow. The long plan is background reading. If the two clash, use this file.

**Hours:** 10:00 start → 16:00 close (Africa/Addis_Ababa)  
**How long:** about 2.5–4 hours of real work inside that window  
**Start date:** Monday 30 November 2026  
**Rule:** if a day is not finished, it moves to the next day. We do not skip.

We do two jobs every day: **think like a PM**, and **build the app together**.

We will **not** message real people. I will play customers, buyers, and clients. That is practice, not proof that the market wants this.

---

## Why we changed the original plan

The old plan left most building for week 3–4. Then week 4 also had AI, test, deploy, marketing, and pricing. That is too much.

New shape:

- **Week 1:** learn the problem (with me as customers) + put a live app on the internet
- **Week 2:** build the core product (scope, changes, approvals)
- **Week 3:** money screens + AI (RAG, tests, safety)
- **Week 4:** harden, price, sell, market, launch demo

Deploy happens in **week 1**, not week 4. Week 4 is for making it better and learning how to sell it.

---

## Week 1 — Understand + get the app live

| Day | Date | What you do | What we build |
|---|---|---|---|
| 1 | Mon 30 Nov | Join the company. Write the charter. Score your skills. | Create the Next.js app, GitHub, Supabase, first Vercel page |
| 2 | Tue 1 Dec | I play 3 customers. You write the problem, jobs, and who it is for | App shell: sign in, one workspace |
| 3 | Wed 2 Dec | Look at real products (HoneyBook, Bonsai, and others). No talking to people | Clients + projects screens |
| 4 | Thu 3 Dec | Write a short PRD for the first workflow. Cut scope. | Baseline scope (what the client agreed) |
| 5 | Fri 4 Dec | CEO meeting: why this product, what we will not build | Scope version history |
| 6 | Sat 5 Dec | Pricing first look (practice). You choose a simple price idea | Polish week 1 flow + tests |
| 7 | Sun 6 Dec | **Flex.** Catch up. Do not start new work if you are behind | Catch up |

**Week 1 done when:** a user can sign in, create a client and a project, and save an agreed scope — on a live Vercel URL.

---

## Week 2 — The product people would actually use

| Day | What you do | What we build |
|---|---|---|
| 8 | User stories + “done” checks for change requests | Change request create/submit |
| 9 | I play a difficult client. You decide the rules | Approve / reject / ask to revise |
| 10 | Permissions: what the client can see | Client view + approval page |
| 11 | CEO wants bank payments. You negotiate a smaller yes | Block unapproved changes from changing totals |
| 12 | Journey: agree → change → deliver | Milestones + client accept |
| 13 | Finance words: invoiced vs paid vs overdue (I teach, you use them) | Invoice record + payment record (no real money) |
| 14 | **Flex** + CTO review | Catch up |

**Week 2 done when:** the full path works: scope → change → approve → milestone → invoice → payment → outstanding balance.

---

## Week 3 — Quality + AI (RAG)

| Day | What you do | What we build |
|---|---|---|
| 15 | Dashboard metrics: what numbers matter and why | Owner dashboard + timeline |
| 16 | I try to break the product as a messy user | Empty / error / overdue / denied states |
| 17 | QA plan. You write cases. We run them | Permission tests, wrong-balance tests |
| 18 | AI PM class: when AI helps, when it must not touch money | Scope-draft from notes (LLM, human must check) |
| 19 | RAG in plain words: find text, then answer with sources | Upload a fake proposal, chunk, embed, retrieve |
| 20 | Evaluation: 30 fake cases. Fail if it guesses | Citations, “I don’t know”, tenant walls |
| 21 | **Flex** | Catch up |

**Week 3 done when:** AI can answer from a project file with a source, or say it does not know. Money is still calculated by normal code.

---

## Week 4 — Make it shippable, then sell it

| Day | What you do | What we build |
|---|---|---|
| 22 | Incident: AI gives a wrong “in scope” answer. You run the review | Guardrails + approve/edit/reject |
| 23 | Pricing + simple money model for ScopeFlow itself | Pricing page copy in the app |
| 24 | Marketing: one clear message, landing page | Public landing page |
| 25 | Sales: demo script, objections. I am the buyer | 90-second demo path in the app |
| 26 | Release: what is ready, what is not, how we roll back | Bug freeze + release notes |
| 27 | I play 3 beta users. You watch where I get stuck | Fixes from that session |
| 28 | **Flex** | Catch up |
| 29 | Outreach practice (to me, not real people) + pipeline | Final demo polish |
| 30 | Board meeting. Portfolio story. Skills again | Live walkthrough of the deployed app |

**Week 4 done when:** the app is live, the AI has limits you can explain, and you can tell a buyer what it does and what it does not do.

---

## What “build together” means

- You decide **what** and **why** (rules, screens, who can do what, when we stop).
- We write the code **together**.
- I will not dump a finished app on you.
- If you cannot explain a feature in simple words, we do not add it.
