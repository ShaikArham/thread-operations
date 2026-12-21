# Thread | When four correct invoices hide a missing rule

An implementation engineer is moving a fictional supplier from spreadsheets into an operational system. Historical invoices tell her what accounts did. Can she use them to configure what accounts should do next?

## One minute with an agreement owner

[Start the guided exercise](https://thread-operations.graciouscardinal64.chatgpt.site/). Four orders match signed weight, accepted weight and a hold on disputed deliveries equally well. A conventional replay gives all three policies 4/4.

Thread searches variations in accepted weight to separate those explanations. On order 103 it keeps the signed 20 tonnes and €80 rate, then supposes four tonnes are disputed. Signed weight yields €1,600. Billing accepted weight yields €1,280. Holding the invoice yields zero. All three are plausible until the operator supplies the missing term.

Choose €1,280 in the tour. Verification now runs five checks. Switch to signed weight. All four historical examples still pass, yet the owner example fails by €320. The workspace closes. Reinstating the accepted rule restores eligibility and keeps four tonnes visible as disputed. The €320 is a synthetic difference between drafts. No money was recovered.

## The same problem after onboarding

A changed rule can invalidate a previously approved job. In Construction approve L104, then reduce the wind limit from 35 to 30 km/h. L104 at 31 loses approval. In the separate delay simulation move L101 five hours later. The shared crane shifts L104 by two hours. Seven total late hours cost €840 at the illustrative €120 rate. Recovering three hours leaves €240 of delay cost plus a €300 fee. The €300 difference is conditional on those assumptions. All numbers refer to the unmodified synthetic schedule unless otherwise stated.

## What to validate with a customer

A business needs an agreement owner who can answer the question. The rule set can also be incomplete. For example, an agreement might require billing half the disputed value. Enter €1,440 in Rule studio and inspect the failed replay. A safe handoff records the unresolved case for review.

To test value, randomly counterbalance two workflows across matched fictional agreements with known answers. Compare a standard interview with the same interview plus Thread. Record elapsed review time, follow-ups, unresolved clauses and false approvals on unseen cases. Keep participants blind to the held-out decisions. Report uncertainty and incorrect approvals before recommending any rollout. No customer study or measured time saving is claimed.

## Synthetic benchmark | V17

The local run flagged 500 repeated records and 100 invalid quantities with zero clean rows flagged. The dirty batch was blocked. A separately generated clean copy loaded 2,000 orders, including 1,500 historical amounts across 150 customers. Simulated reviewers answered 28 questions for 20 agreements across five distinct rules. All 120 held-out amounts matched and none of 20 pending approvals succeeded. One Node run took 47 ms including validation and replay, excluding fixture generation and UI rendering. Runtime varies by machine. These figures do not estimate customer savings or success rates on real records.
