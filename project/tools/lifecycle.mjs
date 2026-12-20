import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Address, Contract, Networks, StrKey, Transaction, TransactionBuilder, rpc, scValToNative,
  nativeToScVal, hash } from '@stellar/stellar-sdk';
import { SAC, evidenceCommitment } from '../src/escrow.mjs';
import { APPROVED_WASM, assertInitialEscrow } from './inspect.mjs';
import { RPC, checkWallets, roleAddresses } from './preflight.mjs';
import { request, readEscrow, validateDeploy } from './tw.mjs';

const hex=value=>Buffer.from(value).toString('hex');
const address=value=>Address.fromScAddress(value).toString();
const equalXdr=(a,b)=>hex(a.toXdr())===hex(b.toXdr());
const check=(condition,message)=>{if(!condition)throw new Error(message);};

function decodeAction(result,{contractId,signer,method}) {
  const tx=TransactionBuilder.fromXDR(result.unsignedXdr,Networks.TESTNET);
  check(tx instanceof Transaction&&tx.signatures.length===0&&tx.source===signer&&tx.operations.length===1,
    'Unexpected source, envelope or signature');
  check(hex(tx.hash())===result.txHash.toLowerCase(),'Testnet hash mismatch');
  check(Number(tx.timeBounds?.maxTime??0)===0||Number(tx.timeBounds.maxTime)>Date.now()/1000,'XDR expired');
  const op=tx.operations[0];
  check((!op.source||op.source===signer)&&op.type==='invokeHostFunction'&&op.func.type==='hostFunctionTypeInvokeContract',
    'Unexpected contract operation');
  const call=op.func.invokeContract;
  check(address(call.contractAddress)===contractId&&call.functionName.toStringStrict()===method,
    'Unexpected contract or function');
  function rootAuthorization(entries,children) {
    check(entries.length===1,'Unexpected number of authorizations');
    const entry=entries[0];
    check(entry.credentials.type==='sorobanCredentialsSourceAccount','Unexpected credential');
    const root=entry.rootInvocation;
    check(root.function.type==='sorobanAuthorizedFunctionTypeContractFn'&&equalXdr(root.function.contractFn,call)&&
      root.subInvocations.length===children,'Unexpected authorization root or child count');
    return root.subInvocations;
  }
  return {tx,op,call,rootAuthorization};
}

export async function loadEscrow(server,id) {
  check(StrKey.isValidContract(id),'Invalid escrow contract ID');
  const [entry,wasm]=await Promise.all([
    server.getContractData(id,nativeToScVal(['Escrow'],{type:'symbol'})),
    server.getContractWasmByContractId(id),
  ]);
  check(hex(hash(wasm))===APPROVED_WASM,'Unexpected escrow contract WASM');
  return {value:scValToNative(entry.val.contractData.val),scval:entry.val.contractData.val};
}

export async function sacBalance(server,id,source) {
  const account=await server.getAccount(source);
  const tx=new TransactionBuilder(account,{fee:'100',networkPassphrase:Networks.TESTNET})
    .addOperation(new Contract(SAC).call('balance',new Address(id).toScVal())).setTimeout(60).build();
  const simulation=await server.simulateTransaction(tx);
  check(rpc.Api.isSimulationSuccess(simulation)&&simulation.result&&simulation.result.auth.length===0,'SAC balance read failed');
  return scValToNative(simulation.result.retval);
}

export function inspectFund(result,{contractId,company,escrow}) {
  const {tx,op,call,rootAuthorization}=decodeAction(result,{contractId,signer:company,method:'fund_escrow'});
  check(call.args.length===3&&scValToNative(call.args[0])===company&&equalXdr(call.args[1],escrow)&&scValToNative(call.args[2])===100_000_000n,
    'Funding signer, expected escrow or amount mismatch');
  function authorizations(entries) {
    const [child]=rootAuthorization(entries,1);
    check(child.function.type==='sorobanAuthorizedFunctionTypeContractFn'&&child.subInvocations.length===0,
      'Unexpected funding authorization child');
    const transfer=child.function.contractFn;
    const args=transfer.args.map(scValToNative);
    check(address(transfer.contractAddress)===SAC&&transfer.functionName.toStringStrict()==='transfer'&&
      args.length===3&&args[0]===company&&args[1]===contractId&&args[2]===100_000_000n,'Unexpected USDC transfer');
    return {signer:company,function:'fund_escrow',transfer:{asset:SAC,from:company,to:contractId,amount:'10.0000000'}};
  }
  const auth=authorizations(op.auth);
  return {tx,auth,authorizations};
}

