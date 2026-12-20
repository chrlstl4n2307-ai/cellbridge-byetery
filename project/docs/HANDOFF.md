# Development handoff

Updated 2026-12-20, America/Santiago. Original H0 preparation was on 2026-12-06. The previous published source checkpoint is `1ea23624acb6741f3fd91bab3f7e8725c1c80f4c`; obtain the current published revision using `git rev-parse HEAD` after pulling main.

## Current verification

- Restored individual files; local simulation completed all four HTTP transitions with Node 24.16.0.
- H0 confirmed: four active Testnet accounts; company 20 USDC; plant authorized USDC trustline; all three historical receipts checked, no preparation repeated. See [H0 verification](H0-VERIFICATION.md).
- H1 in progress: retrieved deployed Swagger, corrected request types and required fields, pinned Stellar SDK 17.5.0, implemented account preflight, payload generator, decoded XDR and RPC simulation checks. `npm test`: 9/9, synthetic fixtures. New escrow transactions: 0/4.
- V2 atomic approve/release schema confirmed. H2, H3 and H5 pending. H4 independently completed while H1 was blocked; see [Reflector](H4-REFLECTOR.md).

## H1 assessment (2026-12-20)

Stellar Raven confirmed the official Soroban recording-mode authorization and Stellar asset mechanics documentation. Direct provider Swagger supplies the exact REST schema. Feasibility: high for the unsigned build, estimated difficulty 6/10. The owner supplied the H0 addresses. Remaining risks are valid API access, any provider factory/constructor differences, manual wallet availability and envelope expiry. Acceptance requires successful live unsigned response, verified auth tree, matching Testnet simulation, owner signature and confirmed contract deployment. Estimated 10–25 minutes after local API-key setup and wallet access if provider workings match the documented source. Simplest recovery is to inspect the provider's V2 Lab and compare its unsigned transaction with the same role and asset checks.

## Continue from any machine

1. Pull `main`, enter `project`, use Node 24, run `npm ci` and `npm test`.
2. Create ignored `.env` from `.env.example`, using the public addresses in [H0 verification](H0-VERIFICATION.md). Set the V2 Beta API key locally.
3. `npm run escrow:preflight`; `npm run escrow:payload -- CB-2026-001` (if the ignored payload is absent).
4. `npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only`. If an existing unsigned envelope is present, use `npm run escrow:inspect`. Inspect errors and resolve any uncertain attempt before preparing again.
5. If inspection and RPC simulation match, owner manually authorizes/signs with Varial 5 and explicitly approves submission. Confirm the transaction and contract state before H2.
6. H2: verify V2 fund endpoint, sign with Varial 3, confirm 10 gross USDC in escrow. H3: record lot/date/description/hash, sign milestone with Varial 4, use atomic approve/release with Varial 3, confirm net and fee. H4: optional Reflector SEP-40 read-only quote. H5: presentation UI, README, pitch and video script with verified public evidence.

GitHub main holds the source. Do not commit `.env`, private keys, signed XDR or other ignored local records. The demo is in-memory; actual receipts must be independently confirmed and recorded in docs. Byetery and the InstaWards wallets are outside this repo.

2026-12-20 14:30 UTC — H1 provider build returned HTTP 401; read-only probe confirmed `AUTH_INVALID_CREDENTIAL`. No unsigned envelope, signatures or escrow transactions. The local rejection was archived and a corrected V2 Beta credential is required. Previous published checkpoint: `a533acb5ecb102bbbf0ac6b687cd0cc2d167a5df`.

2026-12-20 14:32 UTC — H4 live read-only quote verified via RPC and local HTTP route: 0.99983061531962 USD per external USDC, timestamp 14:30 UTC, ledger 6350693. 11/11 automated tests passed. Previous published checkpoint: `32d74606fa889d44b28b2e7f8c56e01f957e514c`. H1 remains the immediate transaction priority.

2026-12-20 14:37 UTC — H1 direct V2 factory fallback prepared a real unsigned XDR using the same active Trustless Work factory corroborated via its official Viewer sample and Horizon Testnet deployment. Local XDR inspected, RPC enforcing simulation matched at ledger 6350765. Owners must manually sign and authorize submission with Varial 5. Proposed contract, unsigned hash, fee and expiration are in [H1 preflight](H1-LIVE-PREFLIGHT.md). Updated API key still returned 401. 11/11 tests passed. New project escrow transactions remain 0/4. Previous published checkpoint: `43a91dcc40755dca15ed2bc7c23564aebbaa1473`.

