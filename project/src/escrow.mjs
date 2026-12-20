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
export function advanceDemo(state, { action, role, reference }) {
  if (state?.mode !== 'SIMULATION' || state.schema !== 1) throw new Error('Only demo records are allowed');
  const step = ACTIONS.find(a => a.from === state.status);
  if (!step || step.action !== action || step.role !== role) throw new Error('Action or role not allowed in this state');
  const next = structuredClone(state);
  if (action === 'attest') {
    if (typeof reference !== 'string' || reference.trim().length < 10 || reference.length > 500) throw new Error('Enter an evidence reference (10–500 characters)');
    // A commitment to the text, not a physical recycling certification.
    const manifest = { version: 1, orderId: state.id, battery: state.battery, reference: reference.trim() };
    next.evidence = { manifest, sha256: nonzeroHash(createHash('sha256').update(JSON.stringify(manifest), 'utf8').digest('hex')) };
  }
  if (action === 'release' && !next.evidence?.sha256) throw new Error('Evidence required');
  next.status = step.to;
  next.history.push({ action, role, at: new Date().toISOString(), mode: 'SIMULATION' });
  return next;
}
