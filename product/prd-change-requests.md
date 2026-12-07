# PRD — Change requests (Days 8–9)

**Status:** Day 9 rules locked 2026-12-07  
**Owner:** Founding PM  

## Day 8 stories (catch-up)

1. As an agency owner, I want to submit a change request with proposed deliverable lines, so the extra work is written down before anyone argues.  
   **Done when:** Owner can create a submitted request with summary + ≥1 line on a project that has a client.

2. As an agency owner, I want to approve, reject, or ask for revisions on a submitted request, so the project has a clear decision trail.  
   **Done when:** Owner can move a request to approved / rejected / revisions_requested, with a written reason for reject and revise.

3. As an agency owner, I want approval to update baseline scope and project price, so the live agreement matches what was accepted.  
   **Done when:** Approving applies proposed lines into baseline scope and updates project price when a proposed price is set.

## Day 9 rules locked

- **Owner decides in-app today.** Client login and guest approve come on Day 10.
- **Guest approve by email only is rejected for beta security.** Day 10 uses client login and/or a secret link.
- **Approve** applies proposed deliverable lines into baseline scope and updates project `commercial_value` when `proposed_price` is present.
- **Reject** and **ask to revise** require a written reason.
- **Edit** is allowed while status is `submitted` or `revisions_requested`. Approved/rejected are frozen.

## Won’t ship on Day 9

- Client portal login
- Email-only public approve without a secret token
- Diff UI between baseline and request
