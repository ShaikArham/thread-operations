# Thread

**What should a supplier bill when a customer disputes four tonnes?**

[Open the overview](https://thread-operations.graciouscardinal64.chatgpt.site/) · [Watch 42 seconds](https://thread-operations.graciouscardinal64.chatgpt.site/thread.mp4) · [Read the case study](CASE-STUDY.md)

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

## Run locally

Use Node 24 and Python 3. No account or API key is required.

```sh
npm ci
npm test
python3 -m http.server 3000 --directory dist
```

Open http://localhost:3000/. To test before each push in your clone, run `git config core.hooksPath .githooks`.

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
