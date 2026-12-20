# Changelog

## 2026-12-20

- Restored 21 checksum-verified source files from the portable checkpoint, reproduced seven tests and the four-transition HTTP simulation; published all code individually.
- Rechecked pre-event H0 accounts and receipts on Testnet with read-only Horizon queries.
- Retrieved deployed Trustless Work V2 Single Release Swagger; validated DTOs, pinned Stellar SDK 17.5.0 and implemented unsigned XDR inspection.
- Diagnosed HTTP 401 credential rejection, verified a direct V2 factory fallback with no submission, then archived it when the owner chose the official API. A corrected API key passed authentication; the current V2 factory and approved WASM were independently confirmed.
- 14:52 UTC: H1 deployment manually signed by Varial 5; confirmed at ledger 6350933.
- 18:41 UTC: H2 funding signed by Varial 3; confirmed at ledger 6353685; escrow held 10 USDC.
- 18:46 UTC: H3 evidence signed by Varial 4; ledger 6353752 recorded the exact sample SHA-256 commitment.
- 18:51 UTC: H3 atomic approval and release signed by Varial 3; ledger 6353806, exact payout 9.97 USDC + 0.03 USDC provider fee; zero platform fee and escrow balance.
- H4: integrated Reflector Pulse SEP-40 read-only Testnet market reference, with timestamp and staleness feedback.
- H5: delivered live receipt and current-state evaluation dashboard, responsive English UI, isolated interactive simulation, architecture, handoff, receipt history, pitch and 90-second script. Verified 15 tests, HTTP real status/quote and end-to-end simulation, and browser responsive/mobile behavior.

All four new escrow transactions are confirmed. The original Byetery assets retain their source provenance, and the original H0 preparation dated 2026-12-06.
