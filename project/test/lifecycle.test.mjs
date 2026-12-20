import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { evidenceCommitment } from '../src/escrow.mjs';
import { assertReleasePayments } from '../tools/lifecycle.mjs';
import { checkWallets,ISSUER } from '../tools/preflight.mjs';
import { Networks } from '@stellar/stellar-sdk';

const receipts=JSON.parse(await readFile(new URL('../docs/LIVE-RECEIPTS.json',import.meta.url),'utf8'));
const evidence=JSON.parse(await readFile(new URL('../docs/DEMO-EVIDENCE.json',import.meta.url),'utf8'));
const contractId=receipts.contractId;
const plant=receipts.roles[1].address;
const protocolRecipient='GDDL743M3SOW6GN4HOAKU5ACA7QN36ERFBXNHY5BS7HOR2DPOSGMRCYF';

test('release preview checks exact fixed-price payments and rejects additional recipients',()=>{
  const transfers=[{from:contractId,to:plant,amount:99_700_000n},
    {from:contractId,to:protocolRecipient,amount:300_000n}];
  const context={contractId,plant,protocolRecipient};
  assert.equal(assertReleasePayments(transfers,context).receiverAmount,'9.9700000');
  assert.throws(()=>assertReleasePayments([...transfers,{from:contractId,to:plant,amount:1n}],context));
  assert.throws(()=>assertReleasePayments([{...transfers[0],amount:99_000_000n},transfers[1]],context));
  assert.throws(()=>assertReleasePayments([transfers[0],{...transfers[1],to:plant}],context));
});

test('published receipt snapshot and demonstration manifest agree',()=>{
  assert.equal(evidenceCommitment(evidence.manifest).sha256,evidence.sha256);
  assert.equal(evidence.sha256,receipts.evidence.sha256);
  assert.equal(evidence.manifest.orderId,contractId);
  assert.equal(evidence.manifest.battery,receipts.lot);
  assert.equal(receipts.transactions.length,4);
  assert.equal(new Set(receipts.transactions.map(t=>t.hash)).size,4);
  assert.ok(receipts.transactions.every(t=>/^[0-9a-f]{64}$/.test(t.hash)));
  assert.equal(receipts.transactions.reduce((sum,t)=>sum+t.feeStroops,0),2_139_256);
});

test('post-funding milestones require authorized trustlines but no second 10-USDC company balance',async()=>{
  const [companyAddress,plantAddress,adminAddress,disputeAddress]=receipts.roles.map(r=>r.address);
  const env={COMPANY_ADDRESS:companyAddress,PLANT_ADDRESS:plantAddress,
    ADMIN_ADDRESS:adminAddress,DISPUTE_RESOLVER_ADDRESS:disputeAddress};
  const fetcher=async url=>{
    const path=new URL(url).pathname;
    let data;
    if(path==='/')data={network_passphrase:Networks.TESTNET};
    else if(path==='/ledgers')data={_embedded:{records:[{base_reserve_in_stroops:5000000,sequence:1}]}};
    else {
      const account_id=path.split('/').at(-1);
      const balances=[{asset_type:'native',balance:'100.0000000',selling_liabilities:'0.0000000'}];
      if([companyAddress,plantAddress].includes(account_id)) balances.push({
        asset_code:'USDC',asset_issuer:ISSUER,balance:'0.0000000',selling_liabilities:'0.0000000',
        buying_liabilities:'0.0000000',limit:'100.0000000',is_authorized:true,
      });
      data={account_id,balances,subentry_count:balances.length-1,num_sponsoring:0,num_sponsored:0};
    }
    return {ok:true,json:async()=>data};
  };
  await assert.rejects(checkWallets(env,fetcher),/less than 10 spendable/);
  const checked=await checkWallets(env,fetcher,{requireFunding:false});
  assert.equal(checked.wallets[0].usdc,'0.0000000');
  assert.equal(checked.wallets[1].usdcAuthorized,true);
});
