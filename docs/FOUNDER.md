# Thread | A disputed delivery

## A 90-second walkthrough

**First 20 seconds** — Open the overview. Ask what to invoice if only 16 of 20 tonnes are accepted at €80 per tonne. Signed and accepted quantities give different answers. The missing input is the agreement.

**Next 25 seconds** — Inspect CC-04. It bills the accepted quantity plus half the dispute. The fictional draft is €1,440. A clean delivery cannot distinguish these rules.

**Next 30 seconds** — In a prepared synthetic workspace, enable matching proof in Rule replay. Show the hold, attach sample-103.csv and let Accounts review on a second device. If a correction arrives, the previous approval clears.

**Final 15 seconds** — Show the timeline. Ask which exceptions are hardest to capture during onboarding and which ones should always require a person.

## Discussion prompts

- **George O’Leary** — Which customer question would you ask before turning this into a repeatable workflow?
- **Aidan McNeill** — How would you test whether two seemingly equivalent rules produce different results on an edge case?
- **Bastien Saidi** — Which controls would make a dispatcher trust a change to an existing workflow?

These are conversation starters, without assumptions about responsibilities. Thread is independent and uses synthetic data. No customer adoption, time savings or affiliation are claimed.

## Engineering questions

**Why a single database row?** It keeps the order, approval and activity change atomic with one revision check. The cost is contention between unrelated edits and rewriting small files. A larger installation would split aggregates and use independent file storage.

**Why not infer the contract from approvals?** Generated amounts can only test consistency. An agreement or independent worked example is needed to validate intent.

**What happens if two people act at once?** The server compares the submitted revision with the current one and checks the conditional update result. A stale writer must refresh before retrying.

**What is still missing?** Independent evidence validation, verified organisational identity, retention and abuse controls, and field testing with real operators.
