# CellBridge coding instructions

- Use Node.js 24 and the pinned package lock. Keep changes portable (Windows, Linux, macOS).
- Work only in this repository, not Byetery, B44/B46/B51, or InstaWards repositories.
- Stellar Testnet only; no secret or signed XDR in source/history. No automated signing, funding, mainnet, or submission. All actual wallet operations must be explicitly approved and manually executed by owner after XDR inspection.
- Use Trustless Work V2 Single Release, one milestone, 10 gross test USDC, four distinct actors. Verify the current provider schema before live calls; do not guess API payloads or treat simulation as chain evidence.
- Keep demo and actual results visually and logically separate. A hash is not a verified chain receipt; inspect successful transaction and expected contract event / state.
- Prefer small tested commits. Update docs/HANDOFF.md with actual date, verification commands, result and next task before pushing. No backdating.
- Run npm test before pushing.
