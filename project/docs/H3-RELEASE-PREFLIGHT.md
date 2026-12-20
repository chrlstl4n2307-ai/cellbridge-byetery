# H3 — Atomic approval and release preflight

2026-12-20 18:49 UTC. The confirmed milestone is completed, hash matches the sample manifest, approval count 0, release false, escrow balance 10 test USDC. Live V2 Swagger confirms `approve-and-release-milestones` and the on-chain contract spec includes `approve_and_release_milestones(signer, trustless_work_address, milestone_indices)`.

The authenticated provider's unsigned transaction authorizes only Varial 3 for index 0. No additional signer or child invocation in the user authorization tree. Enforcing simulation succeeded at ledger 6353777 and the successful contract token events show exactly two transfers from the escrow:

| Destination | Amount |
| --- | ---: |
| Plant receiver `GBME…WTKU` | 9.9700000 USDC |
| Provider fee `GDDL743M3SOW6GN4HOAKU5ACA7QN36ERFBXNHY5BS7HOR2DPOSGMRCYF` | 0.0300000 USDC |
| Platform | 0.0000000 USDC |

The 0.3% protocol fee matches the public V2 source's `TRUSTLESS_WORK_FEE_BPS = 30` ([fee calculator](https://github.com/Trustless-Work/trustlesswork-smart-contract-stellar/blob/single-release-develop-v2-cctp/contracts/escrow/src/modules/fee/calculator.rs)). The recipient was returned by the authenticated API and observed in the exact simulated transfers. Pending unsigned hash `bd786e155e87fc8e35faced343e2a7ccba979333a4730a55744fd005a390e54b`; deadline 2026-12-20 18:54:01 UTC; maximum 56762 stroops XLM network fee.

Acceptance requires manual Varial 3 signature/submission, successful chain receipt, approval count one/released true, escrow zero and actual 9.97 + 0.03 USDC distribution. Reproduce using `npm run escrow:release -- CONTRACT_ID --confirm-testnet-unsigned-only`. If expired, check actual approval, release and balances before rebuilding.