async function prepareFund(contractId,env,server) {
  const {company}=roleAddresses(env);
  const payload=validateDeploy(JSON.parse(await readFile('deploy.local.json','utf8')),env);
  const [wallets,network,escrow,api,balance]=await Promise.all([
    checkWallets(env),server.getNetwork(),loadEscrow(server,contractId),
    readEscrow(contractId,env),sacBalance(server,contractId,company),
  ]);
  check(network.passphrase===Networks.TESTNET,'RPC network mismatch');
  assertInitialEscrow(escrow.value,payload);
  check(api.contractId===contractId&&api.amount===10&&api.balance===0&&balance===0n,'Escrow is already funded or its balance is uncertain');
  console.log(JSON.stringify({preflight:'PASSED',wallets,escrowBalance:balance.toString()},null,2));
  const target='.local/unsigned-fund.json';
  await mkdir('.local',{recursive:true});
  await writeFile(target,JSON.stringify({mode:'BUILD_ATTEMPT_STARTED'}),{flag:'wx',mode:0o600});
  const data=await request('/fund',{key:env.TRUSTLESS_WORK_API_KEY,method:'POST',payload:{contractId,signer:company,amount:10}});
  check(typeof data.unsignedXdr==='string'&&/^[0-9a-f]{64}$/i.test(data.txHash),'Unexpected funding response');
  const result={mode:'UNSIGNED_UNVERIFIED',contractId,txHash:data.txHash,unsignedXdr:data.unsignedXdr};
  await writeFile(target,JSON.stringify(result,null,2),{mode:0o600});
  const {tx,auth,authorizations}=inspectFund(result,{contractId,company,escrow:escrow.scval});
  const simulation=await server.simulateTransaction(tx,undefined,'enforce');
  check(rpc.Api.isSimulationSuccess(simulation)&&!rpc.Api.isSimulationRestore(simulation)&&simulation.result,
    'Funding RPC simulation failed or requires restoration');
  authorizations(simulation.result.auth);
  check(BigInt(tx.fee)>=BigInt(simulation.minResourceFee),'Insufficient funding resource fee');
  await writeFile('.local/unsigned-fund.xdr',result.unsignedXdr,{flag:'wx',mode:0o600});
  console.log(JSON.stringify({mode:'UNSIGNED_INSPECTED',txHash:result.txHash,contractId,auth,
    feeStroops:tx.fee,expiresAt:new Date(Number(tx.timeBounds.maxTime)*1000).toISOString(),
    simulatedLedger:simulation.latestLedger},null,2));
}

export function inspectAttest(result,{contractId,plant,evidenceReference}) {
  const {tx,op,call,rootAuthorization}=decodeAction(result,{contractId,signer:plant,method:'change_milestone_status'});
  const [updates,signer]=call.args.map(scValToNative);
  check(call.args.length===2&&signer===plant&&Array.isArray(updates)&&updates.length===1,
    'Unexpected milestone signer or update count');
  const update=updates[0];
  check(update.milestone_index===0&&update.new_status==='completed'&&update.new_evidence===evidenceReference,
    'Milestone index, status or evidence commitment mismatch');
  const authorizations=entries=>rootAuthorization(entries,0);
  authorizations(op.auth);
  return {tx,authorizations,auth:{signer:plant,function:'change_milestone_status',index:0,status:'completed',evidenceReference}};
}

export function inspectRelease(result,{contractId,company,roles}) {
  const {tx,op,call,rootAuthorization}=decodeAction(result,{contractId,signer:company,method:'approve_and_release_milestones'});
  const [signer,protocolRecipient,indexes]=call.args.map(scValToNative);
  check(call.args.length===3&&signer===company&&Array.isArray(indexes)&&indexes.length===1&&indexes[0]===0,
    'Unexpected atomic release arguments');
  check(typeof protocolRecipient==='string'&&
    (StrKey.isValidEd25519PublicKey(protocolRecipient)||StrKey.isValidContract(protocolRecipient))&&
    !Object.values(roles).includes(protocolRecipient)&&protocolRecipient!==contractId,'Unexpected protocol fee recipient');
  const authorizations=entries=>rootAuthorization(entries,0);
  authorizations(op.auth);
  return {tx,authorizations,auth:{signer:company,function:'approve_and_release_milestones',milestoneIndexes:[0],protocolRecipient}};
}

