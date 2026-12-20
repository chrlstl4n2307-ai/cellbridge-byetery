# H5 — Evaluator delivery verification

December 20, 2026. Feasibility high, difficulty 4/10: the full Testnet lifecycle, actual receipts and live oracle were available before the evaluator UI was finalized. Risks were source availability after Testnet reset, incorrect representation of simulated activity and small screen layout. The public receipt snapshot, read-only status refresh and separate interactive simulation provide a reproducible fallback.

## Acceptance

- Default English dashboard presents the actual campaign CB-2026-001, the verified contract, 10 USDC funded, 9.97 paid, 0.03 protocol fee, zero platform fee and zero escrow balance.
- All four successful transaction links and ledgers are present, with the correct roles, exact SHA-256 evidence commitment and approval 1/1.
- Reflector Pulse displays real external USDC/USD quote, source, observation and stale status.
- The simulation is accessible separately through a mode switch and can perform all four sample transitions without wallet or API credentials.
- GitHub contains the individual source files, pinned SDK/lockfile, ignored environment example, public evidence and receipts, English README, architecture, dates, pitch, 90-second script and handoff.

## QA results

- Node 24.16.0, clean `npm ci` (0 reported vulnerabilities), `npm test` 15/15. Unit and integration fixtures exercise role/order gates, commitments, unsigned XDR inspection, predicted payment amounts, zero extra funding requirement after deposit and receipt consistency. Actual transaction evidence is independent.
- HTTP 200 for local homepage; the receipt endpoint returned 4 transactions. Live RPC status confirmed released true, balance 0, approval 1/1 and matching evidence reference, with ledger 6353883 at QA. Reflector HTTP request returned 0.99980564770951 USDC/USD, fresh timestamp 2026-12-20 18:55 UTC.
- Browser rendered actual Testnet panel and four receipt links, wallet roles, source and quote. Verified the complete interactive demo workflow. Browser-based 390 CSS-pixel viewport test displayed a single-column layout and no horizontal overflow in both views. Restored desktop viewport and default Testnet view.

The app can be launched on any PC through the instructions in [README](../README.md). Record the actual view using the [90-second script](PITCH-AND-VIDEO.md) for external submission.
