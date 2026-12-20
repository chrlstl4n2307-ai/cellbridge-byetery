import test from 'node:test';
import assert from 'node:assert/strict';
import {newDemo,advanceDemo,AMOUNT,evidenceCommitment} from '../src/escrow.mjs';
const step=(s,action,role,reference)=>advanceDemo(s,{action,role,reference});
test('complete demo with 4 role-gated transitions',()=>{
  const draft=newDemo();const deployed=step(draft,'deploy','ADMIN');
  const funded=step(deployed,'fund','COMPANY');
  const evidenced=step(funded,'attest','PLANT','Synthetic recycling batch record');
  const released=step(evidenced,'release','COMPANY');
  assert.equal(released.status,'RELEASED');assert.match(evidenced.evidence.sha256,/^[0-9a-f]{64}$/);
  assert.equal(released.amount,AMOUNT);assert.equal(released.history.length,4);
  assert.ok(released.history.every(h=>h.mode==='SIMULATION'));assert.equal(draft.status,'DRAFT');
});
test('blocks wrong actor, out-of-order action and duplicate release',()=>{
  const draft=newDemo();assert.throws(()=>step(draft,'fund','COMPANY'));
  assert.throws(()=>step(draft,'deploy','COMPANY'));
  const funded=step(step(draft,'deploy','ADMIN'),'fund','COMPANY');
  assert.throws(()=>step(funded,'release','COMPANY'));
  assert.throws(()=>step(funded,'attest','PLANT','short'));
  assert.throws(()=>step(funded,'attest','COMPANY','Valid length evidence'));
  const released=step(step(funded,'attest','PLANT','Synthetic evidence'), 'release','COMPANY');
  assert.throws(()=>step(released,'release','COMPANY'));
});
test('cannot use demo transition for a real network record',()=>{
  assert.throws(()=>step({...newDemo(), mode:'TESTNET'},'deploy','ADMIN'));
});
test('evidence commitment binds lot, date and description deterministically',()=>{
  const manifest={orderId:'sample-order',battery:'CB-2026-001',date:'2026-12-20',description:'Sample recycling certificate'};
  const result=evidenceCommitment(manifest);
  assert.equal(result.manifest.date,manifest.date);
  assert.equal(result.manifest.description,manifest.description);
  assert.equal(result.sha256,evidenceCommitment(manifest).sha256);
  assert.notEqual(result.sha256,evidenceCommitment({...manifest,date:'2026-12-19'}).sha256);
  assert.notEqual(result.sha256,evidenceCommitment({...manifest,battery:'CB-2026-002'}).sha256);
  assert.notEqual(result.sha256,evidenceCommitment({...manifest,description:'Different evidence description'}).sha256);
  assert.throws(()=>evidenceCommitment({...manifest,date:'2026-02-30'}));
});
