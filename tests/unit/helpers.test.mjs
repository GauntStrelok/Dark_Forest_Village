import test from 'node:test';
import assert from 'node:assert/strict';
import * as helpers from '../../js/helpers.js';

test('get preserves present falsy values and uses defaults only for absent keys', () => {
  for (const value of [0, false, '', null, undefined]) {
    assert.equal(helpers.get({ key: value }, 'key', 7), value);
  }
  assert.equal(helpers.get({}, 'missing'), null);
  assert.equal(helpers.get({}, 'missing', 7), 7);
  assert.equal(helpers.get(Object.create({ inherited: 3 }), 'inherited'), 3);
});

test('randint includes endpoints for one-argument, signed and two-argument ranges', t => {
  const random = t.mock.method(Math, 'random', () => 0);
  assert.equal(helpers.randint(5), 0);
  assert.equal(helpers.randint(3, 8), 3);
  random.mock.mockImplementation(() => 0.999999);
  assert.equal(helpers.randint(5), 5);
  assert.equal(helpers.randint(-5), -5);
  assert.equal(helpers.randint(-3, 2), 2);
  assert.equal(helpers.randint(4, 4), 4);
  assert.equal(helpers.randint(0), 0);
});

test('generate_id honors length and uses the full alphanumeric alphabet', t => {
  const random = t.mock.method(Math, 'random', () => 0);
  assert.equal(helpers.generate_id(), '00000000');
  assert.equal(helpers.generate_id(0), '');
  random.mock.mockImplementation(() => 0.999999);
  assert.equal(helpers.generate_id(3), 'zzz');
});

test('percentile_roll uses a strict threshold and supports zero and 100 percent', t => {
  const random = t.mock.method(Math, 'random', () => 0.5);
  assert.equal(helpers.percentile_roll(50), false);
  assert.equal(helpers.percentile_roll(51), true);
  random.mock.mockImplementation(() => 0);
  assert.equal(helpers.percentile_roll(0), false);
  random.mock.mockImplementation(() => 0.999999);
  assert.equal(helpers.percentile_roll(100), true);
});

test('random_key returns null for an empty object and can select either endpoint', t => {
  const random = t.mock.method(Math, 'random', () => 0);
  assert.equal(helpers.random_key({}), null);
  assert.equal(helpers.random_key({ first: 1, last: 2 }), 'first');
  random.mock.mockImplementation(() => 0.999999);
  assert.equal(helpers.random_key({ first: 1, last: 2 }), 'last');
});

test('resolve returns values unchanged or invokes a function once', () => {
  const value = { a: 1 };
  assert.equal(helpers.resolve(value), value);
  assert.equal(helpers.resolve(null), null);
  let calls = 0;
  assert.equal(helpers.resolve(() => { calls++; return 9; }), 9);
  assert.equal(calls, 1);
});

test('number_format preserves small numeric values and formats signs, suffixes and the infinity sentinel', () => {
  for (const [input, expected] of [
    [0, 0], [999, 999], [1.25, 1.25], [-12, '-12'], [-1e9, '∞'],
    [1000, '1k'], [12345, '12.3k'], [-12345, '-12.3k'],
    [1e6, '1M'], [1e9, '1B'], [1e12, '1T'], [1e15, '1000T']
  ]) assert.equal(helpers.number_format(input), expected);
});

test('roundto supports default, zero and negative decimal precision', () => {
  assert.equal(helpers.roundto(1.234), 1.23);
  assert.equal(helpers.roundto(1.236), 1.24);
  assert.equal(helpers.roundto(1.6, 0), 2);
  assert.equal(helpers.roundto(126, -1), 130);
  assert.equal(helpers.roundto(-1.236), -1.24);
});

test('sleep resolves only after its requested delay', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let finished = false;
  const pending = helpers.sleep(50).then(() => { finished = true; });
  t.mock.timers.tick(49);
  await Promise.resolve();
  assert.equal(finished, false);
  t.mock.timers.tick(1);
  await pending;
  assert.equal(finished, true);
});
