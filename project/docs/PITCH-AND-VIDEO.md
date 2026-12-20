# Pitch and 90-second video script

## Pitch

Recycling companies and battery owners need a practical way to tie service payments to accountable milestones. CellBridge × Byetery connects battery-lot traceability with a programmable B2B recycling payment. The sponsor commits an agreed 10 USDC service amount in a single-release escrow. The plant records the lot, date and description of the completed service and commits the evidence with SHA-256. The sponsor reviews the attestation and approves the milestone for release. Trustless Work V2 manages escrow authorization on Stellar, Varial provides manual wallet signatures, and Reflector supplies a read-only market price reference. The same approach can serve repair, recovery and circular material supply chains.

## 90-second recording script

| Time | Show on screen | Narration |
| --- | --- | --- |
| 0–14 s | CellBridge title, campaign and lot | “Battery recycling services need accountable milestones and predictable payment. CellBridge connects Byetery's traceability expertise to programmable escrow on Stellar.” |
| 14–28 s | Campaign amount, four role assignments, H0 verification | “For this demonstration we use one recycling service, ten test USDC, one approval and four clearly assigned actors. The sponsor funds and approves, the recycler submits evidence and receives the payment.” |
| 28–43 s | Escrow creation and funding screens | “Trustless Work V2 constructs the escrow workflow. The user reviews the transaction and authorizes it through their Varial wallet. The service amount is fixed before funding.” |
| 43–60 s | Evidence form, submit, SHA-256 | “The recycler enters a battery lot, date and service description. CellBridge creates a SHA-256 commitment that lets an evaluator identify the exact submitted attestation.” |
| 60–76 s | Approval, release and actual receipts if available | “The company reviews the evidence and signs the approval and release. We can inspect the escrow state and payment on Stellar once those transactions confirm.” |
| 76–90 s | Reflector quote, GitHub, closing title | “Reflector gives us a live USD market reference, while the agreed test-USDC amount remains fixed. CellBridge makes recycling evidence and service payment part of one reproducible workflow.” |

Use the simulation badge throughout any locally simulated action. Display actual Stellar Explorer links, escrow state and confirmed net payment only after H1–H3 succeed. As of 2026-12-20 14:43 UTC, H0 and Reflector have live read evidence, the API-generated V2 deploy envelope has passed inspection and simulation, and the new escrow has zero confirmed transactions. Re-record the transaction segments after confirmed execution.
