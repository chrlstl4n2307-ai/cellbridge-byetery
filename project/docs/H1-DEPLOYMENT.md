# H1 — Confirmed escrow deployment

Confirmed on Stellar Testnet on 2026-12-20 at 14:52:01 UTC, ledger 6350933.

- Contract: [CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM)
- Confirmed transaction: [eb93360146875f071cf8b5026b93a89e6c4f6c41d4dd957e389d2d3059d3db6d](https://stellar.expert/explorer/testnet/tx/eb93360146875f071cf8b5026b93a89e6c4f6c41d4dd957e389d2d3059d3db6d)
- Signature source: Varial 5 (GA7I…Y5GT), one signature, one operation, active V2 factory `CD4UZWN7MRMW7B6C74F6ES4YMKTZGGN6UBRSDCA5QKNQSRZYS6EPTZEQ`.
- Actual Stellar fee: 1199673 stroops (0.1199673 test XLM).
- RPC `SUCCESS` and return value matched predicted contract. Horizon reported `successful: true`. RPC contract WASM matches the authenticated factory. The provider `GET /escrow/single-release/v2/{contractId}` returned HTTP 200, single-release, amount 10, balance 0.

The actual escrow storage has engagement `CB-2026-001`, Circle Testnet USDC SAC, amount 100000000 stroops, platform fee zero, unreleased/undisputed, one pending milestone, approval target one and all four agreed role addresses. The owner manually signed using Varial and manually submitted in Stellar Lab via RPC. Lab re-prepared the fee fields; the signed hash differs from unsigned hash `0414285d31f63f338274ff86de1a4417d809afca6cf028adb516ace9a57d8206`, while the returned contract ID is unchanged. The preceding expired envelope never deployed.

**Acceptance: 1/4 new escrow transactions confirmed.** Deposit, evidence and approval/release still pending at this checkpoint.