export function paymentEvents(events) {
  return events.filter(({inSuccessfulContractCall,event})=>inSuccessfulContractCall&&event.type.name==='contract'&&
    event.contractId&&StrKey.encodeContract(event.contractId.value)===SAC)
    .flatMap(({event})=>{
      const topics=event.body.v0.topics.map(scValToNative);
      if(topics[0]!=='transfer')return [];
      const value=scValToNative(event.body.v0.data);
      return [{from:topics[1],to:topics[2],amount:typeof value==='bigint'?value:value.amount}];
    });
}

export function assertReleasePayments(transfers,{contractId,plant,protocolRecipient}) {
  check(transfers.length===2&&transfers.every(t=>t.from===contractId),
    'Simulation contains unexpected token transfers');
  const plantPayment=transfers.find(t=>t.to===plant);
  const protocolPayment=transfers.find(t=>t.to===protocolRecipient);
  check(plantPayment?.amount===99_700_000n&&protocolPayment?.amount===300_000n,
    'Simulation did not match 9.97 USDC payout and 0.03 USDC protocol fee');
  return {gross:'10.0000000',receiver:plant,receiverAmount:'9.9700000',protocolRecipient,
    protocolFee:'0.0300000',platformFee:'0.0000000'};
}

async function prepareAttest(contractId,input,env,server) {
  const {company,plant}=roleAddresses(env);
  const payload=validateDeploy(JSON.parse(await readFile('deploy.local.json','utf8')),env);
  const manifest=JSON.parse(await readFile(input,'utf8'));
  check(manifest.battery===payload.engagementId,'Evidence lot must match the escrow engagement');
  const evidence=evidenceCommitment({...manifest,orderId:contractId});
  const evidenceReference='sha256:'+evidence.sha256;
  const [wallets,network,escrow,balance]=await Promise.all([
    checkWallets(env,fetch,{requireFunding:false}),server.getNetwork(),loadEscrow(server,contractId),sacBalance(server,contractId,company),
  ]);
  check(network.passphrase===Networks.TESTNET,'RPC network mismatch');
  assertInitialEscrow(escrow.value,payload);
  check(balance===100_000_000n,'Expected funded escrow of exactly 10 USDC');
  const target='.local/unsigned-attest.json';
  await mkdir('.local',{recursive:true});
  await writeFile(target,JSON.stringify({mode:'BUILD_ATTEMPT_STARTED'}),{flag:'wx',mode:0o600});
  const data=await request('/change-milestone-status',{key:env.TRUSTLESS_WORK_API_KEY,method:'POST',
    payload:{contractId,serviceProvider:plant,updates:[{index:0,newStatus:'completed',newEvidence:evidenceReference}]}});
  check(typeof data.unsignedXdr==='string'&&/^[0-9a-f]{64}$/i.test(data.txHash),'Unexpected evidence response');
  const result={mode:'UNSIGNED_UNVERIFIED',contractId,txHash:data.txHash,unsignedXdr:data.unsignedXdr,evidence};
  await writeFile(target,JSON.stringify(result,null,2),{mode:0o600});
  const {tx,auth,authorizations}=inspectAttest(result,{contractId,plant,evidenceReference});
  const simulation=await server.simulateTransaction(tx,undefined,'enforce');
  check(rpc.Api.isSimulationSuccess(simulation)&&!rpc.Api.isSimulationRestore(simulation)&&simulation.result,
    'Evidence RPC simulation failed or requires restoration');
  authorizations(simulation.result.auth);
  check(BigInt(tx.fee)>=BigInt(simulation.minResourceFee),'Insufficient evidence resource fee');
  await writeFile('.local/unsigned-attest.xdr',result.unsignedXdr,{flag:'wx',mode:0o600});
  console.log(JSON.stringify({mode:'UNSIGNED_INSPECTED',txHash:result.txHash,contractId,auth,evidence,
    feeStroops:tx.fee,expiresAt:new Date(Number(tx.timeBounds.maxTime)*1000).toISOString(),
    simulatedLedger:simulation.latestLedger,walletPreflightLedger:wallets.ledger},null,2));
}

