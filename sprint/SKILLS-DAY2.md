# Skills practised — Day 2 (simulated interviews)

**Simulated only.** These lessons are about *how to do PM work*, not proof that the market wants Handshake.

## What the three interviews taught you

### 1. One journey, different breaks

Agreement → work → invoice → payment is one path. The **break** is not always in the same place.

| Person | Break | Product lesson |
|---|---|---|
| Selam (agency) | Extra work never reviewed before billing | Design a **month-end extras review**, not a new VAT invoice tool |
| Dawit (software) | “Small” change skips approval → acceptance stuck | Design **change capture before work**, and a handoff to finance |
| Hana (solo) | Clear invoice, money not paid | **Do not** centre the product on collections — we cannot force clients to pay |

**Design rule:** Map the journey. Find the break. Build for that break. Do not build “the whole journey” as one vague feature.

### 2. Problem ≠ solution slogan

“All in one workflow” would have failed Hana (she needs payment, not another trail) and annoyed Selam (she already has an accountant).

**Design rule:** Write the pain in the user’s words. Features come after.

### 3. Unbilled ≠ unpaid

- **Unbilled** = work done, no invoice line (S01, maybe S02).
- **Unpaid** = invoice exists, money not in (S03).

**Design rule:** Separate states in the product. Mixing them creates wrong screens and wrong AI claims.

### 4. Buyer ≠ user

Dawit feels the pain. **Yonas** buys. Selam is both. Hana is both but may not buy software for collections.

**Design rule:** Every epic needs: who clicks daily, who pays, who can say no.

### 5. Mom Test (you felt it)

When you told Selam “I am building something,” she got shorter. Past stories died down.

**Design rule:** Ask what they **did**. Do not pitch mid-interview. “Research / school project” is enough.

### 6. Workarounds = requirements

Pinned Telegram list (abandoned). 70% upfront (Hana). Email CR for foreign clients (works).

**Design rule:** Steal the workaround’s job. Make it stickier than the pin that dies in a week. Do not add a second login they will ignore (Selam).

### 7. Anti-scope is a design skill

- Do not replace accountant / Tigist / VAT tools.
- Do not become a debt collector for Hana.
- Copy-paste to accountant can be enough (Selam).

**Design rule:** What we refuse to build protects the beta.

### 8. Evidence labels

`quote` vs `interpretation`. `simulated-only` vs real market. Your A01–A12 remap after S02 was correct discipline.

**Design rule:** Never upgrade a practice interview to “customers told us” in a pitch deck.

### 9. Beachhead from contrast

You correctly said: **not solo consultants first.** That is prioritisation from evidence, not from the founder’s favourite story.

**Design rule:** Choose who to disappoint early.

### 10. Happy path teaches too

Dawit’s foreign client (email CR + signed acceptance) shows the **behaviour** we want to support: priced change, written accept, then invoice.

**Design rule:** Design for the messy local path, but encode the happy path’s rules (approve before scope/money changes).

## How this changes product design (near term)

| Week 1–2 screen | Why (from Day 2) |
|---|---|
| Workspace + roles | Owner creates; people may join two agencies |
| Client + project + baseline scope | Need a place “agreed” lives (not only Telegram) |
| Change request + approve/reject | Dawit’s bypass; Selam’s extras |
| Do **not** build payment chasing first | Hana’s problem is out of centre |
| Keep invoice as a **record**, not fiscal issue | Accountant stays |

## Skills scorecard — what you can raise later (with links)

When you re-score Day 14, you may bump with evidence:

- Customer interviews and discovery → notes S01–S03
- Research synthesis and problem framing → `day2-synthesis.md`
- ICP / beachhead judgment → “not solo first”

Still guided (not independent): you needed reminders on Habesha money detail, A04 for Hana, and not pitching.

## Quiz yourself later

1. Why is Hana a bad beachhead for Handshake’s first beta?
2. What must never happen in the product when a change is only in Telegram?
3. Who buys at Kuraz Tech, and why does that change the sales story?
