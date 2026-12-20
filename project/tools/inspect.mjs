import { isDeepStrictEqual } from 'node:util';
import {
  Address, Networks, StrKey, Transaction, TransactionBuilder, hash, rpc, scValToNative, xdr,
} from '@stellar/stellar-sdk';
import { RPC } from './preflight.mjs';

// Current factory from the authenticated V2 Beta deploy response on 2026-12-20,
// independently checked against the live Testnet instance, WASM and exported ABI.
export const FACTORY = 'CD4UZWN7MRMW7B6C74F6ES4YMKTZGGN6UBRSDCA5QKNQSRZYS6EPTZEQ';
export const APPROVED_WASM = '20acea4875ad1fa39b538e922f2561b5df7685cafe871958e87693e6d259b9c3';
const DEPLOY = 'tw_new_single_release_escrow';
const INIT = 'initialize_escrow';

function check(condition, message) {
  if (!condition) throw new Error('XDR inspection stopped: ' + message);
}

const address = value => Address.fromScAddress(value).toString();
const hex = value => Buffer.from(value).toString('hex');
const equalXdr = (a,b) => hex(a.toXdr()) === hex(b.toXdr());

export function deriveEscrowId(factory, salt) {
  const preimage = xdr.HashIdPreimage.envelopeTypeContractId(new xdr.HashIdPreimageContractId({
    networkId: hash(Buffer.from(Networks.TESTNET)),
    contractIdPreimage: xdr.ContractIdPreimage.contractIdPreimageFromAddress(
      new xdr.ContractIdPreimageFromAddress({ address: new Address(factory).toScAddress(), salt }),
    ),
  }));
  return StrKey.encodeContract(hash(preimage.toXdr()));
}

export function assertInitialEscrow(actual, payload) {
  const r = payload.roles;
  const m = payload.milestones[0];
  const expected = {
    engagement_id: payload.engagementId, title: payload.title, description: payload.description,
    amount: 100_000_000n, platform_fee: 0, receiver_memo: 0, released: false,
    roles: { admin: r.admin, platform: r.platform, receiver: r.receiver, approvers: r.approvers,
      service_providers: r.serviceProviders, release_signers: r.releaseSigners,
      dispute_resolvers: r.disputeResolvers, observers: [] },
    trustline: { address: payload.trustline.contractId },
    dispute: { is_disputed: false, reason: '', resolved: false },
    milestones: [{ description: m.description, status: 'pending', evidence: '',
      approvals: { target: 1, approval_count: 0, approved_by: [] } }],
  };
  check(isDeepStrictEqual(actual, expected), 'initial escrow properties differ from the approved payload');
}

function inspectAuth(entries, tx, call, initArg, proposedId) {
  check(entries.length > 0, 'missing deploy authorization');
  function invocation(tree) {
    const func = tree.function;
    check(func.type === 'sorobanAuthorizedFunctionTypeContractFn', 'unexpected authorization function type');
    const a = func.contractFn;
    const id = address(a.contractAddress);
    const method = a.functionName.toStringStrict();
    const deployCall = id === FACTORY && method === DEPLOY && equalXdr(a, call);
    const initializeCall = id === proposedId && method === INIT &&
      a.args.length === 1 && equalXdr(a.args[0], initArg);
    check(deployCall || initializeCall, 'unexpected authorized contract call: ' + id + ' ' + method);
    return { contractId: id, function: method, children: tree.subInvocations.map(invocation) };
  }
  return entries.map(({credentials, rootInvocation}) => {
    let signer = tx.source;
    if (credentials.type !== 'sorobanCredentialsSourceAccount') {
      check(['sorobanCredentialsAddress','sorobanCredentialsAddressV2'].includes(credentials.type),
        'unexpected credential type');
      signer = address(credentials.value.address);
      check(credentials.value.signature.type === 'scvVoid', 'authorization already contains a signature');
    }
    check(signer === tx.source, 'unexpected authorization signer ' + signer);
    return { signer, credential: credentials.type, invocation: invocation(rootInvocation) };
  });
}

