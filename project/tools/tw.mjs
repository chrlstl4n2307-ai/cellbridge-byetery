// H1 testnet unsigned-build adapter. Never signs or submits a transaction.
// Request and response shapes verified against the live Swagger on 2026-12-20.
import { readFile, mkdir, open, rename } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { StrKey } from '@stellar/stellar-sdk';
import { SAC } from '../src/escrow.mjs';
import { checkWallets, roleAddresses } from './preflight.mjs';
import { inspectDeploy, simulateDeploy } from './inspect.mjs';
import { directDeploy } from './direct.mjs';

export const BASE = 'https://beta.api.trustlesswork.com/escrow/single-release/v2';
const contract = v => typeof v==='string' && StrKey.isValidContract(v);
const only = (value, address) => Array.isArray(value) && value.length===1 && value[0]===address;
const text = v => typeof v === 'string' && v.trim().length > 0;
const known = (obj, keys) => obj && typeof obj === 'object' &&
  !Array.isArray(obj) && Object.keys(obj).every(k => keys.includes(k));

export function buildDeploy(env, engagementId = 'CB-2026-001') {
  const { company, plant, admin, disputeResolver } = roleAddresses(env);
  return validateDeploy({
    signer: admin, engagementId, title: 'Battery recycling service',
    description: 'CellBridge circular battery campaign — recycling evidence for lot ' + engagementId,
    roles: { admin, receiver: plant, platform: company, approvers: [company],
      releaseSigners: [company], serviceProviders: [plant], disputeResolvers: [disputeResolver], observers: [] },
    amount: 10, platformFee: 0, trustline: { contractId: SAC },
    milestones: [{ description: 'Submit recycling evidence for lot ' + engagementId,
      status: 'pending', approvalsTarget: 1 }],
  }, env);
}

export function validateDeploy(payload, env) {
  const {company, plant, admin, disputeResolver:arbiter} = roleAddresses(env);
  if(!known(payload,['signer','engagementId','title','description','roles','amount','platformFee','milestones','trustline']) ||
     ![payload.engagementId,payload.title,payload.description].every(text)) throw new Error('Expected complete V2 deploy JSON');
  const r=payload.roles;
  if(!known(r,['admin','receiver','platform','approvers','releaseSigners','serviceProviders','disputeResolvers','observers']) ||
     (r.observers !== undefined && (!Array.isArray(r.observers) || r.observers.length !== 0)) ||
     payload.signer!==admin || r.admin!==admin || r.receiver!==plant || r.platform!==company ||
     !only(r.approvers,company)||!only(r.releaseSigners,company)||!only(r.serviceProviders,plant)||!only(r.disputeResolvers,arbiter))
    throw new Error('Deploy role mismatch. Consult current V2 Swagger before adapting fields');
  if(payload.amount!==10 || payload.platformFee!==0 ||
     !known(payload.trustline,['contractId']) || payload.trustline.contractId!==SAC)
    throw new Error('Amount, platform fee or Testnet USDC SAC mismatch');
  if(!Array.isArray(payload.milestones)||payload.milestones.length!==1||
     !known(payload.milestones[0],['description','status','approvalsTarget']) ||
     !text(payload.milestones[0].description) || payload.milestones[0].status!=='pending' ||
     payload.milestones[0].approvalsTarget!==1)
    throw new Error('Require exactly one milestone and approvalsTarget = 1; verify deployed schema');
  return payload;
}

export async function request(path,{key,method='GET',payload,fetcher=fetch}) {
  if(!key)throw new Error('Set TRUSTLESS_WORK_API_KEY in local .env');
  const res=await fetcher(BASE+path,{
    method,headers:{'x-api-key':key,'accept':'application/json',...(payload?{'content-type':'application/json'}:{})},
    ...(payload?{body:JSON.stringify(payload)}:{}),redirect:'error',signal:AbortSignal.timeout(20000)
  });
  if(!res.ok) {
    const problem = await res.json().catch(() => ({}));
    const code = typeof problem.code === 'string' && /^[A-Z0-9_]{1,80}$/.test(problem.code)
      ? problem.code : 'UNSPECIFIED';
    const error = new Error('Trustless Work returned HTTP '+res.status+' ('+code+')');
    error.status = res.status;
    error.code = code;
    throw error;
  }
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
  if(cmd==='prepare'||cmd==='prepare-direct'){
    if(!input || confirmation!=='--confirm-testnet-unsigned-only') throw new Error('Usage: npm run escrow:prepare -- deploy.local.json --confirm-testnet-unsigned-only');
    const payload=JSON.parse(await readFile(input,'utf8'));
    validateDeploy(payload,process.env);
    if (cmd==='prepare'&&!process.env.TRUSTLESS_WORK_API_KEY) throw new Error('Set TRUSTLESS_WORK_API_KEY in local .env');
    console.log(JSON.stringify(await checkWallets(process.env),null,2));
    const target=resolve('.local/unsigned-deploy.json');
    await mkdir(dirname(target),{recursive:true});
    const marker=await open(target,'wx',0o600);
    let result, failure;
    try {
      await marker.writeFile(JSON.stringify({mode:'BUILD_ATTEMPT_STARTED',note:'If uncertain, inspect provider before retrying.'}));
      result=cmd==='prepare-direct' ? await directDeploy(payload) : await unsignedDeploy(payload,process.env);
      await marker.truncate(0);
      await marker.write(JSON.stringify(result,null,2),0,'utf8');
    } catch(error) {
      failure=error;
      if (error.status===401 || error.status===403) {
        await marker.truncate(0);
        await marker.write(JSON.stringify({mode:'AUTH_REJECTED',status:error.status,code:error.code}),0,'utf8');
      }
    } finally { await marker.close(); }
    if (failure) {
      // A definitive credential rejection produced no unsigned response. Preserve the receipt
      // locally and allow a corrected credential to be tried without overwriting evidence.
      if (failure.status===401 || failure.status===403) {
        await rename(target,resolve('.local/auth-rejected-'+Date.now()+'.json'));
      }
      throw failure;
    }
    const inspection=inspectDeploy(result,payload);
    const simulation=await simulateDeploy(result,payload);
    console.log(JSON.stringify({inspection,simulation,localFile:target},null,2));
    console.log('Inspect XDR manually in Stellar Lab Testnet before owner signature. No signing or submission was performed.');
  }else if(cmd==='preflight'){
    console.log(JSON.stringify(await checkWallets(process.env),null,2));
  }else if(cmd==='payload'){
    const payload=buildDeploy(process.env,input);
    const file=await open('deploy.local.json','wx',0o600);
    try { await file.writeFile(JSON.stringify(payload,null,2)); } finally { await file.close(); }
    console.log('Created deploy.local.json. Review before preparing the XDR.');
  }else if(cmd==='inspect'){
    const result=JSON.parse(await readFile('.local/unsigned-deploy.json','utf8'));
    const payload=validateDeploy(JSON.parse(await readFile(input || 'deploy.local.json','utf8')),process.env);
    console.log(JSON.stringify({inspection:inspectDeploy(result,payload),simulation:await simulateDeploy(result,payload)},null,2));
  }else if(cmd==='read'){
    console.log(JSON.stringify(await readEscrow(input,process.env),null,2));
  }else throw new Error('Unknown command');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main().catch(e=>{console.error(e.message);process.exitCode=1;});
