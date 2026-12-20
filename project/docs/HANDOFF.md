# Development handoff

Actual start: 2026-12-20 (America/Santiago). Original H0: 2026-12-06 (pre-event preparation, not new hackathon implementation).

## Plan
- H0: prior separate handoff reports four active Testnet roles, two USDC trustlines and faucet funding. Recheck balances; not independently verified here.
- H1: separate repo and portable demo; construct one unsigned Trustless Work V2 Single Release deploy XDR, inspect and sign without publishing first.
- H2: deploy then fund 10 USDC gross on Stellar Testnet.
- H3: submit one evidence milestone, approve and release; verify actual fee and net.
- H4: optional Reflector read-only quote with source/timestamp; freeze agreed USDC amount before funding.
- H5: public README, demo video, real transaction hashes and submitted link; no fabricated receipts.

## Roles
Company (Varial 3): funder, approver, release signer and platform (platform fee zero).
Plant (Varial 4): service provider and receiver.
Admin (Varial 5): admin and intended deploy signer.
Dispute resolver (Varial 6): separate from all three. All roles controlled by founder for this test.

## Portability
Use this new repo main as the source of truth. Pull before working; make small commits and push after each validated checkpoint. Do not copy node_modules or .env. Local secret configuration must be recreated separately on another PC. Do not commit signed XDR, keys, or personal data. Archive only verified public hashes and sanitized evidence in docs.

## Current status
2026-12-20: reusable baseline copied from the exact original commit. Local simulation and H1 unsigned-build adapter implemented. Run `npm ci`, `npm test`, and `npm start`. The live adapter's request shape is provisional and must be checked against Swagger; no external calls executed. The first real XDR has not been built. Real escrow transactions: 0/4 verified. H2–H5 pending. D3 and second InstaWards remain independent and unchanged.

The demo stores its synthetic run in the local server's memory; restart creates a new simulation. The authoritative portable code is Git, and the real escrow evidence should eventually be recorded as verified public transaction hashes in `docs/`. On another PC recreate your own ignored .env; never sync private keys or signed XDR.

### Verification at this checkpoint
- Node 24.24.0; npm ci (no dependencies), npm test: 7/7.
- HTTP smoke: HTML and assets served; all four demo operations returned success; SHA-256 commitment computed; stale revision rejected.
- Provider tests used controlled synthetic responses; no external call, signature or on-chain transaction.
- Browser rendering has not been visually verified in this environment.

### Restored source checkpoint (2026-12-20)
- Parent commit: `49ca7ea149e92ab35eb1723ea3c7d0bef8fa1417`. This commit restores the 21 checksum-verified individual files under `project/`; use `git rev-parse HEAD` to obtain the published checkpoint commit.
- Node 24.16.0: `npm ci`, `npm test` (7/7), `npm start` (HTTP 200). All four HTTP demo transitions and SHA-256 commitment reproduced locally on this machine.
- Real escrow transactions: 0/4. Next: fetch the live Swagger schema; recheck the H0 public role addresses and trustlines, prepare and inspect an unsigned deploy.
