# H1 — V2 Single Release deploy preflight

Verified on December 20, 2026. The deployed provider's OpenAPI is accessible at [Swagger](https://beta.api.trustlesswork.com/docs/single-release/v2) and its [initializer](https://beta.api.trustlesswork.com/docs/single-release/v2/swagger-ui-init.js).

## Provider request

`POST /escrow/single-release/v2/deploy` with `x-api-key`.

- Required fields: `signer`, `engagementId`, `title`, `description`, `roles`, `amount` (number), `platformFee` (number in percent), `trustline`.
- Roles: `approvers`, `serviceProviders`, `releaseSigners`, `disputeResolvers` arrays; `platform`, `receiver`, `admin` strings. Optional `observers` defaults to empty.
- Trustline: `contractId` selects the USDC SAC.
- Milestones: one with `description`, `status: "pending"`, `approvalsTarget: 1`.
- Response: `unsignedXdr`, `txHash` and deploy-specific `contractId` (predicted).

The current Swagger also confirms `POST /fund` with `contractId`, `signer`, numeric `amount`; `POST /change-milestone-status` with `contractId`, `serviceProvider`, `updates: [{index, newStatus, newEvidence}]`; and `POST /approve-and-release-milestones` with `contractId`, `signer`, `milestoneIndexes`. Each returns an unsigned transaction. V2 allows combined approval/release when the signer has both roles.

## Procedure

1. Copy `.env.example` to ignored `.env`. Enter the four public H0 addresses and the V2 Beta API key locally. See [H0 verification](H0-VERIFICATION.md).
2. Run `npm run escrow:preflight`. It checks all four Testnet accounts, reserve-adjusted XLM, authorized USDC trustlines, company spendable 10 USDC and plant receiving capacity. Circle's issuer derives the pinned SAC on Testnet.
3. Run `npm run escrow:payload -- CB-2026-001` to create ignored `deploy.local.json`. Review the campaign and roles. It refuses to overwrite an existing file.
4. Run `npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only`. It repeats H0 and calls the deploy builder. It stores the response in ignored `.local/unsigned-deploy.json` before inspection. On an uncertain response, the marker prevents accidental duplicate preparation.
5. The adapter checks normal unsigned XDR, Testnet-specific hash, sole source and operation, factory, proposed ID derivation, WASM hash, constructor, escrow properties in on-chain units and authorization tree. It simulates the prepared envelope on Stellar Testnet RPC in enforcing mode and compares authorizations and initialization state. The direct builder records authorizations during RPC preparation.
6. If inspection stops, preserve the local response and investigate before signing. If it passes, review again in Stellar Lab Testnet and obtain the owner's manual Varial 5 signature and explicit submission authorization. After submission verify the successful transaction and actual contract state.

Run `npm run escrow:inspect` to repeat checks for an existing unsigned envelope. Initiate any new preparation after resolving the previous local attempt. An unsigned XDR can expire, so recheck the live state.

## Sources

