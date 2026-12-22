# Thread

**What should a supplier bill when a customer disputes four tonnes?**

[Open the overview](https://thread-operations.graciouscardinal64.chatgpt.site/) · [Four-slide brief](https://thread-operations.graciouscardinal64.chatgpt.site/brief.pdf) · [Watch the 36-second case](https://thread-operations.graciouscardinal64.chatgpt.site/founder.mp4) · [Watch 42 seconds](https://thread-operations.graciouscardinal64.chatgpt.site/thread.mp4) · [Read the case study](CASE-STUDY.md)

![A Ferrybank Aggregates tipper truck](dist/yard.svg)

Ferrybank’s old invoices all match the signed weight. They also match the accepted weight. The first disputed delivery forces accounts to ask which rule the customer actually agreed to.

The overview illustrates the current order with an interactive flow graph. Choose a stage to see its evidence and jump into the same record. The delivery desk opens on **order 103**. Review the agreement, change accepted weight and approve a draft. Dispatch shares the same ledger. Order review compares signed, accepted and agreement amounts, with reversible evidence scenarios and session notes. The dispatch desk blocks approvals that conflict with verified terms. Import and export are grouped under Data tools. About includes the builder profile and shares only the application URL.

The optional walkthrough uses an isolated copy of the order. Enter an estimate, check the contract and approve the draft. Then change the delivery or introduce overlapping agreements. The approval disappears until the evidence supports a fresh decision.

## What to inspect

| Question | Implementation |
| --- | --- |
| Which terms apply on the delivery date? | [Agreement selection and replay](dist/contract.js) |
| What changes when an operator corrects a docket? | [Order lifecycle](dist/company.js) |
| Can a missing or unfamiliar clause slip through? | [Failure tests](contract.test.cjs) |
| How does the importer handle a dirty batch? | [Run a synthetic benchmark](https://thread-operations.graciouscardinal64.chatgpt.site/#benchmark) |

[Architecture](ARCHITECTURE.md) · [Engineering Lab](https://thread-operations.graciouscardinal64.chatgpt.site/#lab) · [Lab reference](docs/LAB.md)

## Try a shared decision

[Open Team room](https://thread-operations.graciouscardinal64.chatgpt.site/#shared) in two browser profiles or on a laptop and phone. Use fictional information only. The original delivery desk and its files stay on the device. Team room starts a separate server-backed ledger.

1. Create a workspace on the laptop. In **People**, generate and privately save an owner recovery code. Then invite **Accounts**.
2. Join on the phone with the Accounts code. Codes grant access to whoever redeems them first. Keep them out of screenshots and messages to third parties.
3. On the laptop open **Orders**, refresh if necessary and send #103 to Accounts. The agreement bills 16 accepted tonnes plus half of four disputed tonnes at €80, giving €1,440.
4. Return it with a reason from the phone. On the laptop change accepted tonnes to 15, save the correction and resubmit. The revised draft is €1,400. Approve on the phone and check **Activity** on either device.
5. The owner can revoke access or delete the test workspace in **People**. Closing a tab leaves the records in storage.

See [persistence and access limits](ARCHITECTURE.md#team-room). While connected, use the sidebar to follow a working order through Overview, Dispatch, Order review, Documents, Rule replay, Deliveries and Activity. Team manages access and fictional aliases. **Dashboard** opens totals by stage and **Tasks** lists assignments. Choose **Local demo** to switch back without deleting the workspace. Return via **Team room**.

**Profile access** uses a private single-use code and a session cookie. Save a profile sign-in code before signing out. Redeeming it preserves the seat and ends its previous session. A separate owner recovery code transfers ownership to a new seat. Neither code verifies a real-world identity.

## Try a blocked draft

1. Open a shared workspace and select order 103. In Rule replay, require a matching docket and save the controls for Canal Civil.
2. Open Orders. The draft is blocked. In Documents, download the fictional sample and choose it for local preview.
3. Save the original and fields. Everyone in the workspace can now download it. Return to the order to submit. Removing the required evidence before approval blocks billing again.
4. Sign in with an optional passkey from Team. Save a private recovery code before signing out. Use only synthetic records and aliases.

[Controls, storage and limitations](ARCHITECTURE.md) · [Walkthrough and interview notes](docs/FOUNDER.md)

## Run locally

Use Node 24 and Python 3. No account or API key is required.

```sh
npm ci
npm test
python3 -m http.server 3000 --directory dist
```

Open http://localhost:3000/ for the local demo. The static server cannot serve Team room. Use the hosted link above for shared workflows or run the worker with a D1 binding as described in the architecture guide. To test before each push in your clone, run `git config core.hooksPath .githooks`.

## Boundaries

Independent portfolio project developed with AI assistance. All examples are fictional. The browser matches a small vocabulary of contract clauses to explicit calculations and refuses unsupported language. The main demo is temporary. Some separate lab tools support opt-in snapshots on this device. Use synthetic data only. No real invoice, payment or access change is issued.

Bundled dependencies include Manrope, PDF.js and fflate with licences in dist. English narration uses the af_heart voice in [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), synthesized locally. HyperFrames renders the animated illustration, product captures and invoice calculation. The score is synthesized locally. English captions are optional.

## Browser checks

Install Playwright in the test environment and set CHROMIUM to the path to Chromium. Run `node browser.cjs` to exercise the published demo across six viewports. THREAD_URL can point to another served copy. Set SCREENSHOTS to an existing directory to save desktop and phone captures. Touch emulation checks layout and interaction, not physical hardware or iOS Safari.

## Customer rule replay

Open [Rule replay](https://thread-operations.graciouscardinal64.chatgpt.site/#rules) with the fictional ledger. For Harbour Paving the full-weight proposal matches the current delivered order but contradicts the disputed-load example. For Canal Civil the same proposal adds €160 to the current drafts. This comparison does not write a policy or change approvals. All results are illustrative, based on fixed examples and the session’s delivered orders.

## Connected screens and the builder film

The current order follows you between dispatch, order review, evidence, billing, history, team access and replay within a session. The document inbox marks independent file analysis separately. Tools and guided examples keep their own state.

The film widget includes the original product tour and [Why I built Thread](https://thread-operations.graciouscardinal64.chatgpt.site/why.mp4), an independent response to [Dubsof’s founders’ letter](https://dubsof.com/letter). Both use local Kokoro synthetic narration and optional English captions. The builder film illustrates two possible rules with fictional figures. It does not represent a Dubsof customer or engagement.

Run `node room-browser.cjs` with the same Playwright setup to test four isolated profiles against the hosted API. This creates a temporary fictional workspace and deletes it in cleanup.

Run `node connected-browser.cjs` to exercise shared navigation, batch entry, assignment, dashboard drill-down, CSV export and sign-in on desktop and phone layouts. The test only uses fresh browser contexts and fictional orders.

Use `node evidence-browser.cjs` with the Chromium setup above for document persistence, a byte comparison, a billing hold and virtual WebAuthn registration and sign-in.
