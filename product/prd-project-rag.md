# PRD — Project file RAG (Day 19)

**Status:** Accepted 2026-12-22 (D-028). Known gap: conflict-files both-sources not live-tested.  
**Owner:** Founding PM  

## Goal

A workspace owner or member adds a fake proposal to one project. Anyone on that workspace can ask a question. The app finds matching text and answers with a source, or says it does not have enough information.

## Plain meaning

RAG = look up the project file first, then answer from that text.

## Rules

- Lives on the project page.
- Input: paste text, `.txt`, or `.pdf`.
- Search: this project only. Never other projects. Never other workspaces.
- Who: owner and members.
- No match: **Not enough information**.
- Two files disagree: show **both sources**. Do not pick a winner.
- Money: may quote money text written in the file, with source. No agreed/invoiced/paid/outstanding/overdue math.
- Files today: fake / simulated only. No real client documents.
- Provider: free local Ollama embeddings + local model. No paid API.
- AI cannot change price, invoices, or approvals.

## Done when

A Habesha question about the simulated proposal returns a source quote, or **Not enough information**. Invoice totals stay on the Invoices section.

## Out of scope today

30-case eval (Day 20). Cross-project search. Client portal RAG. Real customer files. Paid embeddings.
