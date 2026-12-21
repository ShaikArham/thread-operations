# Thread

An independent browser-based experiment in finding missing business rules. Open dist/index.html directly or host dist as static files. No runtime dependencies, credentials or build step. Run `node --test test.cjs` with Node 22+. The sample is synthetic. Use fictional records only.

## One-minute case study

A materials supplier has four deliveries where signed and accepted weights always agree. Three different policies explain all four drafts. Choosing a policy from those records alone would be guessing.

1. In Records, inspect order 103 and its lines from the three CSVs. The historical draft was €1,600 for 20 t.
2. In Rule studio, choose Find a difference. The hypothetical acceptance of 16 t produces €1,600 for signed quantity, €1,280 for accepted quantity and zero for a full hold.
3. Choose Record decision. Enter 1280 as the hypothetical owner's answer. Open the workspace under Accepted quantity. The draft bills 16 t and 4 t remain disputed.
4. Switch to Signed quantity in Verification. The four historical records still pass. The independent answer catches a €320 difference and closes the workspace. Export the report to inspect the checks and session log.
5. Set acceptance to all 20 t and replace the decision with 1600. Even a perfect match cannot open the workspace when multiple rules remain possible.

The calculated outcomes are fixture results. No time savings, customer usage or improvement in production accuracy has been measured. A useful next experiment would compare a fixed questionnaire against adaptive questions on unseen agreements, measuring incorrect drafts, number of questions and total review time.

## Technical design

dist/engine.js is a pure JavaScript policy evaluator. It joins three fixed CSV schemas by order and docket, records line numbers, validates quantities and converts money to cents. See Records → Import CSV for editable examples. One agreement, 1–100 orders, one delivery and draft each. No quoted CSV fields. Whole tonnes up to 9999, positive rates below €1m per tonne. The example assumes that quantities are known at draft time. Current values cannot reconstruct later corrections.

Each candidate maps signed and accepted quantities to billable tonnes. Dispute state remains independent of billing. The search compares historically consistent policies, falling back to all three for diagnosis if fewer than two match. It reduces signed quantity to candidate acceptance levels in steps of max(1, floor(signed / 5)). It ranks by disagreeing policy pairs, then fewer changed inputs and higher gross value. Sorted IDs break ties. This bounded search cannot infer arbitrary business rules.

dist/studio.js renders the comparison, invoice fields and dispute queue using the selected policy. The answer is a fixed expectation, never calculated by the policy under test. One current decision is supported per import. A replacement increments the version and preserves prior decisions in the export log. Activation requires a decision, a unique surviving policy and agreement with every draft. Missing or contradictory evidence blocks activation. Verification of amount alone cannot certify untested behaviour. The workspace uses fixed templates, not general ERP generation.

No data API, storage or telemetry in the app. Refresh clears state. Downloads contain source data. The browser checks are illustrative, not an authorisation boundary. Production use would require tenant isolation, independent server validation, agreement and evidence versioning, controlled approvals and immutable audit history. No invoice or message is sent. No affiliation with Dubsof.

## Motivation

The founders' letter (https://dubsof.com/letter) discusses learning during setup. The Silkrun announcement (https://eng.dubsof.com/blog/introducing-dubsof/) describes acceptance of imported business facts. Thread asks what happens when the history is accurate but leaves a policy undecided.

## Saved decisions and interface checks

Changing the order or the accepted weight creates an unsaved simulation. Restore saved delivery returns to the previous input. Review new scenario replaces it only after confirmation. Verification always checks the saved delivery and identifies any unsaved simulation. Changing the policy alone replays the original decision.

For the simulated DOM suite, install jsdom 26.1.0 as a development dependency, then run `node ui-test.cjs`. It covers decision replacement, restoration, policy mismatches, blocked drafts, invalid CSV, deferral and reset. Layout and native browser behaviour require separate browser checks.
