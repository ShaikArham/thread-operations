# Thread | Execution and trust boundaries

The original browser tools continue to run locally. Joining Team room connects the operational sidebar to one shared workspace API. No document upload, model service or analytics is required.

## Team room

- **Client** — `dist/shared.js` starts on `#shared`. The mode preference is stored in localStorage. The selected order ID is stored in sessionStorage. The local demo never sends its files to the server. Shared batch booking explicitly submits up to 20 structured rows in one revision. An active tab checks for changes every 12 seconds. Editing pauses automatic replacement. On conflict, copy unsaved text, refresh and review before retrying.
- **Worker** — `backend/worker.mjs` routes `/api/workspace` to `backend/api.cjs`. Same-origin JSON POSTs request actions. GET returns a filtered snapshot or just the matching revision. Responses are private and uncached. Never place invitations in URLs.
- **Storage** — One D1 row per workspace. State contains the order book, members, invite hashes and latest 250 activity entries. Each update checks the previous revision in SQL and increments it atomically. Concurrent stale writes return HTTP 409, including edits to different orders. Deletes also check the revision. The bounded history is for handoff, not compliance.
- **Roles** — Owner and Dispatch book, dispatch, receive, correct and submit. Accounts can return a draft with a reason or approve the exact submission. The server recomputes terms and amount using the same company and contract modules as the demo. Pending submissions lock the record. Correcting an approval requires a reason and clears it. Viewer has read-only access. No external invoices are issued.
- **Access** — Random credentials are hashed for storage. Browser sessions use Secure, HttpOnly, SameSite Strict cookies with a fixed 30-day lifetime for newly created or restored seats. Pre-existing seats inherit their original cookie lifetime until restored. A one-use profile sign-in code lasts 30 days and rotates the session credential while preserving seat ID, role and alias. Sign-out requires an unexpired backup. Ordinary invite codes expire after 24 hours. An owner recovery code lasts 30 days and replaces previous codes of that type. Redeeming it invalidates the previous owner. Without the cookie or a valid recovery or sign-in code, owners cannot regain access. Revocation prevents future reads and writes but cannot erase information already seen.
- **Limits** — Roles represent browser seats. A single person could claim multiple roles in separate profiles. There is no verified identity, independent organisation administrator, automated retention job or per-user traffic quota. Owner deletion removes the live row. Sessions expiring do not delete stored records. Use synthetic data only. The 100-order guard is subject to available truck slots. Active seats and ordinary invitations share a limit of 12. Public creation and polling consume the host's available quota.
- **Build** — Use Node 24, `npm ci`, `npm test` and `npm run build`. The output under `build/dist` contains static client files and the ESM worker. Bind static assets as ASSETS and the SQLite-compatible D1 database as DB. Apply checked-in drizzle SQL in order before serving. For Sites, package the root .openai and drizzle directories beside the generated dist directory. Never run schema changes during requests. After schema changes run `npm run db:generate` and inspect new migrations. Tests use Node SQLite with a D1 adapter, and the browser suite checks the deployed binding.

## Shared operational views

- **Overview and sidebar** use the same order selector and ledger. Dispatch prioritises open loads, Deliveries prioritises pending submissions, Documents shows the docket and terms, and Rule replay tests isolated changes against the selected order. Import & export accepts explicit structured bookings and exports saved order values in cents. Guided examples, ordinary imports and lab simulations remain local. Documents has a separate explicit save action. The About screen has no operational records.
- **Handoffs** route submissions to an Accounts seat if available. A return routes to the submitter when available. Removing a member clears assignments. An assignment is a coordination aid. Any eligible Accounts reviewer can decide. Tasks show assigned and unclaimed work. Changes are polled while visible, without push notifications or email.
- **Exceptions and discovery** use server-computed projections. Candidate rules must reproduce all currently approved amounts saved for the customer since V41. A correction removes the approved amount from that evidence set. Older approvals without a frozen amount are excluded. Results are derived from the app's own calculations and cannot independently establish commercial terms. The committed agreement still controls approval.
- **Dashboard** groups each order exactly once. It sums draft amounts in integer cents by stage. Historical approvals predating frozen amounts use the current agreement calculation. The dashboard is a current snapshot, not booked revenue or historical performance.

