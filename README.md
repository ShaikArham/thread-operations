# Thread

Thread is an independent prototype for discovering, testing and applying operational rules. It uses synthetic Irish business records. No affiliation with an ERP provider.

[Open the document demo](https://thread-operations.graciouscardinal64.chatgpt.site/#documents) · [Generate a workspace](https://thread-operations.graciouscardinal64.chatgpt.site/#generate) · [Explore the map](https://thread-operations.graciouscardinal64.chatgpt.site/#construction)

## Release 18 | Ferrybank Aggregates

[Start the guided migration](https://thread-operations.graciouscardinal64.chatgpt.site/#import) · [Dispatch](https://thread-operations.graciouscardinal64.chatgpt.site/#company) · [Team](https://thread-operations.graciouscardinal64.chatgpt.site/#team) · [Run the benchmark](https://thread-operations.graciouscardinal64.chatgpt.site/#benchmark)

1. Review the repeated row. Confirm the fictional duplicate, exclude it and load the four remaining orders. Imports replace the session ledger. Undo restores one previous ledger.
2. On Canal Civil order 303 enter 1440. The sample agreement bills 16 accepted tonnes and half the disputed four. Only this customer gets those terms. Approval is separate. Try 1234 or defer and see approval close.
3. Create a new delivery for that customer. Dispatch it, confirm receipt, change accepted quantity to 16 and inspect the draft. Select steps in the chain to see the evidence. Approved totals exclude historical invoices.
4. Open Team & access. Enable EMP-02, assign a laptop, record induction and obtain manager approval. Put the employee on duty, offboard them and check that dispatch stops. Recover the device and switch back to EMP-01.
5. Export the company history and team handover before refreshing. Both are simulations in tab memory. Saved versions apply only to the separate workspaces. Use fictional information only.

## Additional experiments

[Guided tour](https://thread-operations.graciouscardinal64.chatgpt.site/) · [60-second film](https://thread-operations.graciouscardinal64.chatgpt.site/thread.mp4) · [Case study](CASE-STUDY.md) · [Architecture](ARCHITECTURE.md)

- **Saved versions** in Workspaces keeps named snapshots in this browser profile. Restore clears approvals. Delete snapshots before sharing a device.
- [Simulate a delay](https://thread-operations.graciouscardinal64.chatgpt.site/#simulate) to see a shared resource move the next job, then change the fee or authority limit. All actions and finances are hypothetical.
- [Ask Thread](https://thread-operations.graciouscardinal64.chatgpt.site/#ask) accepts “Why is L102 blocked?”, “What about L103?” and “What if the limit is 30?” The small on-device statistical language model selects an intent. It cannot execute actions or generate open-ended answers.
- Click the Thread logo to return to the guided example. Choose €1,280 and try the signed rule in Verification.

## Start here

Serve the dist directory over HTTP, for example with `python3 -m http.server 3000 --directory dist`. Open http://localhost:3000/#documents in a modern browser. No build, login or API key. Opening index.html directly can prevent PDF module and sample file loading. Run the full suite with Node 24, `npm ci` and `npm test`. Use only fictional data.

## Document intelligence | V8

**One minute with the sample pack.** The document link loads three real files from dist/pack. The operations spreadsheet holds five planning statements and twelve dispatches. A one-page yard policy disagrees about the minimum load temperature. A twelve-page PDF contains one draft invoice per page.

1. Choose Start guided onboarding. The original workbook row and policy page appear with the question about 130 °C. Answer No. Confirm the 135 °C minimum, review the generated test, then create the workspace. Its schedule contains five generated boundary examples, separate from the historical invoice data.
2. Return to Documents. Select any invoice number to compare net amounts, inspect the matching delivery and correct extracted fields. A deliberately incorrect total blocks billing transfer. Restore it to re-enable transfer.
3. Choose Review billing rules. All twelve linked records fit a conditional rule with a two-tonne dispute cutoff. Select an order to trace it to the invoice page and delivery row. This is a designed example, with no measured customer benefit.

**Inputs.** Supported formats are XLSX, CSV, selectable-text PDF and plain UTF-8 text. XLSX sheets and CSV tables need row-one column labels. Use Statement for short English operational statements. Delivery columns are Order, Docket, Signed tonnes, Accepted tonnes and Rate EUR. Invoice columns are Invoice, Order, Docket and Net amount. Supply VAT and Total together if either is used. PDFs need one invoice per page with each label on the same line as its value, or one supported policy statement per line. Use 1–14 character ASCII identifiers made of letters, digits, underscores and hyphens. Numbers use decimal points. Net amounts exclude VAT. The VAT calculation checks addition only.

**Evidence and limits.** The inbox links one delivery and invoice per order on exact order and docket identifiers. It checks amounts in integer cents. Corrected entries keep their originals in the evidence export. Filenames, source locations and selected text can also appear in generated exports. Clear inbox removes the current file set. Reset or refresh removes imported billing and workspace state too. A transfer copies the current evidence, so transfer again after a correction. Billing analysis is limited to 100 linked records. Use up to 10 files, 5 MB each, 30 PDF pages per file and 500 extracted entries per file. Use visible worksheets with static values. No formula execution, OCR, scanned images, encrypted files, arbitrary invoice layouts or tax validation. Grouped text extraction can omit or misread content. Check each label, conflict and omission. Use trusted synthetic examples only.

**Implementation.** dist/documents.js parses CSV, uses fflate 0.8.2 (MIT) with DOMParser for a subset of Office Open XML, and Mozilla PDF.js 5.7.284 (Apache 2.0) for positioned text. Browser libraries and licences are in dist/vendor. dist/inbox.js manages local review and passes evidence to the interview or existing policy evaluator. No document upload endpoint. The web server supplies code, fonts and synthetic fixtures. A separate jsdom integration test reads the actual fixtures with Node PDF.js and checks correction, transfer, interview and generation. It does not test browser worker startup or visual layout.

**Repository sync.** Once the dedicated GitHub repository ShaikArham/thread-operations exists and write access is available, `npm run sync:github` runs the tests and attempts a normal fast-forward push of the committed history to main. It does not force push or create a repository. There is no background job. Sites publication is independent.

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

No data API or telemetry. Refresh clears unsaved state. Saved versions use local IndexedDB. Downloads contain source data. The browser checks are illustrative, not an authorisation boundary. Production use would require tenant isolation, independent server validation, agreement and evidence versioning, controlled approvals and immutable audit history. No invoice or message is sent. No affiliation with Dubsof.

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

The three workspaces have separate in-memory state. Switch between them without losing changes. Refresh or Reset clears unsaved changes. Saved versions remain available. Export saves the selected workspace's JSON definition, current rows, checks, policy history and simulated approvals. It is an editable local snapshot, not an authenticated audit record.

Run `node --test test.cjs operations.test.cjs` for the engine checks. The simulated DOM suite includes all three workspaces, the previous billing and discovery flows, and reset behaviour. See the jsdom instructions above.

## Thread V5 | Generate a workspace from a brief

Use **Generate workspace** or open index.html#generate. The generator extends the three supplied workspaces with additional session-local models. The feature runs entirely in the browser. No external language model, API credential or inference fee is involved.

### A new example

> Harbour School in Donegal has 5 kayaks and schedules trips. Each kayak seats 2 people. Wind must not exceed 14 km/h. Require briefing and permit.

This fictional example illustrates parsing only. Its values are unsuitable for real operations. Use **Review business rules**, compare the fields against **Trace fields to source**, then confirm them. The generator produces five named resources, a trip schedule, a capacity field, an upper limit and two checkboxes. Open the second trip, lower its simulated measurement from 15 to 14 and save. It becomes eligible for manual approval. The third trip still exceeds capacity. Changing one field never fixes an unrelated failure.

### Design

1. dist/compiler.js extracts a company, location, resource pool, scheduled activity, capacity per slot or hour, one numeric minimum or maximum, and up to six required confirmations. It records source sentences for review. Try short sentences such as “We book classes”, “Each room holds 24 people”, “Session duration must not exceed 90 minutes” and “Require coach confirmation”.
2. dist/builder.js displays missing values, conflicting claims and unrecognised clauses. Only reviewed field values are compiled. Editing fields clears confirmation. The business name must be distinct within the current session.
3. Compilation constructs a data definition with generated identifiers, typed form controls, resource capacities, rule comparisons and synthetic boundary examples. User descriptions never execute as code. The same operations.js checks, schedule, editor, impact preview, activity log and JSON export used by the original three workspaces also serve generated businesses.
4. The example planner creates five two-hour bookings with synthetic readings. The first is on the numeric boundary, the second fails the threshold, the third exceeds capacity, the fourth omits the first confirmation if supplied and the fifth passes. The range around the threshold is illustrative. Editing a policy affects the simulation only.

### Limits and checks

This constrained English parser can miss or misinterpret clauses. Review every field. It supports a single pool of 1–30 similar resources, positive integer capacity up to 100,000, a whole-number threshold from −9,999 to 9,999 and up to six boolean confirmations. It does not interpret multiple interacting limits, arbitrary documents or multi-day plans. Singularisation is heuristic. The generated examples test the definition and cannot establish whether the business description was complete. Only the reviewed definition appears in the workspace export. The source description stays in memory during editing. Refresh or Reset clears generated workspaces.

Run `node --test test.cjs operations.test.cjs compiler.test.cjs` and the jsdom suite described above. The latter covers field edits, reconfirmation, approval, switching, duplicate names, new descriptions and reset.

## Thread V6 | Interactive operations map

The default workspace view shows booked resources, scheduled work and current decisions. Choose a resource, job or status to trace its connections. The map uses the same operational records and checks as Day plan. Unused resources remain available in the editor. On smaller screens the Details button jumps to the inspector. Use Show all to release the selection highlight.

**Thirty-second walkthrough.** Select L104 in Construction, then approve it. Choose Try 30 km/h. The wind reading of 31 km/h exceeds the proposed limit. The map links the job to Blocked and previews the approval withdrawal. Undo retains the approved status. Applying the change withdraws approval and writes a session activity entry. Open Day plan to see the same result on the time axis. All values are illustrative.

The trial button finds the nearest stricter whole-number threshold that would block a currently eligible booking. It disappears when there is no such value in the configured range. This is a generated test input, not a safety recommendation. The slider re-evaluates the records without writing them. Switching views or workspaces dismisses a preview. Editing and approving are disabled on previewed records. The workspace export always represents committed state.

dist/map.js derives graph coordinates and links without mutating workspace records. dist/design.css supplies the visual system, responsive layout and reduced-motion behaviour. Manrope Latin is self-hosted under the SIL Open Font License (dist/manrope-license.txt). No runtime font service or analytics. Run `node --test test.cjs operations.test.cjs compiler.test.cjs map.test.cjs` and the jsdom checks above.

## Thread V7 | Guided onboarding

Open index.html#interview to try the print shop. For another business, open Generate workspace, enter a fictional brief and choose Start guided onboarding. The direct review option still works. The interface uses local deterministic questions, with no external model or paid service.

**A short demonstration.** Corrib Print's brief gives both 500 sheets per booking and 500 sheets per hour. A two-hour job with 750 sheets separates those interpretations. Answer Yes to choose hourly capacity. The brief also states two maximum ink coverage values, 75% and 85%. Answer No to the 80% probe. During review, changing the threshold to 85 makes the second test fail. Restore 75, confirm the definition and generate the workspace. Try moving the policy slider to 85. The map shows the conflicting answer and blocks the change.

**How it works.** The compiler keeps distinct claims and their source sentences. dist/interview.js recomputes which facts are missing or inconsistent after each answer. It prioritises competing claims, groups related missing inputs and offers manual confirmation or explicit exclusion of unsupported clauses. A well-formed complete brief with checks may need no questions. Revising an answer discards later answers so dependent questions are recalculated. The final review can correct extracted details.

For two suitable numeric thresholds, Thread chooses a whole-number reading on which the policies disagree. For a booking-versus-hourly conflict, it tries a two-hour quantity above one booking's capacity and within two hours' output. Selecting one of the proposed outcomes saves a fixed expected result. Thread runs an isolated example with other checks satisfied against the actual operations engine. An unrelated booking cannot cause a false collision. Changed scenario units or a disagreement block generation. Generated interview workspaces retain the examples and rerun them before policy changes. The JSON snapshot includes questions, answer summaries and generated test records. Excluded clauses may be omitted from that export.

**Limits.** Only supported English phrases and the V5 field types are interpreted. A manual checkbox does not enforce the meaning of arbitrary text. Free-form corrections and ordinary missing-field answers do not automatically become replay tests. Passing an example establishes that outcome only. It cannot certify every value or detect all omitted requirements. Edit description starts a fresh interview. Refresh clears this session. No real business approvals occur.

Run `node --test test.cjs operations.test.cjs compiler.test.cjs map.test.cjs interview.test.cjs` plus the jsdom suite described above.
