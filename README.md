# Thread

Thread tests whether a billing rule still works when a customer disputes part of a delivery. It connects the delivery docket, the customer agreement and the person who approved the draft.

[Open the GitHub Pages demo](https://shaikarham.github.io/thread-operations/) · [Four-slide brief](https://thread-operations.graciouscardinal64.chatgpt.site/brief.pdf?edition=52) · [Case study](CASE-STUDY.md)

[Case · 35s](https://shaikarham.github.io/thread-operations/#film/founder) · [Product · 35s](https://shaikarham.github.io/thread-operations/#film/thread) · [Why Dubsof · 28s](https://shaikarham.github.io/thread-operations/#film/why)

![A Ferrybank Aggregates tipper truck](dist/yard.svg)

## See the exception in under a minute

Switch between **Full load** and **Disputed load** on the overview. With full acceptance, several rules explain the same invoices. A partial acceptance forces the question an implementation team needs to ask before migrating the rule.

The fictional order has 20 tonnes signed, 16 accepted and an €80 rate. Agreement CC-04 bills accepted weight plus half the dispute. The draft is **€1,440**. The €320 gap between full and accepted value is the amount in question, not a saving.

Choose **Order walkthrough** to test a different draft and see what happens when an approved weight changes. The example runs without a login. Shared work is opt-in. Use fictional data only.

## What to inspect

| Question | Implementation |
| --- | --- |
| How is proof checked before approval? | [CSV validation](backend/docket.cjs) and [approval controls](backend/insights.cjs) |
| What if two people edit at once? | [Revision checks](backend/api.cjs) and [concurrency tests](backend.test.cjs) |
| How are passkeys checked? | [WebAuthn integration](backend/passkeys.cjs) |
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

1. Open a shared workspace and select order 103. In Rule replay, require a matching CSV docket and save the controls for Canal Civil.
2. Open Orders. The draft is blocked. In Documents, download the fictional sample and choose it for local preview.
3. Save the original and fields. Everyone in the workspace can now download it. Return to the order to submit. Removing the required evidence before approval blocks billing again.
4. Sign in with an optional passkey from Team. Save a private recovery code before signing out. Use only synthetic records and aliases.

[Controls, storage and limitations](ARCHITECTURE.md) · [Walkthrough and engineering decisions](docs/FOUNDER.md)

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

The lockfile includes Playwright. Set CHROMIUM to a Chromium executable or install the browser with `npx playwright install chromium`. The scripts default to the live demo. Set THREAD_URL to another compatible deployment to change the target.

| Command | Coverage |
| --- | --- |
| `node browser.cjs` | Local-mode walkthrough, comparison, films and lab at six viewport sizes |
| `node room-browser.cjs` | Four isolated seats, handoffs, returns, approval and revocation |
| `node connected-browser.cjs` | Navigation, assignments, batch entry, dashboard, export and recovery |
| `node evidence-browser.cjs` | Original file round-trip, controls and virtual passkey sign-in |

The shared suites create temporary synthetic rooms and attempt cleanup. Use a test deployment for repeated runs. See [architecture and limits](ARCHITECTURE.md) for storage, permissions and the scope of server verification.

## GitHub Pages

Run `node backend/pages.cjs` from the repository root to generate `build/pages` from the tracked browser assets. The published branch is `gh-pages`. The no-login example runs on GitHub Pages. Team room opens the hosted application on its own origin so workspace cookies and passkeys stay there.