- [Trustless Work V2 public Testnet announcement](https://www.trustlesswork.com/escrow-times/news-v2-testnet)
- [V2 Testnet contract source and public factory ID](https://github.com/Trustless-Work/trustlesswork-smart-contract-stellar/tree/single-release-develop-v2)
- [Stellar transaction simulation](https://developers.stellar.org/docs/learn/fundamentals/contract-development/contract-interactions/transaction-simulation) (located through Stellar Raven).
- [Circle USDC issuer list](https://developers.circle.com/stablecoins/usdc-contract-addresses)

The provider repository contained an older inactive Testnet ID. The active factory and WASM were independently corroborated as described below.

### Live provider attempt (2026-12-20 14:30 UTC)

The repeated H0 preflight passed at ledger 6350673. The first unsigned deploy request returned HTTP 401. A separate read-only provider request confirmed `AUTH_INVALID_CREDENTIAL`. No unsigned envelope was returned. The owner is correcting the V2 Beta credential locally. The adapter now records definitive 401/403 authorization rejections in ignored `.local/` archives, allowing a corrected key to be retried without overwriting previous evidence. Ambiguous failures still retain the preparation marker.

## Direct V2 factory fallback

The provider's [Viewer example source](https://github.com/Trustless-Work/escrow-viewer/blob/main/src/lib/escrow-constants.ts) names a Testnet V2 single-release example, `CC2GJZ542YODRMWBM3IHDDIFSEYXK47A7X5Z35YDNJKYBKTUVMJNEP37`. Its successful historical [deployment transaction](https://stellar.expert/explorer/testnet/tx/d2216c96f65e2f9d7fd44ff41820247c57d03b5d9f4fc2fd49c994ae1683fb39) calls `tw_new_single_release_escrow` on `CCHE5NOCJGOHHVAI753UPH5XZXKBXYYVIFN74KH4E7K7YA7443H6HGCK`. RPC confirmed this live factory instance and its ApprovedWasmHash as `bc85dd1f2c66babe97eb30a36e12896d572351dc16edea69a85b8f9962f2aae7`. The factory WASM hash matches. The example is provider-owned historical evidence.

If the API credential is rejected, use `npm run escrow:prepare-direct -- deploy.local.json --confirm-testnet-unsigned-only` after resolving any existing local preparation. This builds the same V2 invocation and escrow struct using the Stellar SDK. RPC prepares it without signing or sending, and the regular inspector validates the exact prepared envelope. API-side indexing has not been verified.

## CellBridge prepared envelope — 2026-12-20 14:37 UTC

The direct unsigned envelope passed XDR inspection and enforcing-mode RPC simulation at ledger 6350765. Sole source and authorizer: Varial 5. Factory deploy plus one initialize child; no other authorization. 10 gross test USDC, one pending milestone, approval target one, platform fee zero; all roles and Circle SAC matched. Maximum fee 1380085 stroops (0.1380085 test XLM); simulated resource fee 1379972 stroops. Expiration 2026-12-20 14:52:33 UTC.

Pending identifiers (no deployment receipt):
- Proposed contract: `CBAFISN6EMAT5CZCB22OMQ4UHXNXC5HVZMPGCZLVGUW6NISTULXEKJTJ`.
- Unsigned Testnet hash: `44933008cbcaaca3c8447e19ddcc5eac8b5482f85efd1183fcf87c35179f2a71`.

Owner chooses the direct envelope or a new API-generated envelope. Use only one after inspection. The unsigned XDR is held in ignored local files and expires. No project escrow transaction has been submitted or confirmed.

## Authenticated API candidate — 2026-12-20 14:43 UTC

The owner chose the official API path. The earlier direct candidate was archived locally. A new V2 API key passed the read probe (HTTP 200), and the deploy builder returned a real unsigned XDR. The API now uses factory `CD4UZWN7MRMW7B6C74F6ES4YMKTZGGN6UBRSDCA5QKNQSRZYS6EPTZEQ`, deployed December 8, 2026, with approved WASM `20acea4875ad1fa39b538e922f2561b5df7685cafe871958e87693e6d259b9c3`. RPC confirmed matching factory WASM and approved hash. Its exported specification includes the V2 single-release deploy, initialize, fund, milestone status and atomic approve/release functions with the expected types. The original public Viewer example used an earlier factory.

The exact API envelope passed the inspector and RPC enforcing simulation at ledger 6350836. No additional signers or authorizations: Varial 5 source-account authorization covers the factory deploy plus initialization of the predicted contract. 10 gross test USDC, one pending milestone and approval target 1, platform fee 0, Circle SAC and four role addresses matched. Maximum fee 1380759 stroops (0.1380759 test XLM); simulated resource fee 1380646 stroops. Envelope expiry 2026-12-20 14:48:08 UTC.

- Proposed contract (pending): `CDZYHR4MPYOBR3WT4ZQE3IJ3PGAIQBQCEE6MVTYB2ZOI33H26UH2J4SJ`
- Expected transaction hash (unsigned): `12836040341131ad90b1f919b4368205fe591ef1bb34814a1fbe65ac845bc82f`

Only this API-generated candidate is authorized for owner review; the earlier direct candidate has been archived. Manual Varial 5 signing and submission are pending. No escrow receipt has been confirmed yet. If this candidate expires, first verify its transaction and predicted contract are absent, archive it locally and request a fresh envelope.