## Evidence and access

The browser reads CSV and XLSX delivery records or labelled invoice fields from supported text PDFs and TXT. It requires a unique order and docket match. The user reviews the extracted quantities or amount before saving the whole original. The server validates references and field ranges. For a CSV docket, the server independently decodes the uploaded bytes and parses the header and records using csv-parse. It accepts a single unambiguous order and docket match with the submitted signed and accepted weights. Only this checked CSV can fulfil a required proof control. Earlier attachments without a server check must be replaced to satisfy that control. Other formats are browser extractions for human review and cannot clear that gate. Reconciliation does not authenticate a document’s origin.

D1 keeps up to 20 files of 24 KiB each as base64 within the revision-checked workspace row. Downloads require current membership. Only the uploader or owner can remove a file. An approved order retains its checked dockets until a correction reopens it. Approval events record proof fingerprints, control settings when present and the reviewer. There is no malware scanning. Use trusted synthetic files only. This small demo design rewrites the row on edits. Larger deployments would need separate object storage, retention policies, rate limits and server extraction for the other file formats.

Owner-set customer controls require matching delivery quantities, block conflicting evidence or cap disputed tonnes. Both submission and approval run these checks. Prior approvals retain their amount. The controls constrain the agreement and cannot override its price calculation.

Passkeys use SimpleWebAuthn 13, user verification, a discoverable credential per seat and two-minute, single-use D1 challenges bound to the site origin. A new login rotates the session. Backup codes remain bearer credentials. Device authentication does not certify employee identity. Owners can change other members’ roles. Open submissions prevent reassigning the submitter’s role. Each workspace is its own access boundary. There is no external enterprise directory.

## Local tools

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

## V13–17 | Company rehearsal

The original local Ferrybank example runs in tab memory. Its orders reference one customer, one truck slot and one docket each. Schedule → dispatch → receipt → terms → explicit approval changes a shared record. Approved value is computed in integer cents. Correcting a delivery or revising terms withdraws the affected approval. Roles, timestamps and history are illustrative and editable locally. Export before replacing a ledger. IndexedDB versions still cover the separate scheduling sandbox only.

Migration stages a flat CSV via a fixed header dictionary. A missing or ambiguous header, duplicate key or invalid quantity blocks the batch. The operator corrects the source and retries. The importer groups exact customer names and attaches dockets and historical amounts. Archive slots are generated placeholders. The interview maximises distinct predictions over sampled disputes, then filters policies by operator answer. Ties trigger another probe. Supported policies include half the disputed value rounded to cents and billing accepted tonnes up to a two-tonne dispute with a hold above it. Missing terms block approval.

Team grants apply to dispatch and receipt only. A simulated coordinator needs an account, induction, equipment and approval. Departure revokes access immediately. Device custody remains open until equipment is returned. The handover and order exports are separate.

Run the deterministic benchmark with node -e "console.log(require('./dist/benchmark').run())" or open #benchmark. Its answer key is coded independently. The 20 agreements represent five templates repeated four times. Historical drafts are deliberately ambiguous. Held-out predictions vary rate and weight. This tests a closed set of hypotheses, without measuring generalisation to unknown contracts, live customer data or staff time.

## Guided delivery | V19–23

The homepage and hash routes are rendered by home.js. The walkthrough in journey.js owns a separate fictional Company record. The original signed docket remains fixed throughout the first four scenes. The final review allows corrections without altering lab experiments.

Contract selection uses the customer ID and a half-open date interval. Exactly one agreement must match. A restricted set of normalised clauses maps to pure billing calculations. An unsupported clause stops approval. Each supported agreement is checked against independent examples before approval. Review rechecks evidence, revision and pending status. An evidence change or quantity edit clears approval. The downloadable JSON includes the scenario, agreement, checks and activity. Browser state provides an illustrative record only.

The tests cover dates at both boundaries, contradictory clauses, missing evidence, unsupported language, duplicate dockets, invoice discrepancies, stale decisions and 465 combinations of rates and quantities. See contract.test.cjs. The separate lab benchmark measures CSV migration and interview outcomes, not language understanding.
