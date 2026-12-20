# CellBridge × Byetery

**Build Your Bridge Hackathon 2026 · Stellar Testnet**

CellBridge is a B2B recycling escrow prototype. A company funds a fixed test-USDC service, a recycling plant submits an evidence commitment, and the company approves and releases the payment. The commitment identifies an attestation.

## Run on any PC

Node.js 24 and Git.

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery/project
npm ci
npm test
npm start
```

Open http://127.0.0.1:3100. Complete four simulated actions using the admin, company, plant, and company roles. Enter a synthetic evidence reference and inspect its SHA-256 commitment.

## Live integration

The Testnet-only CLI builds and inspects an unsigned Trustless Work V2 Single Release deployment. Configure local `.env` with the role public addresses and provider API key. Run the steps in [H1 preflight](docs/H1-LIVE-PREFLIGHT.md).

H0 public accounts, balances and historical trustlines were verified on December 20, 2026. V2 deploy request and response schemas were confirmed using live Swagger. Automated inspection tests reproduce synthetic envelopes. An official V2 API unsigned XDR was prepared, inspected and simulated on Testnet. Owner signature and deployment confirmed on Testnet. See [deployment receipt](docs/H1-DEPLOYMENT.md). The 10 USDC [funding receipt](docs/H2-FUNDING.md) is confirmed. The [milestone evidence commitment](docs/H3-EVIDENCE.md) is confirmed. [Atomic release](docs/H3-RELEASE.md) confirmed: plant receives 9.97 USDC, 0.03 protocol fee. **New escrow transactions confirmed: 4/4.**

The interface also shows a live Reflector SEP-40 price reference for the nominal service value. See [H4 quote evidence](docs/H4-REFLECTOR.md).

See [architecture](docs/ARCHITECTURE.md), [pitch and video script](docs/PITCH-AND-VIDEO.md), [changelog](CHANGELOG.md), [handoff](docs/HANDOFF.md), [H0 verification](docs/H0-VERIFICATION.md), and [provenance](docs/PROVENANCE.md).
