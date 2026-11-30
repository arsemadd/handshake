# Team and role map

## Customer-side roles to keep distinct

| Role | Likely person | Main concern |
|---|---|---|
| Economic buyer | Founder / agency owner / managing partner | Margin leakage, delayed collection, control |
| Daily operator | Ops / PM / account manager | Scope clarity, approvals, handoffs |
| Finance user | Bookkeeper / admin | Invoice status, evidence, reconciliation |
| External user | Client contact / approver | Clarity, easy approvals, fewer surprises |

## Internal team (simulated unless a real collaborator joins)

See `OPERATING_SYSTEM.md`. On Day 1, the PM adds: who they will go to for which decision, and what "done" means when handing work to engineering or design.

## PM working agreements (fill Day 1)

- Source of truth for product decisions: `company/DECISION_LOG.md` until a PRD exists, then the PRD + this log
- Source of truth for work status: `backlog/` in this repo (Jira only if we actually open a Jira project)
- Source of truth for code: GitHub `arsemadd/scopeflow`
- Source of truth for design: Cursor for now; Figma when we draw the first real flows (not banned)
- How a verbal CEO request becomes scope: PM writes the ask, checks it against the problem statement and non-goals, offers a smaller option, logs the decision, then it becomes a ticket. Chat is not scope.
