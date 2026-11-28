# Risk register

| ID | Date | Risk | Category | Likelihood | Impact | Mitigation | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| R-001 | 2026-11-28 | We build a workflow nobody has, because discovery is skipped or interviews are leading | Value | High if we rush to code | High — wasted sprint | Discovery first; no invented customer evidence | PM | Open |
| R-002 | 2026-11-28 | We may believe simulated customers too much | Discovery | High | High | Always label `simulated`. Never say “users told us” unless it was a real person | PM | Open |
| R-003 | 2026-11-28 | Scope expands into accounting, payments, or "every freelancer" | Strategy | High | High | Written non-goals; CEO negotiation with options | PM | Open |
| R-004 | 2026-11-28 | AI used for totals, approvals, or ungrounded legal claims | AI safety | Medium | High | Deterministic money; human approval; abstention | PM + AI eng | Open |
| R-005 | 2026-11-28 | Live customer financial documents uploaded before data handling is ready | Privacy | Medium | High | Synthetic data until consent and isolation exist | PM + CTO | Open |
