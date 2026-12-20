import { createHash, randomUUID } from 'node:crypto';
import { batteryId, nonzeroHash } from './vendor/domain.ts';

export const AMOUNT = '10.0000000';
export const TOKEN = 'USDC (Stellar Testnet)';
export const SAC = 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA';
export const ACTORS = Object.freeze(['ADMIN', 'COMPANY', 'PLANT', 'DISPUTE_RESOLVER']);
export const ACTIONS = Object.freeze([
  { action: 'deploy', role: 'ADMIN', from: 'DRAFT', to: 'DEPLOYED' },
  { action: 'fund', role: 'COMPANY', from: 'DEPLOYED', to: 'FUNDED' },
  { action: 'attest', role: 'PLANT', from: 'FUNDED', to: 'EVIDENCE_SUBMITTED' },
  { action: 'release', role: 'COMPANY', from: 'EVIDENCE_SUBMITTED', to: 'RELEASED' },
]);
export function newDemo(id = 'CB-2026-001') {
  return { schema: 1, mode: 'SIMULATION', id: randomUUID(), battery: batteryId(id), asset: TOKEN,
    amount: AMOUNT, status: 'DRAFT', evidence: null, history: [] };
}
export function evidenceCommitment({ orderId, battery, date, description }) {
  batteryId(battery);
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Enter a valid recycling date');
  const parsed = new Date(date+'T00:00:00Z');
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0,10)!==date) throw new Error('Enter a valid recycling date');
  if (typeof description !== 'string' || description.trim().length < 10 || description.length > 500) {
    throw new Error('Enter an evidence description (10–500 characters)');
  }
  if (typeof orderId !== 'string' || !orderId) throw new Error('Evidence requires an order identifier');
  const manifest = {version:2,orderId,battery,date,description:description.trim()};
  return {manifest,sha256:nonzeroHash(createHash('sha256').update(JSON.stringify(manifest),'utf8').digest('hex'))};
}
export function advanceDemo(state, { action, role, reference, date, description=reference }) {
  if (state?.mode !== 'SIMULATION' || state.schema !== 1) throw new Error('Only demo records are allowed');
  const step = ACTIONS.find(a => a.from === state.status);
  if (!step || step.action !== action || step.role !== role) throw new Error('Action or role not allowed in this state');
  const next = structuredClone(state);
  if (action === 'attest') {
    next.evidence=evidenceCommitment({orderId:state.id,battery:state.battery,date:date??new Date().toISOString().slice(0,10),description});
  }
  if (action === 'release' && !next.evidence?.sha256) throw new Error('Evidence required');
  next.status = step.to;
  next.history.push({ action, role, at: new Date().toISOString(), mode: 'SIMULATION' });
  return next;
}
