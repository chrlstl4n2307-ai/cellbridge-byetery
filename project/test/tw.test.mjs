import test from 'node:test';
import assert from 'node:assert/strict';
import {StrKey} from '@stellar/stellar-sdk';
import {buildDeploy,validateDeploy,unsignedDeploy,BASE} from '../tools/tw.mjs';
import {SAC} from '../src/escrow.mjs';
const address=c=>StrKey.encodeEd25519PublicKey(Buffer.alloc(32,c)), C=StrKey.encodeContract(Buffer.alloc(32,9));
const env={COMPANY_ADDRESS:address(1),PLANT_ADDRESS:address(2),ADMIN_ADDRESS:address(3),DISPUTE_RESOLVER_ADDRESS:address(4),TRUSTLESS_WORK_API_KEY:'synthetic-test-key'};
const payload=buildDeploy(env);
test('validates fixed roles and amount before request',()=>{
  assert.equal(validateDeploy(payload,env),payload);assert.throws(()=>validateDeploy({...payload,amount:11},env));
  assert.throws(()=>validateDeploy({...payload,trustline:{contractId:C}},env));
  assert.throws(()=>validateDeploy({...payload,signer:env.COMPANY_ADDRESS},env));
  assert.throws(()=>validateDeploy(payload,{...env,ADMIN_ADDRESS:env.COMPANY_ADDRESS}));
  assert.throws(()=>validateDeploy({...payload,amount:'10'},env));
  assert.throws(()=>validateDeploy({...payload,platformFee:'0'},env));
  assert.throws(()=>validateDeploy({...payload,description:''},env));
  assert.throws(()=>validateDeploy({...payload,roles:{...payload.roles,observers:[env.ADMIN_ADDRESS]}},env));
  assert.throws(()=>validateDeploy({...payload,milestones:[{...payload.milestones[0],status:'completed'}]},env));
});
test('only builds unsigned deploy via fixed V2 endpoint; no submission',async()=>{
  let calls=0;
  const fetcher=async(url,opts)=>{calls++;assert.equal(url,BASE+'/deploy');assert.equal(opts.method,'POST');assert.equal(opts.headers['x-api-key'],env.TRUSTLESS_WORK_API_KEY);
    return {ok:true,json:async()=>({unsignedXdr:'fixture',txHash:'f'.repeat(64),contractId:C})};};
  const result=await unsignedDeploy(payload,env,fetcher);assert.equal(calls,1);assert.equal(result.mode,'UNSIGNED_UNVERIFIED');
});
test('rejects failed and malformed provider responses',async()=>{
  await assert.rejects(unsignedDeploy(payload,env,async()=>({ok:false,status:401,json:async()=>({code:'AUTH_INVALID_CREDENTIAL'})})),/401.*AUTH_INVALID_CREDENTIAL/);
  await assert.rejects(unsignedDeploy(payload,env,async()=>({ok:true,json:async()=>({unsignedXdr:'fixture'})})),/Unexpected/);
});
