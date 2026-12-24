# PRD — Scope draft from notes (Day 18)

**Status:** Closed 2026-12-22 (D-024, D-025, D-026)  
**Owner:** Founding PM  

## Goal

Owner pastes meeting notes. AI drafts deliverable **title + notes**. Human checks and saves. Saved agreement stays unchanged until Save.

## Rules

- Output: title + notes per deliverable only. No price. No invoice. No approval.
- Lives on Project Agreement (baseline form).
- Draft fills the form. Human clicks Save baseline / Save as new version.
- On AI error: show error. Keep current form + saved scope.
- Discard draft restores the form lines from before the draft.
- **Provider now:** free local Ollama (`tinyllama`). No paid OpenAI calls.
- Human check is required. Small local models can miss items or invent wording.

## Out of scope today

RAG / file upload (Day 19). Auto-save. Money fields. Client portal AI. Paid API credits.
