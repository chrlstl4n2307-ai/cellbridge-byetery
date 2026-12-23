![CellBridge × Byetery — Building trust in the circular economy](docs/assets/cellbridge-banner.png)

# CellBridge × Byetery

**Battery recycling escrow on Stellar · Build Your Bridge 2026**

[![CI](https://github.com/chrlstl4n2307-ai/cellbridge-byetery/actions/workflows/ci.yml/badge.svg?branch=docs%2Freadme-improvements&event=push)](https://github.com/chrlstl4n2307-ai/cellbridge-byetery/actions/workflows/ci.yml?query=branch%3Adocs%2Freadme-improvements)

CellBridge connects battery-lot recycling services with programmable B2B payments. A sponsoring company commits test USDC to an escrow, a recycling plant records a cryptographic evidence commitment, and the sponsor approves the milestone and releases payment through Trustless Work on Stellar.

The prototype completed an end-to-end **Stellar Testnet** run on December 20, 2026. It combines Byetery's battery-domain validation with a role-based escrow workflow and a locally runnable dashboard for inspecting the public receipts.

| Confirmed transactions | Funded | Plant received | Original tests |
| :---: | :---: | :---: | :---: |
| **4 / 4** | **10.00 test USDC** | **9.97 test USDC** | **15 / 15 passed** |

[Watch the demo](https://youtu.be/mcyYHGGor48) · [Explore the escrow](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM) · [Run locally](#getting-started)

> **Project scope** — This is a Testnet prototype with synthetic physical-service evidence and test assets with no monetary value. The [original submission](https://github.com/chrlstl4n2307-ai/cellbridge-byetery/commit/fc5603b0e7ede171a1de4e9e5154ccd6a54c4758) was delivered on December 20, 2026. Documentation, visual presentation and CI improvements on December 22–23 are post-hackathon work recorded in [PR #1](https://github.com/chrlstl4n2307-ai/cellbridge-byetery/pull/1).

## Contents

- [Getting Started](#getting-started) · [Demo](#demo) · [Verified Testnet Results](#verified-testnet-results)
- [The Problem](#the-problem) · [Our Solution](#our-solution) · [How It Works](#how-it-works)
- [How We Use Stellar](#how-we-use-stellar) · [Trustless Work V2](#trustless-work-v2-integration) · [Reflector](#reflector-integration)
- [Architecture](#architecture) · [Repository Structure](#repository-structure) · [Testing and Reproducibility](#testing-and-reproducibility)
- [Security and Limitations](#security-and-limitations) · [Roadmap](#roadmap) · [Author and License](#author-and-license)

## Getting Started

**Requirements** — Git and Node.js 24 (tested with 24.16.0). The evaluator needs no wallet, API key, environment file or database. An internet connection is required for fresh Stellar and Reflector reads.

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery/project
npm ci
npm test
npm start
```

Open [http://127.0.0.1:3100](http://127.0.0.1:3100).

1. Use **Testnet run** to inspect the confirmed escrow, four receipts, payment distribution, roles and SHA-256 commitment. Refresh the on-chain status and market quote with the read-only controls.
2. Use **Interactive demo** to enact the four local role-gated transitions. Enter sample evidence in the attestation step. This mode runs in memory.
3. Follow a receipt link or consult [Verified Testnet Results](#verified-testnet-results) to independently inspect the ledger.

To reproduce the exact original submission, check out `fc5603b0e7ede171a1de4e9e5154ccd6a54c4758` from the repository root before running the commands in `project/`. The [developer guide](project/README.md) separately documents wallet-authorized preparation of a new Testnet run.

## Demo

[![Watch the CellBridge × Byetery published demonstration on YouTube (2:58)](docs/assets/demo-thumbnail.png)](https://youtu.be/mcyYHGGor48)

**[Watch the published walkthrough (2:58)](https://youtu.be/mcyYHGGor48).** The preview uses the actual application dashboard; the running time is the one reported by YouTube. The [original pitch script](project/docs/PITCH-AND-VIDEO.md) is preserved as a historical planning document.

![CellBridge Testnet dashboard displaying the four confirmed transactions, 10 USDC funded, 9.97 USDC received and zero escrow balance](docs/assets/dashboard.png)

*Actual local application captured on December 22, 2026, with live contract state verified. The expanded captures show the payment, evidence, price reference and mobile view.*

<details>
<summary>Explore the payment, evidence, price reference and mobile view</summary>

### Payment distribution and evidence

| Payment distribution | Recycling evidence |
| --- | --- |
| ![Payment card showing gross test USDC, protocol fee, platform fee and net amount](docs/assets/payment-distribution.png) | ![Recycling evidence card showing sample declaration and on-chain SHA-256 commitment](docs/assets/recycling-evidence.png) |

### Reflector

![Reflector Pulse USDC/USD price and updated time shown by the real evaluator dashboard](docs/assets/reflector.png)

### Mobile

<img src="docs/assets/mobile.png" width="300" alt="CellBridge responsive Testnet dashboard at a 390 CSS pixel mobile viewport">

</details>

## The Problem

Battery recycling involves multiple organizations that need to coordinate a physical service, its documentation and its payment. Collection and processing records can be fragmented across systems. A sponsor must be able to review the evidence before releasing payment, while the recycling plant needs confidence that the agreed funds have been committed.

This creates a practical coordination problem. The participants need an auditable payment workflow tied to a particular battery lot and service milestone.

## Our Solution

CellBridge models a recycling order as a single-milestone stablecoin escrow. Its dashboard brings payment terms, role assignments, the evidence fingerprint and public transaction receipts into one view.

- The company funds the agreed service amount before work is attested.
- The plant records a versioned manifest for the lot and date, represented on-chain by a SHA-256 commitment.
- The company approves the completed milestone and releases the funds in an atomic operation.
- Both parties can inspect the public receipts and the resulting escrow balance.

Byetery contributes the battery-lot validation and visual foundation. CellBridge adds the escrow, wallet authorization workflow, verified receipts and read-only market context. See [reuse and provenance](project/docs/PROVENANCE.md) for the precise source files and original commit.

## How It Works

The completed campaign, `CB-2026-001`, uses four distinct Testnet wallet roles and one milestone.

```mermaid
flowchart TD
    A["Administrator · Varial 5"] -->|1. Create single-release escrow| E["Trustless Work V2 escrow"]
    C["Company · Varial 3"] -->|2. Fund 10 test USDC| E
    P["Recycling plant · Varial 4"] -->|3. Record SHA-256 sample evidence| E
    C -->|4. Approve and release milestone 0| E
    E -->|9.97 test USDC| P
    E -->|0.03 test USDC| F["Protocol fee recipient"]
    D["Dispute resolver · Varial 6"] -. Assigned role .-> E
```

The final transaction combines approval and release. The dispute resolver was assigned but did not need to act in the successful run.

**Evidence commitment.** The published [manifest](project/docs/DEMO-EVIDENCE.json) contains the version, order (escrow contract ID), battery lot, recycling date and description in a fixed field order. CellBridge hashes its compact UTF-8 JSON with SHA-256. The confirmed milestone stores `sha256:` followed by the digest.

The commitment allows the supplied manifest to be checked against the recorded fingerprint. Its contents are synthetic for this demonstration. Verification of an actual recycling service would require trustworthy evidence from the physical process and independent review.

## How We Use Stellar

| Technology | Role in CellBridge |
| --- | --- |
| **Stellar Testnet** | Public transaction settlement and independently inspectable ledger receipts. |
| **Soroban** | Trustless Work's deployed smart-contract escrow and milestone state. |
| **Circle Testnet USDC** | The issued asset is accessed by the escrow through its Stellar Asset Contract (SAC). |
| **Varial + Stellar Lab** | The owner inspects, signs and manually submits each transaction with the intended wallet. |
| **Stellar RPC + Horizon** | Transaction execution, token transfer events, account/trustline data and current contract state. |

The SDK uses Testnet's network passphrase explicitly. The company and plant have authorized USDC trustlines, and the four role addresses are recorded in the [receipt manifest](project/docs/LIVE-RECEIPTS.json). Asset identity is fixed to the Circle Testnet issuer and its corresponding SAC.

References: [Stellar Asset Contract](https://developers.stellar.org/docs/tokens/stellar-asset-contract) · [Circle USDC addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses) · [Varial signing guide](https://developers.stellar.org/docs/build/guides/freighter/sign-soroban-xdrs) · [H0 verification](project/docs/H0-VERIFICATION.md).

## Trustless Work V2 Integration

CellBridge integrates the **Trustless Work V2 Beta Single Release** API and the provider's Soroban escrow contract. The service amount is fixed at 10 test USDC with one approval target and zero platform fee.

| Phase | V2 endpoint (base: `/escrow/single-release/v2`) | Contract function |
| --- | --- | --- |
| Create | `POST /deploy` | `tw_new_single_release_escrow` |
| Fund | `POST /fund` | `fund_escrow` |
| Attest | `POST /change-milestone-status` | `change_milestone_status` |
| Approve + release | `POST /approve-and-release-milestones` | `approve_and_release_milestones` |

The lifecycle CLI verifies the unsigned envelope's network, invocation, roles, relevant arguments and authorization footprint, and checks its Testnet simulation. Release inspection also checks the expected recipient amounts in the SAC transfer events. The owner then signs via Varial and submits manually through Stellar Lab. Each confirmed hash is independently checked before proceeding.

[Provider V2 API reference](https://beta.api.trustlesswork.com/docs/single-release/v2) · [Trustless Work documentation](https://docs.trustlesswork.com/trustless-work) · [Developer guide](project/README.md).

## Reflector Integration

The dashboard reads the **Reflector Pulse SEP-40** oracle on Stellar Testnet for an external USDC/USD price reference. The Node service simulates `base`, `decimals`, `resolution` and `lastprice` calls and validates the returned quote, timestamp and empty authorization set. The interface labels quotes stale after three resolution intervals and reports unavailability when reads fail.

On December 23, 2026 at 03:05:57 UTC, RPC returned **0.99984863936331 USD per external USDC**, with a 03:05 UTC quote timestamp (ledger `6394299`). The feed was fresh at that check. The quote provides market context for the nominal service amount. Settlement remains the fixed 10 Testnet USDC contract amount.

[Pulse contract](https://stellar.expert/explorer/testnet/contract/CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63) · [SEP-40 specification](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0040.md) · [Reflector verification](project/docs/H4-REFLECTOR.md).

## Verified Testnet Results

**Escrow** [`CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM`](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM)

All four lifecycle transactions executed successfully on December 20, 2026. The December 22–23 documentation reviews independently retrieved each receipt from Stellar RPC and Horizon, checked its target contract, function and source account, inspected successful SAC transfer events and reread the contract state.

| Lifecycle | UTC, December 20 | Ledger | Receipt |
| --- | --- | ---: | --- |
| Escrow created | 14:52:01 | 6350933 | [`eb933601…`](https://stellar.expert/explorer/testnet/tx/eb93360146875f071cf8b5026b93a89e6c4f6c41d4dd957e389d2d3059d3db6d) |
| Funded | 18:41:21 | 6353685 | [`68bbc92d…`](https://stellar.expert/explorer/testnet/tx/68bbc92d044e69a92e86c953a52fcffd6b38f506bc037cc5f3e2d6b6c379068f) |
| Evidence recorded | 18:46:56 | 6353752 | [`1461aeb4…`](https://stellar.expert/explorer/testnet/tx/1461aeb484caa6082b5dcc842e1a50b4f22da4cdfdfde58296a6b1470bf46cc3) |
| Approved and released | 18:51:26 | 6353806 | [`5bfbd528…`](https://stellar.expert/explorer/testnet/tx/5bfbd52858b954a3d6b92cb5159a1602c635a938aca3440073cf9729bf71ad1d) |

| Settlement | Confirmed amount (test USDC) |
| --- | ---: |
| Gross funded | 10.00 |
| Recycling plant | **9.97** |
| Trustless Work protocol fee (0.3% for this run) | 0.03 |
| Platform fee | 0.00 |
| Final escrow balance | **0.00** |

The atomic release receipt contains exactly two successful SAC transfers, 9.97 to the plant and 0.03 to the protocol fee recipient. The network transaction fees total 0.2139256 test XLM, accounted for separately from USDC. At ledger `6394299`, the escrow was released, undisputed, with one of one milestone approvals, the published evidence commitment and a zero SAC balance.

**Evidence SHA-256**

```text
65b273d9eb6eeb677c5c44a410e28934b54b55dfa80bb6664136ff3eb07221d8
```

This digest was independently recomputed from the sample manifest and matched the on-chain milestone. Public receipts attest to execution on Testnet. The physical recycling description is demonstration data.

[Full receipt JSON](project/docs/LIVE-RECEIPTS.json) · [Deployment](project/docs/H1-DEPLOYMENT.md) · [Funding](project/docs/H2-FUNDING.md) · [Evidence](project/docs/H3-EVIDENCE.md) · [Release](project/docs/H3-RELEASE.md) · [Final verification](docs/FINAL-REVIEW-2026-12-23.md).

## Architecture

The application is a small Node.js 24 service with a responsive HTML/CSS/JavaScript dashboard, a pinned Stellar SDK and a separate unsigned-XDR lifecycle CLI. No database setup is needed for the evaluator.

```mermaid
flowchart TD
    UI["Browser dashboard"] --> S["Node.js service"]
    S --> J["Published receipts"]
    S --> M["In-memory simulator"]
    S --> R["Stellar RPC"]
    R --> E["V2 escrow + USDC SAC"]
    R --> O["Reflector Pulse"]
    CLI["Lifecycle CLI"] --> API["Trustless Work V2 API"]
    API --> X["Unsigned XDR"]
    X --> L["Stellar Lab inspection + simulation"]
    L --> W["Varial manual signing"]
    W --> E
```

The read-only dashboard refreshes escrow and oracle state from RPC, with the published receipt snapshot available if live state cannot be reached.

[Architecture details](project/docs/ARCHITECTURE.md) · [Source provenance](project/docs/PROVENANCE.md).

## Repository Structure

```text
.
├── README.md
├── checkpoint.mjs         Original portable checkpoint
├── .github/workflows/ci.yml
├── docs/
│   ├── assets/            Banner and actual application captures
│   ├── README-AUDIT-2026-12-22.md
│   └── FINAL-REVIEW-2026-12-23.md
└── project/
    ├── public/            Responsive evaluator interface
    ├── src/               HTTP service, simulator and RPC reads
    │   └── vendor/        Reused Byetery domain validators
    ├── tools/             V2 unsigned-XDR preparation and inspection
    ├── test/              Node.js test suite
    ├── docs/              Architecture, receipts, manifest and handoff
    ├── .env.example       Public configuration template
    ├── package.json
    └── package-lock.json
```

## Testing and Reproducibility

| Check | Original delivery, Dec 20 | Documentation review, Dec 23 |
| --- | --- | --- |
| Node.js | 24.16.0 | 24.16.0 |
| `npm ci` | Completed | Completed from a clean checkout |
| `npm test` | 15/15 passed | 15/15 passed |
| Real receipts | 4/4 | 4/4 reverified |
| Browser walkthrough | Passed | Passed desktop, all four simulated actions and 390 px mobile layout |
| Hosted CI | — | [15/15 passed on Node.js 24](https://github.com/chrlstl4n2307-ai/cellbridge-byetery/actions/runs/51234681840) |

The test suite verifies role gating, duplicate and out-of-order actions, hashing and manifest consistency, deployment XDR validation, fund/release constraints, Reflector decimal scaling and authorization, and provider-response handling. [GitHub Actions](.github/workflows/ci.yml) installs the locked dependencies and runs this fixture-based suite on Node.js 24. The workflow requires no provider credentials or signing operations. Network results are verified independently through the public ledger.

For a read-only check with the application running:

```sh
curl http://127.0.0.1:3100/api/testnet/receipts
curl http://127.0.0.1:3100/api/testnet/status
curl http://127.0.0.1:3100/api/oracle/quote
```

On Windows PowerShell, use `curl.exe` or `Invoke-RestMethod`. Public RPC history has a bounded retention window, and Testnet may reset. The dashboard labels receipt-snapshot fallback accordingly.

[Developer handoff](project/docs/HANDOFF.md) · [Changelog](project/CHANGELOG.md) · [December 22 audit](docs/README-AUDIT-2026-12-22.md) · [Final documentation review](docs/FINAL-REVIEW-2026-12-23.md).

## Security and Limitations

- This project has been demonstrated on **Stellar Testnet**, with test tokens and synthetic physical-service evidence. Production deployment and real customer adoption remain outside the demonstrated scope.
- SHA-256 commits to the manifest bytes. Authenticating a physical service would require independent evidence collection, review and potentially attestation by a trusted party.
- Wallet keys, signed XDR and provider credentials belong in private local custody. The unsigned CLI has network, role and transaction inspection controls. The local evaluator has no signing authority.
- The single-milestone scenario shows the successful release path. Dispute resolution, cancellation, multi-release and production operational controls need additional engineering and testing.
- Testnet resets, RPC history retention, provider changes and stale or unavailable oracle data can affect future reads.
- The December 22 dependency audit flagged a high-severity Axios advisory through the pinned Stellar SDK (two affected package entries). Dependency remediation and security review are pending. See [GHSA-6746-99mh-37fc](https://github.com/advisories/GHSA-6746-99mh-37fc) and the [audit record](docs/README-AUDIT-2026-12-22.md).

## Roadmap

| Next milestone | Intended outcome |
| --- | --- |
| Evidence assurance | Verify signed recycling certificates, evidence access and lot-level traceability with independent partners. |
| Escrow resilience | Extend testing for disputes, cancellation, expiry and recovery, including contract integration cases. |
| Production readiness | Remediate dependencies, assess security, privacy, custody and regulatory obligations, and validate operations before considering Mainnet. |
| Pilot evaluation | Establish measurable acceptance criteria with prospective recycling participants. |

These are proposed directions following the hackathon proof of concept.

## Author and License

CellBridge × Byetery was submitted for Build Your Bridge 2026 by [@chrlstl4n2307-ai](https://github.com/chrlstl4n2307-ai). The repository preserves the prior public Byetery source provenance and distinguishes it from the CellBridge hackathon implementation.

The repository is publicly viewable. A project license has yet to be selected by the owner. See [provenance](project/docs/PROVENANCE.md) for the reused source references.
