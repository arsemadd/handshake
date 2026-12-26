# What we will not build (30-day beta)

These stay **out**. We still **learn the words**. We do not ship the dangerous or huge version.

| Out of scope | Why we will not build it | What we still do |
|---|---|---|
| Real payments, wallets, cards, bank logins, auto-payouts | That is real money and card data. It needs a licensed payments company and strict security. One mistake can steal money. | User types “client paid 5,000, date, method”. App stores a **record**. No card numbers. No bank password. |
| Legal e-invoice / tax filing | In Ethiopia this is a legal tax document. Meda, LeHisab, Deresegn already do it. We are not a tax system. | Save an invoice **reference** (number, amount, due date, status). Tell the user to issue the legal invoice in their accounting tool. |
| Full accounting, payroll, inventory, tax advice | That is a different product. 30 days cannot replace it. | Show invoiced / paid / overdue. Never call cash “revenue” or “profit” without an accountant. |
| Full team calendar / replace Jira, Asana, Trello, Productive | We would lose the product. Handshake is the money-and-scope trail, not a task board. | Maybe a simple milestone list. We **use** a backlog. We do not **become** Jira. |
| AI that says “this is legally out of contract” | AI guesses. A wrong “no” can start a fight with a client. | AI may say **likely extra work**, **likely already included**, or **not sure**, with sources. A human decides. |
| AI that approves work, sends money emails, changes amounts, or marks paid | That is how you get a wrong invoice and a ruined client. | AI drafts. Human clicks approve. Money math is normal code, not the model. |

If someone asks for the out-of-scope things, the PM answer is: **not in the beta**, here is the smaller thing that still helps.
