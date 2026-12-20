# H3 — Confirmed atomic approval and release

Confirmed on Stellar Testnet at 2026-12-20 18:51:26 UTC, ledger 6353806.

- [Transaction 5bfbd528…](https://stellar.expert/explorer/testnet/tx/5bfbd52858b954a3d6b92cb5159a1602c635a938aca3440073cf9729bf71ad1d), RPC SUCCESS and Horizon successful.
- Varial 3 (`GDB6…VP7R`) manually signed and submitted the `approve_and_release_milestones` call to [CellBridge escrow](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM) for milestone 0.
- RPC storage verifies `released: true`, milestone `completed`, `approval_count: 1`, `target: 1`, approved_by Varial 3, and the exact evidence hash reference. Provider read also reports released true and zero balance.
- Actual receipt's successful Circle SAC transfer events:

| Destination | USDC |
| --- | ---: |
| Varial 4 plant | 9.9700000 |
| Trustless Work fee recipient `GDDL743M3SOW6GN4HOAKU5ACA7QN36ERFBXNHY5BS7HOR2DPOSGMRCYF` | 0.0300000 |
| Platform | 0.0000000 |
| **Gross** | **10.0000000** |

The actual protocol fee equals 0.3%; it matches the preview. Direct read-only SAC balances at verification: company 10 USDC, plant 9.97 USDC, escrow 0 USDC. Actual release Stellar network fee 46668 stroops (0.0046668 test XLM); the four lifecycle transactions charged a total of 2139256 stroops (0.2139256 test XLM). These fees and balances are Testnet values.

**Acceptance: 4/4 new escrow transactions confirmed. H1, H2 and H3 completed end-to-end.**
