import test from 'node:test';
import assert from 'node:assert/strict';
import { constants } from '../../../js/constants.js';
import { enemy_names } from '../../../js/data/enemy_names.js';
import { record, text } from '../../helpers/structure.mjs';

test('enemy thresholds are positive integers or the infinity sentinel and have names', () => {
  record(enemy_names, 'enemy_names');
  assert.ok(Object.hasOwn(enemy_names, constants.INFINITY));
  const ordinary = [];
  for (const [key, name] of Object.entries(enemy_names)) {
    const threshold = Number(key);
    assert.equal(String(threshold), key);
    assert.ok(Number.isSafeInteger(threshold) && (threshold > 0 || threshold === constants.INFINITY), key);
    text(name, key);
    if (threshold !== constants.INFINITY) ordinary.push(threshold);
  }
  assert.ok(Math.min(...ordinary) <= 2, 'must name the minimum finite attack strength');
});
