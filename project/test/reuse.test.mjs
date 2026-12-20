import test from 'node:test';
import assert from 'node:assert/strict';
import { batteryId, hash32, nonzeroHash, newRequestId } from '../src/vendor/domain.ts';
test('reused Byetery battery identifiers and evidence validators', () => {
  assert.equal(batteryId('CB-2026-001'), 'CB-2026-001');
  assert.throws(() => batteryId('invalid id'));
  const hash = 'a'.repeat(64);
  assert.equal(hash32(hash), hash);
  assert.throws(() => nonzeroHash('0'.repeat(64)));
  assert.throws(() => hash32('bad'));
  assert.match(newRequestId(), /^[a-f0-9]{64}$/);
});