function decode(result,payload) {
  const tx = TransactionBuilder.fromXDR(result.unsignedXdr, Networks.TESTNET);
  check(tx instanceof Transaction && tx.signatures.length === 0, 'expected unsigned normal envelope');
  check(tx.source === payload.signer && tx.operations.length === 1, 'unexpected source or operation count');
  const now = Math.floor(Date.now()/1000);
  const minTime = Number(tx.timeBounds?.minTime??0);
  const maxTime = Number(tx.timeBounds?.maxTime??0);
  check(minTime<=now && (maxTime===0 || maxTime>now), 'transaction time bounds do not permit execution now');
  check(hex(tx.hash()) === result.txHash.toLowerCase(), 'Testnet transaction hash mismatch');
  const op = tx.operations[0];
  check((!op.source || op.source === tx.source) && op.type === 'invokeHostFunction' &&
    op.func.type === 'hostFunctionTypeInvokeContract', 'unexpected operation or operation source');
  const call = op.func.invokeContract;
  check(address(call.contractAddress) === FACTORY && call.functionName.toStringStrict() === DEPLOY,
    'unexpected factory or deploy method; verify provider deployment before proceeding');
  check(call.args.length === 6, 'unexpected number of factory arguments');
  const [signer, wasmHash, salt, method, initArgs, constructorArgs] = call.args.map(scValToNative);
  check(signer === payload.signer && wasmHash instanceof Uint8Array && wasmHash.length === 32 &&
    salt instanceof Uint8Array && salt.length === 32 && method === INIT,
    'unexpected deploy arguments');
  check(hex(wasmHash) === APPROVED_WASM, 'unexpected WASM hash; corroborate the provider upgrade first');
  check(Array.isArray(initArgs) && initArgs.length === 1, 'unexpected initialization argument count');
  assertInitialEscrow(initArgs[0],payload);
  check(Array.isArray(constructorArgs) && constructorArgs.length === 2 &&
    [payload.signer, FACTORY].includes(constructorArgs[0]) &&
    constructorArgs[1] instanceof Uint8Array && constructorArgs[1].length === 32 &&
    hex(constructorArgs[1]) === hex(wasmHash), 'unexpected constructor authority or WASM hash');
  const proposedId = deriveEscrowId(FACTORY,salt);
  check(proposedId === result.proposedContractId, 'proposed contract address does not match Testnet factory and salt');
  const initArg = call.args[4].vec[0];
  const authorizations = inspectAuth(op.auth, tx, call, initArg, proposedId);
  return {tx, call, initArg, proposedId, wasmHash, constructorArgs, authorizations};
}

export function inspectDeploy(result,payload) {
  const {tx, proposedId, wasmHash, constructorArgs, authorizations} = decode(result,payload);
  return { status: 'UNSIGNED_XDR_INSPECTED', network: Networks.TESTNET, source: tx.source,
    txHash: hex(tx.hash()), proposedContractId: proposedId, factory: FACTORY,
    wasmHash: hex(wasmHash), initializationAuthority: constructorArgs[0],
    feeStroops: tx.fee, expiresAt: Number(tx.timeBounds?.maxTime)>0
      ? new Date(Number(tx.timeBounds.maxTime)*1000).toISOString() : null,
    roles: payload.roles, amount: payload.amount, platformFee: payload.platformFee,
    asset: payload.trustline.contractId, milestones: payload.milestones, authorizations };
}

export async function simulateDeploy(result,payload,server = new rpc.Server(RPC, {timeout:20_000})) {
  const {tx,call,initArg,proposedId,authorizations} = decode(result,payload);
  const network = await server.getNetwork();
  check(network.passphrase === Networks.TESTNET, 'RPC network mismatch');
  // Prepared envelopes already have an authorization footprint. Enforcing mode
  // checks the precise authorized invocation rather than re-preparing the envelope.
  const simulation = await server.simulateTransaction(tx, undefined, 'enforce');
  check(rpc.Api.isSimulationSuccess(simulation) && !rpc.Api.isSimulationRestore(simulation) && simulation.result,
    'RPC simulation failed or requires restoration');
  check(BigInt(tx.fee) >= BigInt(simulation.minResourceFee), 'prepared fee is below the simulated resource fee');
  const simulatedAuth = inspectAuth(simulation.result.auth,tx,call,initArg,proposedId);
  check(isDeepStrictEqual(simulatedAuth,authorizations), 'RPC simulation records different authorizations');
  const returned = scValToNative(simulation.result.retval);
  check(Array.isArray(returned) && returned[0] === proposedId, 'simulation returned a different contract address');
  assertInitialEscrow(returned[1],payload);
  return {status:'SIMULATION_MATCHED', network:network.passphrase, latestLedger:simulation.latestLedger,
    minimumResourceFeeStroops:simulation.minResourceFee, proposedContractId:proposedId, authorizations:simulatedAuth};
}
