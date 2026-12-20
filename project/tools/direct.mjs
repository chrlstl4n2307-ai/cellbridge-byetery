import { randomBytes } from 'node:crypto';
import {
  Address, BASE_FEE, Contract, Networks, TransactionBuilder, nativeToScVal, rpc, scValToNative, xdr, hash,
} from '@stellar/stellar-sdk';
import { RPC } from './preflight.mjs';
import { APPROVED_WASM, FACTORY, deriveEscrowId } from './inspect.mjs';

const address = value => new Address(value);
const sc = (value,type) => nativeToScVal(value,{type});
const struct = fields => nativeToScVal(fields,{
  type:Object.fromEntries(Object.keys(fields).map(key=>[key,['symbol',null]])),
});
const vec = values => xdr.ScVal.scvVec(values);

export function escrowProperties(payload) {
  const r=payload.roles;
  const m=payload.milestones[0];
  return struct({
    engagement_id:payload.engagementId,title:payload.title,description:payload.description,
    amount:sc(100_000_000n,'i128'),platform_fee:sc(0,'u32'),receiver_memo:sc(0,'u32'),released:false,
    roles:struct({admin:address(r.admin),platform:address(r.platform),receiver:address(r.receiver),
      approvers:r.approvers.map(address),service_providers:r.serviceProviders.map(address),
      release_signers:r.releaseSigners.map(address),dispute_resolvers:r.disputeResolvers.map(address),observers:[]}),
    trustline:struct({address:address(payload.trustline.contractId)}),
    dispute:struct({is_disputed:false,reason:'',resolved:false}),
    milestones:vec([struct({description:m.description,status:'pending',evidence:'',
      approvals:struct({target:sc(1,'u32'),approval_count:sc(0,'u32'),approved_by:[]})})]),
  });
}

// Fallback to the published V2 factory. RPC preparation is a read-only simulation.
export async function directDeploy(payload,server=new rpc.Server(RPC,{timeout:20_000})) {
  const [network,account,wasmEntry,factoryWasm]=await Promise.all([
    server.getNetwork(),server.getAccount(payload.signer),
    server.getContractData(FACTORY,sc(['ApprovedWasmHash'],'symbol')),
    server.getContractWasmByContractId(FACTORY),
  ]);
  if(network.passphrase!==Networks.TESTNET) throw new Error('Direct builder network mismatch');
  const wasm=scValToNative(wasmEntry.val.contractData.val);
  if(!(wasm instanceof Uint8Array) || Buffer.from(wasm).toString('hex')!==APPROVED_WASM ||
      Buffer.from(hash(factoryWasm)).toString('hex')!==APPROVED_WASM) {
    throw new Error('Factory WASM has changed since the confirmed provider example');
  }
  const salt=randomBytes(32);
  const signer=address(payload.signer).toScVal();
  const wasmVal=nativeToScVal(wasm);
  const tx=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET})
    .addOperation(new Contract(FACTORY).call('tw_new_single_release_escrow',
      signer,wasmVal,nativeToScVal(salt),sc('initialize_escrow','symbol'),
      vec([escrowProperties(payload)]),vec([signer,wasmVal])))
    .setTimeout(900).build();
  const prepared=await server.prepareTransaction(tx);
  return {mode:'UNSIGNED_UNVERIFIED',origin:'DIRECT_V2_FACTORY',unsignedXdr:prepared.toXDR(),
    txHash:Buffer.from(prepared.hash()).toString('hex'),proposedContractId:deriveEscrowId(FACTORY,salt)};
}
