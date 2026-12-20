import test from 'node:test';
import assert from 'node:assert/strict';
import { Account, Address, Networks, Operation, StrKey, TransactionBuilder, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { buildDeploy } from '../tools/tw.mjs';
import { deriveEscrowId, FACTORY, APPROVED_WASM, inspectDeploy, simulateDeploy } from '../tools/inspect.mjs';

const account = n => StrKey.encodeEd25519PublicKey(Buffer.alloc(32,n));
const env = { COMPANY_ADDRESS:account(1), PLANT_ADDRESS:account(2), ADMIN_ADDRESS:account(3), DISPUTE_RESOLVER_ADDRESS:account(4) };
const payload = buildDeploy(env);
const addr = value => new Address(value);
const val = (value,type) => nativeToScVal(value, {type});

function fixture({amount=100_000_000n, extraAuth=false, network=Networks.TESTNET}={}) {
  const r=payload.roles;
  const props = nativeToScVal({
    engagement_id:payload.engagementId, title:payload.title, description:payload.description,
    amount:val(amount,'i128'), platform_fee:val(0,'u32'), receiver_memo:val(0,'u32'),
    released:false, roles:{
      admin:addr(r.admin), platform:addr(r.platform), receiver:addr(r.receiver), approvers:r.approvers.map(addr),
      service_providers:r.serviceProviders.map(addr), release_signers:r.releaseSigners.map(addr),
      dispute_resolvers:r.disputeResolvers.map(addr), observers:[],
    },
    trustline:{address:addr(payload.trustline.contractId)},
    dispute:{is_disputed:false,reason:'',resolved:false},
    milestones:[{description:payload.milestones[0].description,status:'pending',evidence:'',
      approvals:{target:val(1,'u32'),approval_count:val(0,'u32'),approved_by:[]}}],
  });
  const salt=Buffer.alloc(32,5);
  const wasm=Buffer.from(APPROVED_WASM,'hex');
  const call=new xdr.InvokeContractArgs({
    contractAddress:addr(FACTORY).toScAddress(), functionName:'tw_new_single_release_escrow',
    args:[addr(payload.signer).toScVal(),nativeToScVal(wasm),nativeToScVal(salt),
      val('initialize_escrow','symbol'),xdr.ScVal.scvVec([props]),
      xdr.ScVal.scvVec([addr(payload.signer).toScVal(),nativeToScVal(wasm)])],
  });
  const func=xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(call);
  const children=extraAuth?[new xdr.SorobanAuthorizedInvocation({
    function:xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
      new xdr.InvokeContractArgs({contractAddress:addr(FACTORY).toScAddress(),functionName:'unexpected',args:[]})),
    subInvocations:[],
  })]:[];
  const auth=[new xdr.SorobanAuthorizationEntry({
    credentials:xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),
    rootInvocation:new xdr.SorobanAuthorizedInvocation({function:func,subInvocations:children}),
  })];
  const tx=new TransactionBuilder(new Account(payload.signer,'0'),{fee:'100',networkPassphrase:network})
    .addOperation(Operation.invokeHostFunction({func:xdr.HostFunction.hostFunctionTypeInvokeContract(call),auth}))
    .setTimeout(300).build();
  const proposedContractId=deriveEscrowId(FACTORY,salt);
  const result={unsignedXdr:tx.toXDR(),txHash:Buffer.from(tx.hash()).toString('hex'),proposedContractId};
  return {result,auth,retval:xdr.ScVal.scvVec([addr(proposedContractId).toScVal(),props])};
}

test('decodes exact Testnet deploy XDR and validates simulated identity and permissions',async()=>{
  const {result,auth,retval}=fixture();
  const inspection=inspectDeploy(result,payload);
  assert.equal(inspection.amount,10);
  assert.equal(inspection.authorizations[0].signer,payload.signer);
  const server={getNetwork:async()=>({passphrase:Networks.TESTNET}),
    simulateTransaction:async()=>({_parsed:true,latestLedger:1,minResourceFee:'10',transactionData:{},result:{auth,retval}})};
  assert.equal((await simulateDeploy(result,payload,server)).status,'SIMULATION_MATCHED');
});

test('rejects differing XDR amount, network-specific hash, predicted ID and extra authorization',()=>{
  assert.throws(()=>inspectDeploy(fixture({amount:110_000_000n}).result,payload),/escrow properties/);
  assert.throws(()=>inspectDeploy(fixture({network:Networks.PUBLIC}).result,payload),/hash mismatch/);
  assert.throws(()=>inspectDeploy({...fixture().result,proposedContractId:FACTORY},payload),/proposed contract/);
  assert.throws(()=>inspectDeploy(fixture({extraAuth:true}).result,payload),/unexpected authorized contract call/);
});