2026-12-20 14:43 UTC — owner selected the API path, direct candidate archived. API credential accepted (HTTP 200). New API-generated unsigned XDR passed exact Testnet inspection and RPC enforcing simulation at ledger 6350836 after corroborating the updated factory and WASM/ABI on chain. Varial 5 owner signature and submission pending. Current candidate and deadline are in [H1 preflight](H1-LIVE-PREFLIGHT.md); no confirmed escrow transactions yet. Previous published checkpoint: `c40902168b2e497341346ab48ec22f563fe78d53`.

2026-12-20 — While the owner prepares manual signing, the local UI now exposes an editable battery lot, evidence date and description and hashes the versioned manifest. End-to-end simulation and live Reflector HTTP route reproduced; 12/12 tests pass. Architecture, dated changelog, pitch and 90-second script are prepared. H3 on-chain evidence and H5 transaction proof remain pending. Previous published checkpoint: `b4943b2ead0d83efc94ee6826bbbcea404de8fc0`.

2026-12-20 14:52 UTC — H1 COMPLETED. The owner chose the official API and manually signed with Varial 5 and submitted through Stellar Lab. RPC SUCCESS, Horizon successful, matching contract state and provider read HTTP 200. Final hash and contract in [H1 deployment](H1-DEPLOYMENT.md). New project escrow transactions: 1/4. Next H2: company Varial 3 deposits exactly 10 test USDC; confirm real balance and transfer. Previous checkpoint `35ceb357506df66fc07c97eb2286f67ff044e558`.

2026-12-20 14:54 UTC — H2 unsigned fund prepared via V2 API with exactly 10 USDC transfer authorization and sole Varial 3, simulated at ledger 6350960; see [H2 funding preflight](H2-FUNDING-PREFLIGHT.md). Await owner wallet approval and submission. 12/12 tests passed. Previous published checkpoint: `22bc201bf710ce5638ef0e4e5b1fbe312f861e38`.

2026-12-20 18:41 UTC — H2 COMPLETED. RPC SUCCESS, Horizon receipt and exact nested Circle SAC transfer, escrow balance 10 USDC, company 10 USDC and plant 0. See [H2 funding](H2-FUNDING.md). Previous expired envelope archived after rechecking balance zero. New project escrow transactions 2/4. Next H3 evidence and atomic release. Previous published checkpoint `d1fe917f66ddcb0310a25225e25c301c8c4fbbc1`.

2026-12-20 18:43 UTC — H3 sample evidence manifest and digest produced, unsigned V2 milestone update built and inspected with Varial 4 only; enforcing simulation succeeded at ledger 6353713. Await manual signature and submission. 12/12 tests pass. See [H3 preflight](H3-EVIDENCE-PREFLIGHT.md). Previous checkpoint `ab131f5ef084c28914ca699b4009abc96ff90d20`.

2026-12-20 18:46 UTC — H3 milestone evidence confirmed. Owner Varial 4 signed and submitted; RPC SUCCESS/Horizon successful, exact `sha256:` reference stored under completed milestone 0, approval count 0, escrow 10 USDC. See [H3 evidence](H3-EVIDENCE.md). New escrow transactions 3/4. Next atomic approval/release with Varial 3. Previous checkpoint `7aca5fbbea5181ae7713f54a9a66fdaa1f84d49f`.

2026-12-20 18:49 UTC — final H3 atomic approve/release XDR prepared through V2 API; verified exact Varial 3 authorization and matching two simulated transfers, 9.97 USDC receiver, 0.03 protocol, zero platform. RPC sim ledger 6353777 and 12/12 tests pass. Await manual signature and submission. See [release preflight](H3-RELEASE-PREFLIGHT.md). Previous checkpoint `ad34c35b4b5aef83a8ce92ffcd9981f1a2b7f149`.

2026-12-20 18:51 UTC — H3 COMPLETED. Owner Varial 3 manually signed and submitted atomic approve/release. RPC SUCCESS, matching Horizon receipt, released true, approval 1/1, correct evidence, escrow zero, plant 9.97 USDC, fee recipient 0.03 USDC. See [H3 release](H3-RELEASE.md). All 4/4 new escrow transactions confirmed. Next H5: show verified receipt run in evaluation UI, finalize documentation and smoke/visual verification. Previous checkpoint `701ecacb9c4033af3657dfdd76eaf989b8e8c918`.
