import { readFile } from 'node:fs/promises';
import { Networks, rpc } from '@stellar/stellar-sdk';
import { loadEscrow, sacBalance } from '../tools/lifecycle.mjs';
import { RPC } from '../tools/preflight.mjs';

function usdc(units) {
  const digits=units.toString().padStart(8,'0');
  return digits.slice(0,-7)+'.'+digits.slice(-7);
}

export async function readLiveStatus(server=new rpc.Server(RPC,{timeout:15_000})) {
  const receipts=JSON.parse(await readFile(new URL('../docs/LIVE-RECEIPTS.json',import.meta.url),'utf8'));
  const {contractId}=receipts;
  const company=receipts.roles[0].address;
  const [network,escrow,balance,ledger]=await Promise.all([
    server.getNetwork(),loadEscrow(server,contractId),sacBalance(server,contractId,company),server.getLatestLedger(),
  ]);
  if(network.passphrase!==Networks.TESTNET)throw new Error('RPC network mismatch');
  const {value}=escrow;
  const milestone=value.milestones[0];
  if(value.engagement_id!==receipts.lot||value.trustline.address!==receipts.assetContract||!milestone){
    throw new Error('Escrow terms mismatch');
  }
  return {contractId,network:'Stellar Testnet',ledger:ledger.sequence,observedAt:new Date().toISOString(),
    balance:usdc(balance),released:value.released,disputed:value.dispute.is_disputed,
    milestone:{status:milestone.status,approvalCount:milestone.approvals.approval_count,
      approvalTarget:milestone.approvals.target,evidence:milestone.evidence}};
}
