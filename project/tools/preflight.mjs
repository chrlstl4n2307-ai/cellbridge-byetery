import { Asset, Networks, StrKey } from '@stellar/stellar-sdk';
import { SAC } from '../src/escrow.mjs';

export const HORIZON = 'https://horizon-testnet.stellar.org';
export const RPC = 'https://soroban-testnet.stellar.org';
export const ISSUER = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';

export function roleAddresses(env) {
  const roles = {
    company: env.COMPANY_ADDRESS,
    plant: env.PLANT_ADDRESS,
    admin: env.ADMIN_ADDRESS,
    disputeResolver: env.DISPUTE_RESOLVER_ADDRESS,
  };
  const addresses = Object.values(roles);
  if (!addresses.every(a => typeof a === 'string' && StrKey.isValidEd25519PublicKey(a)) ||
      new Set(addresses).size !== addresses.length) {
    throw new Error('Configure four distinct, checksum-valid public Testnet account addresses');
  }
  return roles;
}

function stroops(value) {
  if (typeof value !== 'string' || !/^\d+(\.\d{1,7})?$/.test(value)) {
    throw new Error('Unexpected balance format from Horizon');
  }
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, '0'));
}

async function get(path, fetcher) {
  const response = await fetcher(HORIZON + path, {
    redirect: 'error', signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error('Horizon Testnet read failed: HTTP ' + response.status);
  return response.json();
}

export async function checkWallets(env, fetcher = fetch, {requireFunding=true}={}) {
  const roles = roleAddresses(env);
  if (new Asset('USDC', ISSUER).contractId(Networks.TESTNET) !== SAC) {
    throw new Error('Circle USDC issuer and Testnet SAC do not match');
  }
  const [network, ledgerPage, ...accounts] = await Promise.all([
    get('/', fetcher),
    get('/ledgers?order=desc&limit=1', fetcher),
    ...Object.values(roles).map(address => get('/accounts/' + address, fetcher)),
  ]);
  if (network.network_passphrase !== Networks.TESTNET) throw new Error('Network mismatch');
  const ledger = ledgerPage._embedded.records[0];
  const reserve = BigInt(ledger.base_reserve_in_stroops);
  const wallets = Object.entries(roles).map(([role, address], i) => {
    const account = accounts[i];
    if (account.account_id !== address) throw new Error('Horizon returned the wrong account');
    const native = account.balances.find(b => b.asset_type === 'native');
    if (!native) throw new Error('Missing native balance for ' + role);
    const minimum = reserve * BigInt(2 + account.subentry_count + account.num_sponsoring - account.num_sponsored);
    const available = stroops(native.balance) - stroops(native.selling_liabilities) - minimum;
    if (available <= 0n) throw new Error('No available XLM above reserve for ' + role);
    const usdc = account.balances.find(b => b.asset_code === 'USDC' && b.asset_issuer === ISSUER);
    if (role === 'company' || role === 'plant') {
      if (!usdc?.is_authorized) throw new Error('Missing authorized Circle USDC trustline for ' + role);
      if (requireFunding && role === 'company' && stroops(usdc.balance) - stroops(usdc.selling_liabilities) < 100_000_000n) {
        throw new Error('Company has less than 10 spendable Testnet USDC');
      }
      if (role === 'plant' && stroops(usdc.limit) - stroops(usdc.balance) - stroops(usdc.buying_liabilities) < 100_000_000n) {
        throw new Error('Plant trustline has insufficient receive capacity');
      }
    }
    return { role, address, xlm: native.balance, availableXlmStroops: available.toString(),
      usdc: usdc?.balance ?? null, usdcAuthorized: usdc?.is_authorized ?? false };
  });
  return { network: Networks.TESTNET, observedAt: new Date().toISOString(), ledger: ledger.sequence,
    asset: 'USDC', issuer: ISSUER, sac: SAC, wallets };
}
