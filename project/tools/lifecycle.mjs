import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Address, Contract, Networks, StrKey, Transaction, TransactionBuilder, rpc, scValToNative,
  nativeToScVal, hash } from '@stellar/stellar-sdk';
import { SAC } from '../src/escrow.mjs';
import { APPROVED_WASM, assertInitialEscrow } from './inspect.mjs';
import { RPC, checkWallets, roleAddresses } from './preflight.mjs';
import { request, readEscrow, validateDeploy } from './tw.mjs';

const hex=value=>Buffer.from(value).toString('hex');
const address=value=>Address.fromScAddress(value).toString();
const equalXdr=(a,b)=>hex(a.toXdr())===hex(b.toXdr());
const check=(condition,message)=>{if(!condition)throw new Error(message);};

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
  const tx=TransactionBuilder.fromXDR(result.unsignedXdr,Networks.TESTNET);
  check(tx instanceof Transaction&&tx.signatures.length===0&&tx.source===company&&tx.operations.length===1,
    'Unexpected funding source, envelope or signature');
  check(hex(tx.hash())===result.txHash.toLowerCase(),'Funding Testnet hash mismatch');
  check(Number(tx.timeBounds?.maxTime??0)===0||Number(tx.timeBounds.maxTime)>Date.now()/1000,'Funding XDR expired');
  const op=tx.operations[0];
  check((!op.source||op.source===company)&&op.type==='invokeHostFunction'&&op.func.type==='hostFunctionTypeInvokeContract',
    'Unexpected funding operation');
  const call=op.func.invokeContract;
  check(address(call.contractAddress)===contractId&&call.functionName.toStringStrict()==='fund_escrow'&&call.args.length===3,
    'Unexpected funding contract or function');
  check(scValToNative(call.args[0])===company&&equalXdr(call.args[1],escrow)&&scValToNative(call.args[2])===100_000_000n,
    'Funding signer, expected escrow or amount mismatch');
  function authorizations(entries) {
    check(entries.length===1,'Unexpected number of funding authorizations');
    const entry=entries[0];
    check(entry.credentials.type==='sorobanCredentialsSourceAccount','Unexpected funding credential');
    const root=entry.rootInvocation;
    check(root.function.type==='sorobanAuthorizedFunctionTypeContractFn'&&equalXdr(root.function.contractFn,call)&&root.subInvocations.length===1,
      'Unexpected funding authorization root');
    const child=root.subInvocations[0];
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

async function main() {
  const [action,id,confirm]=process.argv.slice(2);
  check(action==='fund'&&id&&confirm==='--confirm-testnet-unsigned-only','Usage: npm run escrow:fund -- CONTRACT_ID --confirm-testnet-unsigned-only');
  await prepareFund(id,process.env,new rpc.Server(RPC,{timeout:20_000}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
