# Architecture

CellBridge extends Byetery's battery traceability concept with one Trustless Work V2 Single Release escrow on Stellar Testnet. The completed run ties the service attestation and payment to four verifiable transactions.

## Components

| Component | Responsibility |
| --- | --- |
| Browser dashboard | Verified campaign, lot, payment distribution, role addresses, evidence hash and actual receipts; separate interactive local demo |
| Node.js service | Serves confirmed receipt snapshot, independently checks current Testnet state, provides the simulation and read-only Reflector endpoint |
| Lifecycle CLI | Creates canonical evidence commitment, constructs unsigned XDR via authenticated V2 API, decodes exact invocation and checks Testnet simulation |
| Trustless Work V2 API | Builds unsigned deployment, funding, milestone and atomic approval/release transactions |
| Varial + Stellar Lab | Owner-controlled Testnet accounts and manual signing/submission |
| Stellar RPC and Horizon | Network, accounts, trustlines, authorization, balance state, transaction receipts and token transfer verification |
| Reflector Pulse | SEP-40 external USDC/USD read-only quote |

```mermaid
flowchart LR
    A[Company] -->|10 USDC deposit| T[Trustless Work V2 escrow]
    P[Recycling plant] -->|SHA-256 commitment| T
    T -->|9.97 USDC release| P
    T -->|0.03 USDC fee| F[Trustless Work]
    D[CellBridge dashboard] --> N[Node service]
    N -->|Live RPC| T
    N -->|Receipt snapshot| J[Verified transaction record]
    N -->|Read-only| R[Reflector Pulse]
    C[Lifecycle CLI] -->|Build unsigned XDR| W[V2 API]
    W -->|Inspect and simulate| L[Stellar Lab]
    L -->|Manual user signature| V[Varial]
    V -->|Manual submission| T
```

The API is contacted using a credential kept in ignored local configuration. The frontend reads only public receipts, public contract state and public oracle data. The direct factory fallback was exercised as an unsigned simulation, then archived when the owner selected the API route. All four accepted lifecycle receipts came from the V2 API and manual Varial wallet submission.

## Evidence and money

The evidence commitment serializes a versioned JSON manifest in fixed field order: version, order identifier, battery lot identifier, recycling date and description. SHA-256 is computed over the UTF-8 JSON bytes. The sample [manifest](DEMO-EVIDENCE.json) is committed by the confirmed milestone and identifies its demonstration attestation.

The escrow amount is 10 gross Testnet USDC on Circle's Stellar Asset Contract. The company is funder, platform, approver and release signer. The plant is service provider and receiver. Admin and dispute resolver are distinct. The one atomic approval and release resulted in a real Testnet distribution of 9.97 USDC to the receiver and 0.03 USDC to Trustless Work, consistent with the 0.3% protocol fee, with zero platform fee. The verified balance is zero. Reflector contextualizes the service amount using an external market quote. Testnet units have no monetary value.

## Reproducibility

Source and lockfile reside in GitHub. Node.js 24 and `npm ci` reproduce the dashboard and simulator without credentials. The live CLI's secrets and envelopes stay in ignored local files. The published [receipt snapshot](LIVE-RECEIPTS.json) identifies actual chain transactions. Live refresh independently queries state; historical receipts remain available even if a future Testnet reset removes current state.

[H0 verification](H0-VERIFICATION.md) · [H1 deployment](H1-DEPLOYMENT.md) · [H2 funding](H2-FUNDING.md) · [H3 evidence](H3-EVIDENCE.md) · [H3 release](H3-RELEASE.md) · [Reflector](H4-REFLECTOR.md) · [Provenance](PROVENANCE.md)
