# H1 — live integration gate

**A live Trustless Work API build is NOT confirmed.** The adapter in `tools/tw.mjs` is tested with a synthetic provider response. Current Single Release V2 Swagger could not be retrieved in this workspace; the provisional request field assertions must be checked against the actual schema before use. Do not loosen role or asset checks to bypass errors.

1. Recheck H0 wallet activation, Varial 3's USDC balance, and both USDC trustlines in Stellar Testnet. The original H0 records were prepared on December 6.
2. In the Trustless Work V2 Single Release Swagger: https://beta.api.trustlesswork.com/docs/single-release/v2, open POST /escrow/single-release/v2/deploy and confirm exact request field types. Compare them with `validateDeploy`. Keep one milestone and 10 gross USDC, platform fee 0, approval target 1.
3. Set the API key and the four public addresses in local `.env` (copy `.env.example`). Never paste the key into Git, browser frontend or chat. Save the exact Swagger JSON as `deploy.local.json` (ignored).
4. Once checked and explicitly authorized for the Testnet unsigned build:
   ```sh
   npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only
   ```
   This calls only the fixed V2 deploy builder. The response is stored in ignored `.local/unsigned-deploy.json`. It cannot overwrite an existing prepared envelope. A predicted contract ID is not evidence of deployment.
5. Inspect the unsigned transaction in Stellar Lab XDR viewer, select Testnet, verify the source, actual Soroban invocation, authorizations, roles, one milestone, Circle USDC SAC, amount and fee. Simulate; manually sign only with the correct wallet. Do not submit before separate explicit approval. No automated sign/send code is included.
6. Implement the remaining three V2 calls only after verifying their deployed Swagger schemas and the first on-chain deployment. Confirm the actual protocol fee and net payout; distinguish local/unsigned/confirmed states.

Sources: [V2 Swagger](https://beta.api.trustlesswork.com/docs/single-release/v2), [V2 introduction](https://www.trustlesswork.com/escrow-times/dev-update-trustless-work-v2), [Circle Testnet USDC](https://developers.circle.com/stablecoins/usdc-contract-addresses), [Stellar Lab](https://lab.stellar.org/).
