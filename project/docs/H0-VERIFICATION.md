# H0 wallet verification — December 20, 2026

Original preparation: December 6, 2026, as confirmed by the owner.

Read-only Horizon Testnet verification at 2026-12-20 14:24:49 UTC, latest observed ledger 6350606:

| Role | Public address | XLM | Circle USDC | USDC trustline |
| --- | --- | ---: | ---: | --- |
| Varial 3, company | GDB6KFQ6WPP6Y72GACEMBOBQLJMCPGFSPLHQSNKLFGT2COBXZ3HIVP7R | 9999.9999700 | 20.0000000 | Authorized |
| Varial 4, plant | GBME5FOBWGGD3VL65O3CZ55E34T4MDDEE63YAOEFPW34GNE3VF57WTKU | 9999.9999800 | 0.0000000 | Authorized |
| Varial 5, admin | GA7IITVL5ERR7YZFI4WUJ4A4UZIEYQD2222UCOOADJEF66TD56OCY5GT | 9999.9999900 | — | Not required |
| Varial 6, dispute resolver | GD7FBRPVPF5MI532OQAMW2PP2RVQ45CJKQJUJXPHMYFH4GN4564R2L6Z | 9999.9999900 | — | Not required |

Circle's Testnet issuer is `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`. The SDK derives `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA` from that issuer/code and the Testnet network passphrase.

Historical transactions were independently fetched from Horizon with `successful: true` and their operations checked for the expected role address, asset and amount:

| Historical operation | Ledger | Receipt |
| --- | ---: | --- |
| Company USDC trustline | 6101546 | [ece53ad9…](https://stellar.expert/explorer/testnet/tx/ece53ad9c91eb359a4f6ae1f43ca5fdcce615b7a75de0f0e4bc269b411cdba45) |
| Plant USDC trustline | 6101550 | [480c2a91…](https://stellar.expert/explorer/testnet/tx/480c2a915ca51967750925f506fd5e31c2c31a2f11ffc7b1b0b261de600bea39) |
| Company 20 test USDC faucet payment | 6101671 | [8039458e…](https://stellar.expert/explorer/testnet/tx/8039458ef63ba4dfe252ab495a180544146dae0b28f2bc577806ad430a489d56) |

The preparation remains valid. No H0 transaction was repeated. These historical receipts predate the escrow implementation.

Reproduce using `npm run escrow:preflight` with public addresses in local `.env`. The live data source is Horizon Testnet. The account/trustline query documentation was located through Stellar Raven ([Horizon Retrieve an Account](https://developers.stellar.org/docs/data/apis/horizon/api-reference/retrieve-an-account)).
