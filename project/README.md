# CellBridge × Byetery — developer guide

**Build Your Bridge Hackathon 2026 · Stellar Testnet**

CellBridge ties a battery-lot recycling service to Trustless Work V2 Single Release. The company funds one milestone, the plant submits a SHA-256 evidence commitment, and the company authorizes payment.

## Evaluator demo

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery/project
npm ci
npm test
npm start
```

Use Node.js 24 (see `.nvmrc`). Open http://127.0.0.1:3100. The default page presents the confirmed Testnet run with four real receipt links, a read-only status refresh, payment and evidence. Select Interactive demo for the independent local role-gated workflow. Reflector queries the public Testnet RPC; the app continues to display the verified receipt snapshot if current network data is unavailable.

## Confirmed run

Contract `CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM`, campaign CB-2026-001. All four transactions confirmed:

- [H1 deploy](docs/H1-DEPLOYMENT.md), Varial 5, amount 10 USDC and one milestone.
- [H2 fund](docs/H2-FUNDING.md), Varial 3, actual 10 USDC escrow balance.
- [H3 attest](docs/H3-EVIDENCE.md), Varial 4, on-chain SHA-256 evidence reference.
- [H3 release](docs/H3-RELEASE.md), Varial 3, atomic approval and release, actual 9.97 USDC to plant and 0.03 USDC protocol fee, zero platform fee and zero remaining balance.
- [H4 Reflector](docs/H4-REFLECTOR.md), live SEP-40 USDC/USD read-only price reference.

The [receipt data](docs/LIVE-RECEIPTS.json) is a checked historical record. The UI also independently reads the current contract state and token balance. The demonstration evidence is explicitly sample data, not independent certification of an actual physical service.

## Prepare a new Testnet run

The CLI constructs unsigned XDR only; the owner inspects, signs with the assigned Varial wallet, manually submits via Stellar Lab, then checks the actual execution before the next phase.

1. Copy `.env.example` to ignored `.env`. Enter an organization-scoped Trustless Work V2 Beta API key locally. Set the four public Testnet addresses. The original H0 addresses and issuer/SAC are in [H0 verification](docs/H0-VERIFICATION.md).
2. Check balances and authorized trustlines using `npm run escrow:preflight`. The company must have 10 spendable test USDC and all accounts need sufficient test XLM. The plant needs an authorized Circle trustline with receiving capacity.
3. Generate the agreed 10 USDC payload: `npm run escrow:payload -- CB-2026-002`. The unique lot identifier here is an example. Review ignored `deploy.local.json`.
4. Prepare the deploy: `npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only`. See [H1 preflight](docs/H1-LIVE-PREFLIGHT.md). Copy the unsigned XDR from ignored `.local/unsigned-deploy.json` to Stellar Lab Testnet, simulate using **Enforce** because the prepared envelope contains the authorization footprint, sign with the admin (Varial 5) and manually submit via RPC. Confirm actual contract ID and receipt.
5. Prepare funding: `npm run escrow:fund -- CONTRACT_ID --confirm-testnet-unsigned-only`. Inspect the exact 10 USDC transfer from company, then sign with Varial 3 and manually submit. Verify the successful transaction and actual SAC balance.
6. Create ignored `evidence.local.json` with `battery` equal to the engagement identifier, a valid ISO `date`, and a 10–500 character `description`. For a test, use an explicitly synthetic description. Prepare: `npm run escrow:attest -- CONTRACT_ID evidence.local.json --confirm-testnet-unsigned-only`. Inspect the exact hash, sign with Varial 4, manually submit, and verify the stored evidence and completed status.
7. Prepare atomic release: `npm run escrow:release -- CONTRACT_ID evidence.local.json --confirm-testnet-unsigned-only`. Inspect one approval and exactly two successful simulated SAC transfers (9.97 USDC plant / 0.03 provider), sign with Varial 3, manually submit. Verify receipt, approval count and zero remaining balance, plus actual receiver transfer.

Every preparation writes a local marker to avoid accidental duplicate unsigned candidates. If a prepared XDR expires, confirm the pending transaction and current contract state before archiving its ignored local files and preparing again. Re-preparation in Stellar Lab may change the resource fee and hash. The actual signed/confirmed hash is the chain receipt.

The published page refers to the completed December 20 run; reproducing a new escrow does not automatically replace the verified receipt snapshot. Update a snapshot only after checking all four real receipts. Secrets, seeds and signed XDR must never be committed. The local simulator is memory-only; on-chain state is authoritative for the actual escrow.

## Project documentation

[Architecture](docs/ARCHITECTURE.md) · [Handoff](docs/HANDOFF.md) · [Evidence manifest](docs/DEMO-EVIDENCE.json) · [Receipt history](docs/LIVE-RECEIPTS.json) · [Published video](https://youtu.be/mcyYHGGor48) · [Historical pitch script](docs/PITCH-AND-VIDEO.md) · [Changelog](CHANGELOG.md) · [Provenance](docs/PROVENANCE.md)
