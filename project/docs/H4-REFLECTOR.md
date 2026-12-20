# H4 — Reflector price context

Completed as an independent read-only capability while the H1 provider credential was being corrected on December 20, 2026.

Reflector's [Testnet orchestrator configuration](https://orchestrator-testnet.reflector.network/config) identifies Pulse oracle `CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63`, USD base, external USDC symbol and 14 decimals. Stellar Raven located the primary [SEP-40 interface](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0040.md) and [Reflector repository](https://github.com/reflector-network/reflector-contract). The provider's Pulse interface calls are `base`, `decimals`, `resolution` and `lastprice`.

## Confirmed live response

- Source: Stellar Testnet RPC, ledger 6350693. Read at 2026-12-20 14:32:05 UTC.
- Price observation: 2026-12-20 14:30:00 UTC, 0.99983061531962 USD per external USDC.
- Nominal service context: 10 USDC × quote = 9.99830615319620 USD.
- Feed resolution: 300 seconds. Quote was fresh at observation. The UI marks a quote stale after three resolution intervals.

All RPC invocations were simulated to read contract data. Returned authorizations were empty. The account used for simulation is the public H0 company account. No chain transaction was submitted or fee charged by this quote operation. The escrow remains fixed at 10 Testnet USDC. Testnet assets have no monetary value; the external price is market context.

## Reproduce

Run `npm ci`, `npm test`, and `npm start` from `project`. Open http://127.0.0.1:3100 and select Refresh quote, or query `/api/oracle/quote` on the local server. The service returns source, price, nominal valuation, UTC observation, contract ID, ledger, resolution and stale status. The UI shows unavailability if RPC fails, allowing the local escrow demo to continue.

## Assessment

Feasibility high; difficulty 3/10. Key risk: stale/unavailable Pulse data or Testnet reset. The UI labels stale quotes and gracefully reports failed requests. Acceptance: official provider-selected Pulse contract, actual RPC reads, no requested authorization, validated USD base, decimals, timestamp and nominal service amount in the English UI. Completed with real response and HTTP smoke check. If the feed becomes unavailable, continue the fixed-price escrow workflow.
