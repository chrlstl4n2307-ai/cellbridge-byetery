# CellBridge × Byetery

**Build Your Bridge 2026 · Verified Recycling Escrow**

A company funds a 10 USDC recycling service on Stellar Testnet, a plant submits an evidence commitment, and the company approves and releases the payment.

## Run the project

Use Node.js 24 and Git.

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery/project
npm ci
npm test
npm start
```

Open http://127.0.0.1:3100 for the interactive local simulation. No wallet or API key is needed for this mode.

Individual, actively maintained sources live in [project/](project/). The original portable snapshot remains available at [checkpoint.mjs](checkpoint.mjs).

## Live Testnet status — December 20, 2026

- H0: four public role wallets and both Circle USDC trustlines verified on Horizon. Company holds 20 test USDC.
- H1: live Swagger verified, unsigned adapter and XDR inspection tested with synthetic fixtures. V2 single-release escrow deployed and independently confirmed on Testnet. See [H1 receipt](project/docs/H1-DEPLOYMENT.md).
- **New on-chain escrow transactions confirmed: 4/4.**
- H4: Reflector Pulse USDC/USD live read-only quote integrated and verified on Testnet. See [quote evidence](project/docs/H4-REFLECTOR.md).
- H2: 10 USDC funding verified on Stellar Testnet. See [H2 receipt](project/docs/H2-FUNDING.md).
- H3: evidence commitment confirmed. See [H3 evidence receipt](project/docs/H3-EVIDENCE.md). [Atomic approval and release](project/docs/H3-RELEASE.md) confirmed. Plant received 9.97 test USDC.
- H5 final delivery pending.

See [project README](project/README.md), [handoff](project/docs/HANDOFF.md), [H0 verification](project/docs/H0-VERIFICATION.md), [live preflight](project/docs/H1-LIVE-PREFLIGHT.md), and [provenance](project/docs/PROVENANCE.md).
