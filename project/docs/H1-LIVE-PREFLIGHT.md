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
5. The adapter checks normal unsigned XDR, Testnet-specific hash, sole source and operation, factory, proposed ID derivation, WASM hash, constructor, escrow properties in on-chain units and authorization tree. It simulates on Stellar Testnet RPC in recording mode and compares authorizations and initialization state.
6. If inspection stops, preserve the local response and investigate before signing. If it passes, review again in Stellar Lab Testnet and obtain the owner's manual Varial 5 signature and explicit submission authorization. After submission verify the successful transaction and actual contract state.

Run `npm run escrow:inspect` to repeat checks for an existing unsigned envelope. Initiate any new preparation after resolving the previous local attempt. An unsigned XDR can expire, so recheck the live state.

## Sources

- [Trustless Work V2 public Testnet announcement](https://www.trustlesswork.com/escrow-times/news-v2-testnet)
- [V2 Testnet contract source and public factory ID](https://github.com/Trustless-Work/trustlesswork-smart-contract-stellar/tree/single-release-develop-v2)
- [Stellar transaction simulation](https://developers.stellar.org/docs/learn/fundamentals/contract-development/contract-interactions/transaction-simulation) (located through Stellar Raven).
- [Circle USDC issuer list](https://developers.circle.com/stablecoins/usdc-contract-addresses)

The fixture tests exercise the public contract method structure. The first live XDR still requires inspection. The factory identifier is pinned from the provider's public V2 Testnet branch; a differing factory must be corroborated before signing.

### Live provider attempt (2026-12-20 14:30 UTC)

The repeated H0 preflight passed at ledger 6350673. The first unsigned deploy request returned HTTP 401. A separate read-only provider request confirmed `AUTH_INVALID_CREDENTIAL`. No unsigned envelope was returned. The owner is correcting the V2 Beta credential locally. The adapter now records definitive 401/403 authorization rejections in ignored `.local/` archives, allowing a corrected key to be retried without overwriting previous evidence. Ambiguous failures still retain the preparation marker.
