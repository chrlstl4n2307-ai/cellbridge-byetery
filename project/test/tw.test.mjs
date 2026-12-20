import test from 'node:test';
import assert from 'node:assert/strict';
import {validateDeploy,unsignedDeploy,BASE} from '../tools/tw.mjs';
import {SAC} from '../src/escrow.mjs';
const address=c=>'G'+c.repeat(55), C='C'+'A'.repeat(55);
const env={COMPANY_ADDRESS:address('A'),PLANT_ADDRESS:address('B'),ADMIN_ADDRESS:address('C'),DISPUTE_RESOLVER_ADDRESS:address('D'),TRUSTLESS_WORK_API_KEY:'synthetic-test-key'};
const payload={signer:env.ADMIN_ADDRESS,roles:{admin:env.ADMIN_ADDRESS,receiver:env.PLANT_ADDRESS,platform:env.COMPANY_ADDRESS,approvers:[env.COMPANY_ADDRESS],releaseSigners:[env.COMPANY_ADDRESS],serviceProviders:[env.PLANT_ADDRESS],disputeResolvers:[env.DISPUTE_RESOLVER_ADDRESS]},amount:10,platformFee:0,trustline:{contractId:SAC},milestones:[{approvalsTarget:1}]};
test('validates fixed roles and amount before request',()=>{
  assert.equal(validateDeploy(payload,env),payload);assert.throws(()=>validateDeploy({...payload,amount:11},env));
  assert.throws(()=>validateDeploy({...payload,trustline:{contractId:C}},env));
  assert.throws(()=>validateDeploy({...payload,signer:env.COMPANY_ADDRESS},env));
  assert.throws(()=>validateDeploy(payload,{...env,ADMIN_ADDRESS:env.COMPANY_ADDRESS}));
});
test('only builds unsigned deploy via fixed V2 endpoint; no submission',async()=>{
  let calls=0;
  const fetcher=async(url,opts)=>{calls++;assert.equal(url,BASE+'/deploy');assert.equal(opts.method,'POST');assert.equal(opts.headers['x-api-key'],env.TRUSTLESS_WORK_API_KEY);
    return {ok:true,json:async()=>({unsignedXdr:'fixture',txHash:'f'.repeat(64),contractId:C})};};
  const result=await unsignedDeploy(payload,env,fetcher);assert.equal(calls,1);assert.equal(result.mode,'UNSIGNED_UNVERIFIED');
});
test('rejects failed and malformed provider responses',async()=>{
  await assert.rejects(unsignedDeploy(payload,env,async()=>({ok:false,status:401})),/401/);
  await assert.rejects(unsignedDeploy(payload,env,async()=>({ok:true,json:async()=>({unsignedXdr:'fixture'})})),/Unexpected/);
});
