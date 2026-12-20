# CellBridge × Byetery

**Build Your Bridge 2026 · Verified battery recycling escrow**

CellBridge connects battery recycling services to programmable B2B payments. A sponsor commits an agreed service amount, a recycling plant records an evidence commitment, and the sponsor approves and releases payment on Stellar.

## Verified Testnet result

The full Trustless Work V2 Single Release lifecycle was completed on December 20, 2026 with four manually authorized Varial transactions.

| Result | Confirmed value |
| --- | ---: |
| Escrow funded | 10.00 USDC |
| Plant received | 9.97 USDC |
| Trustless Work protocol fee | 0.03 USDC (0.3%) |
| Platform fee | 0.00 USDC |
| Final escrow balance | 0.00 USDC |
| Milestone approvals | 1 / 1 |

**[View CellBridge escrow contract](https://stellar.expert/explorer/testnet/contract/CDIENBHGN7NXVQ3E72EAYN2NZHL6LYEKD4I6JLPFX6QJBOBPH7VDOUJM)**

| Lifecycle step | Confirmed transaction |
| --- | --- |
| Create | [eb933601…](https://stellar.expert/explorer/testnet/tx/eb93360146875f071cf8b5026b93a89e6c4f6c41d4dd957e389d2d3059d3db6d) |
| Fund | [68bbc92d…](https://stellar.expert/explorer/testnet/tx/68bbc92d044e69a92e86c953a52fcffd6b38f506bc037cc5f3e2d6b6c379068f) |
| Record evidence | [1461aeb4…](https://stellar.expert/explorer/testnet/tx/1461aeb484caa6082b5dcc842e1a50b4f22da4cdfdfde58296a6b1470bf46cc3) |
| Approve and release atomically | [5bfbd528…](https://stellar.expert/explorer/testnet/tx/5bfbd52858b954a3d6b92cb5159a1602c635a938aca3440073cf9729bf71ad1d) |

The [sample evidence manifest](project/docs/DEMO-EVIDENCE.json) binds the contract ID, battery lot, date and description with SHA-256. The on-chain milestone stores its exact commitment. The sample is a demonstration attestation. Testnet USDC and XLM have no monetary value.

## Run the evaluator demo

Requires Node.js 24 and Git. No wallet, API key or database is required to view the verified run or use the interactive simulation.

```sh
git clone https://github.com/chrlstl4n2307-ai/cellbridge-byetery.git
cd cellbridge-byetery/project
npm ci
npm test
npm start
```

Open http://127.0.0.1:3100. The default **Testnet run** shows the actual confirmed receipts, evidence, roles and payment distribution with a refreshable live Stellar RPC balance. **Interactive demo** runs a separate local four-step sample workflow. The market reference reads Reflector Pulse on Testnet using SEP-40.

## Technical design

- Node.js 24, pinned Stellar SDK and local English responsive dashboard.
- Trustless Work V2 Beta authenticated API constructs unsigned XDR.
- Varial 3/4/5 perform user-controlled Testnet signing and submission.
- Circle Testnet USDC Stellar Asset Contract.
- Stellar RPC and Horizon independently corroborate the confirmed execution.
- Reflector provides a read-only external USDC/USD price reference.

[Architecture](project/docs/ARCHITECTURE.md) · [Reproduce a new Testnet run](project/README.md) · [Live receipts JSON](project/docs/LIVE-RECEIPTS.json) · [Reflector verification](project/docs/H4-REFLECTOR.md) · [Pitch and 90-second script](project/docs/PITCH-AND-VIDEO.md) · [Changelog](project/CHANGELOG.md) · [Handoff](project/docs/HANDOFF.md)

## Provenance

Byetery's prior battery-domain validation and stylesheet are documented at [provenance](project/docs/PROVENANCE.md). The escrow workflow, V2 integration, live transaction verification, Reflector integration and evaluator dashboard are CellBridge hackathon work. H0 wallet preparation dates from December 6 and was read-only rechecked on December 20. The original portable snapshot is preserved at [checkpoint.mjs](checkpoint.mjs); the maintained source is in [project/](project/).
