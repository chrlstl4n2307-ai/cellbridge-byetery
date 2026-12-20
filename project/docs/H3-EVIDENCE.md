# H3 — Confirmed evidence milestone

Confirmed on Stellar Testnet at 2026-12-20 18:46:56 UTC, ledger 6353752.

- [Transaction 1461aeb4…](https://stellar.expert/explorer/testnet/tx/1461aeb484caa6082b5dcc842e1a50b4f22da4cdfdfde58296a6b1470bf46cc3), RPC SUCCESS and Horizon successful.
- Varial 4 (`GBME…WTKU`) signed and submitted manually. The operation is `change_milestone_status` on the confirmed CellBridge escrow, milestone index 0, new status completed and exact `sha256:65b273d9eb6eeb677c5c44a410e28934b54b55dfa80bb6664136ff3eb07221d8` field.
- RPC escrow storage confirms `status: completed`, matching commitment, approval count 0 of required 1, released false. Direct SAC balance remains 10 USDC. Actual Stellar fee 62392 stroops (0.0062392 test XLM).
- The referenced [demonstration evidence](DEMO-EVIDENCE.json) binds the actual contract and sample lot, date and description. It is a Testnet attestation of a mock service scenario.

**Acceptance: 3/4 new escrow transactions confirmed.** Atomic approval and release pending.
