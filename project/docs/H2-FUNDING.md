# H2 — Confirmed escrow funding

Confirmed on Stellar Testnet at 2026-12-20 18:41:21 UTC, ledger 6353685.

- [Transaction 68bbc92d…](https://stellar.expert/explorer/testnet/tx/68bbc92d044e69a92e86c953a52fcffd6b38f506bc037cc5f3e2d6b6c379068f), RPC SUCCESS / Horizon successful.
- Varial 3 (`GDB6…VP7R`) signed and submitted manually via Stellar Lab. `fund_escrow` targets [the confirmed CellBridge contract](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM). Nested Circle SAC authorization transfers exactly 100000000 base units (10 USDC) from company to escrow.
- Actual Stellar fee: 830523 stroops (0.0830523 test XLM).
- Direct read-only SAC balance after confirmation: escrow 10 USDC, company 10 USDC, plant 0 USDC. Initial provider read briefly remained 0, so the independently observed SAC value is authoritative for the confirmed deposit.
- The earlier expired unsigned candidate was confirmed absent and archived. The fresh API XDR passed inspection and enforcing RPC simulation, then Lab re-prepared fee fields before signing.

**Acceptance: 2/4 new escrow transactions confirmed.** Next: submit a clearly labeled demonstration evidence commitment from Varial 4, then approve and release from Varial 3.
