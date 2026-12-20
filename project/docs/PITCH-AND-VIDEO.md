# Pitch and 90-second video script

## Pitch

Recycling companies and battery owners need accountable milestones and predictable payment. CellBridge × Byetery connects battery-lot traceability with programmable B2B recycling escrow. A sponsor commits the agreed service amount, the plant records the lot, date and service description with a SHA-256 commitment, and the sponsor approves and releases payment. Trustless Work V2 manages escrow authorizations on Stellar, Varial supplies user-controlled signatures, and Reflector provides a live market reference.

Our Testnet demonstration executed all four steps. The company locked 10 USDC, the recycling plant recorded a sample evidence commitment, and an atomic approval/release paid the plant 9.97 USDC with 0.03 USDC protocol fee. Every step has a successful public Stellar receipt. The framework can also apply to other accountable circular material services.

## 90-second recording script

Start on the app's **Testnet run** view at http://127.0.0.1:3100. Use the actual receipts, and optionally switch to the interactive simulation to show evidence input. The verified test transaction history uses a sample recycling attestation.

| Time | Show on screen | Narration |
| --- | --- | --- |
| 0–14 s | Campaign title, lot and payment summary | “Battery recycling services need accountable milestones and predictable payment. CellBridge connects Byetery’s traceability expertise to programmable escrow on Stellar.” |
| 14–28 s | Roles and first two receipts | “We use a ten-USDC Testnet service, one approval and four wallet roles. Varial 5 created the Trustless Work V2 escrow, and Varial 3 funded it with ten USDC.” |
| 28–43 s | Evidence card, exact SHA-256, third transaction | “The plant records the battery lot, date and sample service description. A SHA-256 commitment binds that attestation to the escrow. Varial 4 recorded the hash on the completed milestone.” |
| 43–59 s | Approval 1/1, fourth receipt and contract link | “The company then approved and released payment in one transaction. Stellar confirms one approval, completed evidence and the released contract state.” |
| 59–74 s | Distribution panel and balance | “The actual payment was nine point nine seven USDC to the plant, with zero point zero three USDC protocol fee and zero platform fee. The escrow balance is zero.” |
| 74–90 s | Reflector quote, repository and closing title | “Reflector provides a live USDC market reference. Four confirmed Testnet receipts, reproducible code and a separate interactive demo show how CellBridge ties evidence and service payment together.” |

[Verified receipt history](LIVE-RECEIPTS.json) · [Repository](https://github.com/chrlstl4n2307-ai/cellbridge-byetery)
