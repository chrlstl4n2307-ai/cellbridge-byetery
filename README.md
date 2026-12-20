# CellBridge × Byetery

**Build Your Bridge 2026 · Verified Recycling Escrow**

A company locks a 10 USDC recycling service payment, a plant submits an evidence commitment, then the company approves and releases the funds. Proposed live integration: Trustless Work V2 Single Release on Stellar Testnet. Evidence is an attestation, not independent proof of physical recycling.

## Restore and run the current checkpoint

The tested source is published in [checkpoint.mjs](checkpoint.mjs) (21 files, with per-file SHA-256 integrity checks). Node.js 24 is required. The restore command creates `project/` and refuses to overwrite modified files. There are no external dependencies for the local simulation.

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery
node checkpoint.mjs
cd project
npm ci
npm test
npm start
```

Open http://127.0.0.1:3100. The local demo explicitly simulates four role-gated steps and shows the evidence commitment. No wallet or API key is needed.

## Status on December 20, 2026

- Local demo: 7 automated tests passed and HTTP workflow smoke test passed.
- Real V2 unsigned deploy adapter: implemented with synthetic API tests; exact deployed Swagger request schema and first real XDR still pending verification.
- **Real escrow transactions: 0/4 verified.** No on-chain signing, sending, live deposit or release.
- Reflector: optional; not yet implemented.

## Continue development from another PC

After restoration, read `project/AGENTS.md`, `project/docs/HANDOFF.md` and `project/docs/H1-LIVE-PREFLIGHT.md`. Commit the restored source files and future changes directly to this repository, never secrets or signed XDR. Run tests before each commit. Keep the original Byetery repo and data untouched.

The project's reused domain validator and CSS originate from [Byetery public commit 1a234e460be6124ebabd87e77b7f4042a64632f4](https://github.com/chrlstl4n2307-ai/Byetery/commit/1a234e460be6124ebabd87e77b7f4042a64632f4). Prior work and new hackathon work are distinguished in `project/docs/PROVENANCE.md`. The checkpoint was created on December 20, 2026. All real funds, Mainnet and historical award evidence are out of scope.
