# PRD — Client portal (Day 10)

**Status:** Rules locked 2026-12-07 (D-017)  
**Owner:** Founding PM  

## Locked rules

- Client sees: baseline agreement, price, dates, full change-request history for **one project**.
- Client can: approve, reject, ask to revise. Reject/revise require a written reason.
- Access: **secret project link** and **portal login** (invited email account).
- Who may decide: **invited emails** on the client record. Owner can still decide in the agency app.
- Client never sees other clients or unrelated projects.

## Build

- Invite emails on client profile.
- Generate secret link on project profile (shown once).
- Portal pages: `/portal/t/[token]`, `/portal` after login.
