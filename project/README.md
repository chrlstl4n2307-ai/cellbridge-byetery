# CellBridge × Byetery

**Build Your Bridge Hackathon 2026 · Stellar Testnet**

CellBridge is a B2B recycling escrow prototype: a company locks a fixed test-USDC amount, a recycling plant submits an evidence commitment, and the company approves and releases the payment. An evidence commitment is an attestation, not independent proof of physical recycling.

## Run on any PC

Node.js 24, Git; no external dependencies for the local demo. On Windows PowerShell, macOS or Linux:

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery
npm ci
npm test
npm start
```

Open http://127.0.0.1:3100. Complete the four simulated actions (admin, company, plant, company). Enter a fictional evidence reference; inspect its SHA-256 commitment. No wallet, API key, database or real funds are required.

## Status

- **Working local simulation:** role-gated four-step workflow, fixed 10 USDC, one milestone, evidence commitment, activity and visibly separate simulation state.
- **New live integration:** Testnet-only V2 unsigned deploy adapter, tested with synthetic API responses; deployed request schema and a real unsigned XDR remain unverified.
- **No on-chain escrow transactions verified.** No real sign/submit logic. Reflector remains optional and pending.

See [H1 preflight](docs/H1-LIVE-PREFLIGHT.md), [handoff](docs/HANDOFF.md), and [Byetery code provenance](docs/PROVENANCE.md). The original Byetery project predates the contest. New code is tracked separately with actual commit dates. No Mainnet, historical proof relabeling, custody, or secrets in Git.
