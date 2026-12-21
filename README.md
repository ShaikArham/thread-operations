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

## Discovery | Conditional rules from evidence

Open index.html#discovery or load the three CSV files in examples/ as one agreement. The original four-order studio remains available on the main route. Applying an import resets all previous decisions and runs analysis on the new batch.

**Demonstration.** The 12 fictional orders contain a historical exception to billing accepted quantities. The strongest single policy matches 7 drafts. The best conditional policy matches 12. It bills the accepted weight when the dispute is at most 2 t and holds the entire disputed delivery above that cutoff. Slide order 201 from 2 to 3 disputed tonnes. The hypothetical draft falls from €1,440 to zero. To test the owner gate, set 2 t, record 1440 and open the simulated workspace. A different owner answer blocks that rule. Introduce an exception to change order 209 from €1,500 to €1,650. The evidence view flags a −€150 difference and disables review. Click the order to inspect the source lines.

**Search.** dist/discovery.js fits a decision tree with at most one split. It enumerates distinct observed values of disputed tonnes, signed tonnes and rate in cents. For each adjacent pair it tries all ordered pairs of different base policies. A split needs two or more distinguishing drafts on each side. Each must agree with the selected policy and disagree with the alternative. Drafts that either policy explains cannot establish a branch. Prefer the highest exact match count, breaking ties in favour of a single policy. Tied leaders are retained. The export lists the cutoff, next observed value, policies by zero-based index and source rows. Repeating a line does not express a probability.

**Validation.** For each order, remove it and repeat the entire search. If equally good hypotheses or possible thresholds in an unobserved interval disagree on the omitted amount, the prediction is unresolved. Omitted rows never set the training thresholds. Only a unique, gap-free model with every historical and omitted draft correct can proceed from Discovery to owner review. A saved answer must also agree to unlock the discovered workflow. The original Rule studio still permits explicit operator selection among basic policies on ambiguous histories. It cannot grant approval to a learned split that failed Discovery checks.

**Limits.** Inputs are assumed independent and within the same agreement. Leave-one-out performance on designed records does not establish accuracy on new customers or identify a causal policy. No support for multiple nested conditions, date changes, taxes or arbitrary formulas. The lower observed cutoff is shown as one hypothesis when a gap exists. All computation is local. No model API or paid service is required.

## Thread V4 | Three generated operational workspaces

Open dist/index.html to start with Construction. Direct entry fragments are #construction, #logistics, #manufacturing, #studio and #discovery. Choose Workspaces to return to the last selected industry. The billing tools are independent from the scheduling examples. No dispatch, equipment control or real approval occurs. All organisations, rules and limits are fictional examples. Never use these values to make safety decisions.

| Definition | Generated records | Example to try |
| --- | --- | --- |
| Construction | Lifts, cranes, load, wind and plan sign-off | Approve L104. Preview a wind limit of 30 km/h. Applying the change withdraws approval because the record shows 31 km/h. |
| Logistics | Routes, vehicles, pallet count, cargo temperature and seal | R103 assigns eight pallets to a six-pallet van. Edit the count to six, then release the route. |
| Manufacturing | Batches, presses, planned units, quality samples and tooling | B103 needs 150 units at 40 per hour. Change the end hour from 12 to 13. Four hours provide capacity for 160 units. |

### How generation works

Each predefined model declares its vocabulary, fields, resource catalogue, numeric policy bounds, checks and synthetic inputs. dist/operations.js interprets these definitions and dist/workspaces.js builds the day planner, detail panel, forms, policy preview and action gate. View definition displays the active model. This is runtime rendering from three supplied definitions. It does not infer a new industry from arbitrary business documents.

Each record reserves a single resource for an interval with an inclusive start and exclusive end on one fictional day, in whole hours from 06:00 to 20:00. Adjacent reservations are valid. Overlaps block both records, even if a different check already failed. All saves recheck bookings. Editing approved work removes approval. Policy preview evaluates the entire day without mutation and lists status changes. Applying a change withdraws approval for newly blocked records. The simulation requires another approval after a block clears. The model omits setup times, travel, live telemetry, multi-day jobs and actual execution tracking.

The three workspaces have separate in-memory state. Switch between them without losing changes. Refresh or Reset clears them. Export saves the selected workspace's JSON definition, current rows, checks, policy history and simulated approvals. It is an editable local snapshot, not an authenticated audit record.

Run `node --test test.cjs operations.test.cjs` for the engine checks. The simulated DOM suite includes all three workspaces, the previous billing and discovery flows, and reset behaviour. See the jsdom instructions above.
