# Architecture

CellBridge is the recycling service payment layer for Byetery's battery traceability concept. Its B2B workflow uses one Trustless Work V2 single-release escrow on Stellar Testnet.

## Components

| Component | Responsibility |
| --- | --- |
| Browser dashboard | Campaign and batch, role workflow, evidence commitment, source links, market quote |
| Node.js service | Local simulation state, evidence canonicalization, read-only Reflector RPC endpoint |
| Trustless Work V2 API | Constructs unsigned deploy and lifecycle transactions |
| Varial | External owner wallet for manual transaction signatures |
| Stellar Testnet | Executes authorized operations and stores contract state |
| Horizon / Stellar RPC | Account checks, asset trustline data, transaction confirmation, state and oracle reads |
| Reflector Pulse | External USDC/USD price reference using SEP-40 |

```mermaid
flowchart LR
  A[Company] -->|Funds and approves| T[Trustless Work escrow]
  P[Recycling plant] -->|Evidence and milestone status| T
  T -->|Authorized release| P
  D[CellBridge dashboard] --> N[Node service]
  N -->|Read-only| R[Reflector Pulse]
  N -->|SHA-256| E[Evidence manifest]
  N -->|Unsigned XDR| W[Trustless Work V2 API]
  W -->|Owner reviews| V[Varial wallet]
  V -->|Manual signed transaction| T
  T --> S[Stellar Testnet]
```

The direct verified factory fallback has been exercised as an unsigned transaction and successfully simulated. The owner chose the V2 API and the direct envelope was archived locally. The authenticated API returned a new unsigned XDR and its Testnet simulation succeeded.

## Evidence and money

The evidence commitment serializes a versioned JSON manifest in fixed field order: version, order identifier, battery lot identifier, recycling date and description. UTF-8 bytes are hashed using SHA-256. Changing any committed field changes the hash. This identifies the submitted attestation and is intended to be the evidence reference for the plant's V2 milestone update. On-chain submission is pending.

The escrow amount is 10 gross Testnet USDC on Circle's SAC. Company holds the funder, platform, approver and release signer roles. Plant is the service provider and receiver. Admin and dispute resolver are distinct. Platform fee is zero; the provider fee and actual net must be measured from the confirmed release. Reflector contextualizes the service amount using an external USDC market quote. The Testnet units carry no monetary value.

## Reproducibility

Source and lockfile reside in GitHub. Node.js 24 and `npm ci` reproduce the local app. Historical H0 receipts and Reflector output are in the docs. The live CLI's secrets and any unsigned or signed XDR stay in ignored local files. A proposed contract ID or RPC simulation does not establish a confirmed deployment.

See [H0 verification](H0-VERIFICATION.md), [H1 preflight](H1-LIVE-PREFLIGHT.md), [Reflector](H4-REFLECTOR.md), and [provenance](PROVENANCE.md).
