# Thread | When four correct invoices hide a missing rule

An implementation engineer is moving a fictional supplier from spreadsheets into an operational system. Historical invoices tell her what accounts did. Can she use them to configure what accounts should do next?

## Order 103 | A decision with evidence

[Follow the delivery](https://thread-operations.graciouscardinal64.chatgpt.site/#demo). Three earlier deliveries were accepted in full. Three candidate policies reproduce all three invoices. Now Canal Civil accepts 16 out of 20 tonnes at €80 each. Billing the full load gives €1,600. Billing only accepted weight gives €1,280. Holding the invoice gives zero.

Agreement CC-04 says to include half the disputed quantity. The four disputed tonnes contribute two billable tonnes. That produces an €1,440 draft, €160 below the full-load price. This is a difference between two synthetic drafts. No customer savings are claimed.

Approve the draft, then set the accepted quantity to 17. The billable weight becomes 18.5 tonnes and the draft changes to €1,480. Its previous approval no longer applies. Try an earlier date to see the old terms, or add conflicting evidence to stop approval altogether.

The original three-rule exercise is available separately in the [Engineering Lab](https://thread-operations.graciouscardinal64.chatgpt.site/#classic).

## The same problem after onboarding

A changed rule can invalidate a previously approved job. In Construction approve L104, then reduce the wind limit from 35 to 30 km/h. L104 at 31 loses approval. In the separate delay simulation move L101 five hours later. The shared crane shifts L104 by two hours. Seven total late hours cost €840 at the illustrative €120 rate. Recovering three hours leaves €240 of delay cost plus a €300 fee. The €300 difference is conditional on those assumptions. All numbers refer to the unmodified synthetic schedule unless otherwise stated.

## What to validate with a customer

A business needs an agreement owner who can answer the question. The rule set can also be incomplete. For example, an agreement might require billing half the disputed value. Enter €1,440 in Rule studio and inspect the failed replay. A safe handoff records the unresolved case for review.

To test value, randomly counterbalance two workflows across matched fictional agreements with known answers. Compare a standard interview with the same interview plus Thread. Record elapsed review time, follow-ups, unresolved clauses and false approvals on unseen cases. Keep participants blind to the held-out decisions. Report uncertainty and incorrect approvals before recommending any rollout. No customer study or measured time saving is claimed.

## Synthetic benchmark | V17

The local run flagged 500 repeated records and 100 invalid quantities with zero clean rows flagged. The dirty batch was blocked. A separately generated clean copy loaded 2,000 orders, including 1,500 historical amounts across 150 customers. Simulated reviewers answered 28 questions for 20 agreements across five distinct rules. All 120 held-out amounts matched and none of 20 pending approvals succeeded. One Node run took 47 ms including validation and replay, excluding fixture generation and UI rendering. Runtime varies by machine. These figures do not estimate customer savings or success rates on real records.
