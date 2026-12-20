import { Account, Contract, Networks, TransactionBuilder, nativeToScVal, rpc, scValToNative } from '@stellar/stellar-sdk';

// The provider lists this read-only Pulse oracle in its Testnet orchestrator config.
export const ORACLE = 'CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63';
const RPC = 'https://soroban-testnet.stellar.org';
// Public H0 account, used as simulation source only. No wallet access is needed.
const READ_SOURCE = 'GDB6KFQ6WPP6Y72GACEMBOBQLJMCPGFSPLHQSNKLFGT2COBXZ3HIVP7R';

function decimal(value, precision) {
  const digits = value.toString().padStart(precision + 1, '0');
  return precision === 0 ? digits : digits.slice(0, -precision) + '.' + digits.slice(-precision);
}

export async function readQuote(server = new rpc.Server(RPC,{timeout:15_000}), now = Date.now) {
  const [network, account] = await Promise.all([server.getNetwork(),server.getAccount(READ_SOURCE)]);
  if (network.passphrase !== Networks.TESTNET) throw new Error('Oracle network mismatch');
  const oracle = new Contract(ORACLE);
  async function read(method,...args) {
    const tx = new TransactionBuilder(new Account(READ_SOURCE,account.sequenceNumber()), {
      fee:'100',networkPassphrase:Networks.TESTNET,
    }).addOperation(oracle.call(method,...args)).setTimeout(60).build();
    const simulation = await server.simulateTransaction(tx);
    if (!rpc.Api.isSimulationSuccess(simulation) || rpc.Api.isSimulationRestore(simulation) ||
        !simulation.result || simulation.result.auth.length !== 0) {
      throw new Error('Oracle read failed or requested authorization');
    }
    return { value:scValToNative(simulation.result.retval), ledger:simulation.latestLedger };
  }
  const symbol = nativeToScVal(['Other','USDC'],{type:'symbol'});
  const [base,decimals,resolution,last] = await Promise.all([
    read('base'),read('decimals'),read('resolution'),read('lastprice',symbol),
  ]);
  const precision = decimals.value;
  const interval = resolution.value;
  const price = last.value?.price;
  const timestamp = Number(last.value?.timestamp);
  if (base.value?.[0] !== 'Other' || base.value?.[1] !== 'USD' ||
      !Number.isInteger(precision) || precision < 0 || precision > 18 ||
      !Number.isInteger(interval) || interval <= 0 || typeof price !== 'bigint' || price <= 0n ||
      !Number.isSafeInteger(timestamp) || timestamp <= 0) {
    throw new Error('Unexpected Reflector price feed data');
  }
  const observed = now();
  const age = Math.floor(observed / 1000) - timestamp;
  if (age < -interval) throw new Error('Oracle timestamp is unexpectedly in the future');
  return { source:'Reflector Pulse · Stellar Testnet', contractId:ORACLE, pair:'USDC/USD',
    price:decimal(price,precision), nominalServiceUsd:decimal(10n*price,precision),
    updatedAt:new Date(timestamp*1000).toISOString(), observedAt:new Date(observed).toISOString(),
    ledger:last.ledger, resolutionSeconds:interval, stale:age > interval*3 };
}
