// H1 testnet unsigned-build adapter. Never signs or submits a transaction.
// The request JSON MUST be copied from the current V2 Single Release Swagger schema.
import { readFile, mkdir, open } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SAC } from '../src/escrow.mjs';

export const BASE = 'https://beta.api.trustlesswork.com/escrow/single-release/v2';
const account = v => typeof v==='string' && /^G[A-Z2-7]{55}$/.test(v);
const contract = v => typeof v==='string' && /^C[A-Z2-7]{55}$/.test(v);
const only = (value, address) => Array.isArray(value) && value.length===1 && value[0]===address;
const amount10 = value => value===10 || (typeof value==='string' && /^10(?:\.0{1,7})?$/.test(value));

export function validateDeploy(payload, env) {
  const company=env.COMPANY_ADDRESS,plant=env.PLANT_ADDRESS,admin=env.ADMIN_ADDRESS,arbiter=env.DISPUTE_RESOLVER_ADDRESS;
  if(![company,plant,admin,arbiter].every(account)||new Set([company,plant,admin,arbiter]).size!==4) throw new Error('Configure four distinct public Testnet account addresses');
  if(!payload || typeof payload!=='object' || Array.isArray(payload)) throw new Error('Expected Swagger JSON object');
  const r=payload.roles;
  if(!r || payload.signer!==admin || r.admin!==admin || r.receiver!==plant || r.platform!==company ||
     !only(r.approvers,company)||!only(r.releaseSigners,company)||!only(r.serviceProviders,plant)||!only(r.disputeResolvers,arbiter))
    throw new Error('Deploy role mismatch. Consult current V2 Swagger before adapting fields');
  if(!amount10(payload.amount) || ![0,'0'].includes(payload.platformFee) || payload.trustline?.contractId!==SAC)
    throw new Error('Amount, platform fee or Testnet USDC SAC mismatch');
  if(!Array.isArray(payload.milestones)||payload.milestones.length!==1||payload.milestones[0]?.approvalsTarget!==1)
    throw new Error('Require exactly one milestone and approvalsTarget = 1; verify deployed schema');
  return payload;
}

async function request(path,{key,method='GET',payload,fetcher=fetch}) {
  if(!key)throw new Error('Set TRUSTLESS_WORK_API_KEY in local .env');
  const res=await fetcher(BASE+path,{
    method,headers:{'x-api-key':key,'accept':'application/json',...(payload?{'content-type':'application/json'}:{})},
    ...(payload?{body:JSON.stringify(payload)}:{}),redirect:'error',signal:AbortSignal.timeout(20000)
  });
  if(!res.ok) throw new Error('Trustless Work returned HTTP '+res.status+'; diagnose locally with Swagger');
  return res.json();
}

export async function unsignedDeploy(payload,env,fetcher=fetch){
  validateDeploy(payload,env);
  const data=await request('/deploy',{method:'POST',payload,fetcher,key:env.TRUSTLESS_WORK_API_KEY});
  if(typeof data?.unsignedXdr!=='string'||!data.unsignedXdr||!contract(data.contractId)||!(/^[0-9a-f]{64}$/i.test(data.txHash||''))) throw new Error('Unexpected provider response; stop and inspect schema');
  // No signed XDR is produced here. The proposed ID is NOT a deployed contract.
  return {mode:'UNSIGNED_UNVERIFIED',unsignedXdr:data.unsignedXdr,txHash:data.txHash,proposedContractId:data.contractId};
}
export async function readEscrow(id,env,fetcher=fetch){
  if(!contract(id))throw new Error('Expected a public contract ID');
  return request('/'+encodeURIComponent(id),{key:env.TRUSTLESS_WORK_API_KEY,fetcher});
}
async function main(){
  const [cmd,input,confirmation]=process.argv.slice(2);
  if(cmd==='prepare'){
    if(!input || confirmation!=='--confirm-testnet-unsigned-only') throw new Error('Usage: npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only');
    const payload=JSON.parse(await readFile(input,'utf8'));
    validateDeploy(payload,process.env);
    const target=resolve('.local/unsigned-deploy.json');
    await mkdir(dirname(target),{recursive:true});
    const marker=await open(target,'wx',0o600);
    let result;
    try {
      await marker.writeFile(JSON.stringify({mode:'BUILD_ATTEMPT_STARTED',note:'If uncertain, inspect provider before retrying.'}));
      result=await unsignedDeploy(payload,process.env);
      await marker.truncate(0);
      await marker.write(JSON.stringify(result,null,2),0,'utf8');
    } finally { await marker.close(); }
    console.log(JSON.stringify({status:result.mode,txHash:result.txHash,proposedContractId:result.proposedContractId,localFile:target},null,2));
    console.log('Inspect XDR manually in Stellar Lab Testnet. No signing or submission was performed.');
  }else if(cmd==='read'){
    console.log(JSON.stringify(await readEscrow(input,process.env),null,2));
  }else throw new Error('Unknown command');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main().catch(e=>{console.error(e.message);process.exitCode=1;});
