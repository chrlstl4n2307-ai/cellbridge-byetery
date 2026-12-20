import test from 'node:test';
import assert from 'node:assert/strict';
import { Networks, nativeToScVal } from '@stellar/stellar-sdk';
import { readQuote, ORACLE } from '../src/reflector.mjs';

function fixture(auth=[]) {
  const values={
    base:nativeToScVal(['Other','USD'],{type:'symbol'}),
    decimals:nativeToScVal(14,{type:'u32'}),
    resolution:nativeToScVal(300,{type:'u32'}),
    lastprice:nativeToScVal({price:99_985_000_000_000n,timestamp:1_797_776_700n}),
  };
  return { getNetwork:async()=>({passphrase:Networks.TESTNET}),
    getAccount:async()=>({sequenceNumber:()=> '0'}),
    simulateTransaction:async tx=>{
      assert.equal(tx.signatures.length,0);
      const method=tx.operations[0].func.invokeContract.functionName.toString();
      return {_parsed:true,transactionData:{},latestLedger:6350664,result:{auth,retval:values[method]}};
    },
  };
}

test('Reflector scales quote and nominal service value with SEP-40 decimals',async()=>{
  const quote=await readQuote(fixture(),()=>1_797_777_000_000);
  assert.equal(quote.contractId,ORACLE);
  assert.equal(quote.price,'0.99985000000000');
  assert.equal(quote.nominalServiceUsd,'9.99850000000000');
  assert.equal(quote.stale,false);
  assert.equal((await readQuote(fixture(),()=>1_797_778_000_000)).stale,true);
});

test('Reflector read rejects requested authorization',async()=>{
  await assert.rejects(readQuote(fixture([{}])),/requested authorization/);
});
