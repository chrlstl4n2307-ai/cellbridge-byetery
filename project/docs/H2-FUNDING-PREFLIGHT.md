# H2 — Funding preflight

2026-12-20 14:54 UTC. Feasibility high; difficulty 4/10. H1 confirmed. The repeated H0 and read-only SAC balance preflight confirms spendable company funds 20 USDC, plant circle trustline, escrow balance 0. V2 Swagger `/fund` requires contractId, signer, numeric amount. Stellar Raven located the official Soroban authorization documentation. We constructed an authenticated provider response, decoded the exact transfer authorization and re-simulated in enforcing mode.

- Contract `CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM`.
- Varial 3 sole source signer, 10.0000000 Circle Testnet USDC transferred from company to that contract with its `fund_escrow` root and SAC `transfer` child. No extra authorization.
- Unsigned hash `983ec6f426dec02c4499624187b614b88aefa6bdafeeffea71fed3c0cc02b3a9`; expiry 2026-12-20 14:59:16 UTC; fee maximum 938763 stroops (0.0938763 test XLM), simulated ledger 6350960.

Acceptance: owner Varial 3 signs and submits, then successful receipt, exact contract transfer and real escrow balance of 10 USDC. Expected 3–8 minutes with wallet access. If the envelope expires, verify its hash and current balance, archive the local attempt and request a new unsigned fund envelope. Do not repeat a confirmed deposit.

Reproduce with local `.env` and `deploy.local.json`: `npm run escrow:fund -- CONTRACT_ID --confirm-testnet-unsigned-only`. The ignored unsigned envelope is `.local/unsigned-fund.xdr`. No submission code.