async function prepareRelease(contractId,input,env,server) {
  const roles=roleAddresses(env);
  const {company,plant}=roles;
  const payload=validateDeploy(JSON.parse(await readFile('deploy.local.json','utf8')),env);
  const evidence=JSON.parse(await readFile(input,'utf8'));
  const commitment=evidenceCommitment({...(evidence.manifest??evidence),orderId:contractId});
  if(evidence.manifest)check(evidence.sha256===commitment.sha256&&evidence.manifest.orderId===contractId,'Evidence manifest mismatch');
  const [wallets,network,escrow,balance]=await Promise.all([
    checkWallets(env,fetch,{requireFunding:false}),server.getNetwork(),loadEscrow(server,contractId),sacBalance(server,contractId,company),
  ]);
  check(network.passphrase===Networks.TESTNET,'RPC network mismatch');
  const milestone=escrow.value.milestones[0];
  check(milestone.status==='completed'&&milestone.evidence==='sha256:'+commitment.sha256&&balance===100_000_000n,
    'Escrow must contain the exact completed evidence and 10 USDC');
  const initial=structuredClone(escrow.value);
  initial.milestones[0].status='pending';
  initial.milestones[0].evidence='';
  assertInitialEscrow(initial,payload);
  const target='.local/unsigned-release.json';
  await mkdir('.local',{recursive:true});
  await writeFile(target,JSON.stringify({mode:'BUILD_ATTEMPT_STARTED'}),{flag:'wx',mode:0o600});
  const data=await request('/approve-and-release-milestones',{key:env.TRUSTLESS_WORK_API_KEY,method:'POST',
    payload:{contractId,signer:company,milestoneIndexes:[0]}});
  check(typeof data.unsignedXdr==='string'&&/^[0-9a-f]{64}$/i.test(data.txHash),'Unexpected release response');
  const result={mode:'UNSIGNED_UNVERIFIED',contractId,txHash:data.txHash,unsignedXdr:data.unsignedXdr};
  await writeFile(target,JSON.stringify(result,null,2),{mode:0o600});
  const {tx,auth,authorizations}=inspectRelease(result,{contractId,company,roles});
  const simulation=await server.simulateTransaction(tx,undefined,'enforce');
  check(rpc.Api.isSimulationSuccess(simulation)&&!rpc.Api.isSimulationRestore(simulation)&&simulation.result,
    'Atomic release RPC simulation failed or requires restoration');
  authorizations(simulation.result.auth);
  check(BigInt(tx.fee)>=BigInt(simulation.minResourceFee),'Insufficient release resource fee');
  const payments=assertReleasePayments(paymentEvents(simulation.events),{contractId,plant,protocolRecipient:auth.protocolRecipient});
  await writeFile('.local/unsigned-release.xdr',result.unsignedXdr,{flag:'wx',mode:0o600});
  console.log(JSON.stringify({mode:'UNSIGNED_INSPECTED',txHash:result.txHash,contractId,auth,payments,
    feeStroops:tx.fee,expiresAt:new Date(Number(tx.timeBounds.maxTime)*1000).toISOString(),
    simulatedLedger:simulation.latestLedger,walletPreflightLedger:wallets.ledger},null,2));
}

async function main() {
  const [action,id,input,confirm]=process.argv.slice(2);
  const server=new rpc.Server(RPC,{timeout:20_000});
  if(action==='fund'&&id&&input==='--confirm-testnet-unsigned-only') await prepareFund(id,process.env,server);
  else if(action==='attest'&&id&&input&&confirm==='--confirm-testnet-unsigned-only') await prepareAttest(id,input,process.env,server);
  else if(action==='release'&&id&&input==='--confirm-testnet-unsigned-only') await prepareRelease(id,'docs/DEMO-EVIDENCE.json',process.env,server);
  else if(action==='release'&&id&&input&&confirm==='--confirm-testnet-unsigned-only') await prepareRelease(id,input,process.env,server);
  else throw new Error('Usage: npm run escrow:fund -- CONTRACT_ID --confirm-testnet-unsigned-only or escrow:attest|escrow:release -- CONTRACT_ID EVIDENCE_JSON --confirm-testnet-unsigned-only');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
