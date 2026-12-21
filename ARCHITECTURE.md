# Thread | Execution and trust boundaries

One static browser application. No server API, telemetry, account or model service. Serve dist over HTTP. Node 24 is for tests only.

| Stage | Implementation | Contract |
|---|---|---|
| Intake | documents.js, inbox.js, bundled PDF.js and fflate | Selectable PDF text and constrained CSV/XLSX layouts. Exact order and docket identifiers, retained source evidence. Review missing, excluded and conflicting values. |
| Billing | engine.js, discovery.js, studio.js | Validate one record per key, store euro cents, score explicit rules. Search sampled accepted quantities by number of disagreeing rule pairs. Replay historical amounts plus an independent owner example. |
| Onboarding | compiler.js, conversation.js, interview.js, builder.js | Extract a limited set of fields. Resolve ambiguous thresholds and capacity with operator examples. Compile reviewed data into a model consumed by the same interpreter as the three starter companies. |
| Operations | operations.js, workspaces.js, map.js | Evaluate constraints and schedule overlaps. Preview status changes before committing. Revoke affected approvals. |
| Questions | ask.js | Train a separate unigram distribution per intent from embedded example words with additive smoothing of 0.25. Compare summed log likelihoods. Drop unseen words and abstain on close scores. Bind job IDs, numeric limits and follow-ups to read-only functions. |
| Simulation | scenario.js, lab.js | Preserve planned order per resource. Compare original, delayed and recovered schedules. Charge delay hours, withhold blocked and late receipts after cutoff and model a payment lag. Recompute proposals and compare schedule and reservation state before decisions. |
| Versions | vault.js | Opt-in IndexedDB snapshots on this origin and browser profile. Restore reconstitutes definitions, clears approvals and retains current commitments when available. Delete snapshots on shared devices. |
| Presentation | home.js, index.html, release.css | Guided decisions enter the same replay as Rule studio. The MP4 illustrates one example with animated diagrams. |

## Limits and failure modes

The question classifier can misread negation or multi-part questions. It cannot change a record. The simulation uses editable role and budget assumptions and whole euros. A reservation represents a local decision only. A local user can change browser state. Snapshot storage can be cleared or evicted. Other people using the same browser profile can see saved data. Use fictional material exclusively.

A production design would require a tenant and agreement key on every row, effective-dated approvals, immutable source hashes and a transaction that checks remaining authority and writes an idempotent reservation atomically. Use a server-side policy service before side effects. Add reversal records, access audits, retention policy and isolated file processing. Commercial terms, safety rules and personal data require separate review.

## Reproduction

Run npm ci and npm test with Node 24. Tests include synthetic file parsing, malformed input, conflicting evidence, policy discovery, scenario propagation, budget gates, fake IndexedDB reconnect and simulated UI controls using jsdom. These checks do not measure real device rendering or multi-user security.
