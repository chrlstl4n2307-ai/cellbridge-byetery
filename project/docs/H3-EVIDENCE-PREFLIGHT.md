# H3 — Evidence preparation

2026-12-20 18:43 UTC. Feasibility high, difficulty 5/10. H2 confirmed, 10 USDC held on chain. Stellar Raven located authorization/receipt documentation and live Swagger confirms `change-milestone-status` and `approve-and-release-milestones`.

The sample record [DEMO-EVIDENCE.json](DEMO-EVIDENCE.json) describes a Testnet demonstration attestation for CB-2026-001, date 2026-12-20. It binds the actual escrow ID, lot, date and description using the versioned JSON SHA-256 commitment. It describes sample evidence rather than any physical event. Its digest is `65b273d9eb6eeb677c5c44a410e28934b54b55dfa80bb6664136ff3eb07221d8`.

A provider-built unsigned XDR with the sole Varial 4 source authorizes `change_milestone_status`, index zero, state `completed`, evidence reference `sha256:65b273d9eb6eeb677c5c44a410e28934b54b55dfa80bb6664136ff3eb07221d8`. No extra child authorizations. Testnet enforcing simulation succeeded at ledger 6353713. Pending hash `fbabf17ec754103fca353267951485032974529203252a216aeb62214996653d`, maximum 75765 stroops fee, expiry 2026-12-20 18:48:45 UTC.

Acceptance requires owner Varial 4 signature and submission, successful receipt and matching on-chain milestone. Then prepare the atomic release with Varial 3, inspect its roles, amount, recipient and protocol fee before signature, and verify actual payout and balance. Estimated 5–15 minutes with wallet access. If expiration occurs, reconcile the milestone state before requesting a fresh XDR.

Reproduce using `npm run escrow:attest -- CONTRACT_ID evidence.local.json --confirm-testnet-unsigned-only`. The input is the manifest fields battery, date, and description; the order ID is bound to the supplied contract. The exact unsigned candidate remains ignored in `.local/`.
