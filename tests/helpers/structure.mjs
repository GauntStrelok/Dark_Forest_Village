import assert from 'node:assert/strict';

export function record(value, label) {
  assert.ok(value !== null && typeof value === 'object' && !Array.isArray(value), label);
  assert.ok(Object.keys(value).length > 0, `${label}: must not be empty`);
}

export function fields(value, allowed, required, label) {
  record(value, label);
  for (const key of Object.keys(value)) assert.ok(allowed.includes(key), `${label}: unknown field ${key}`);
  for (const key of required) assert.ok(Object.hasOwn(value, key), `${label}: missing ${key}`);
}

export function text(value, label) {
  assert.ok(typeof value === 'string' && value.trim().length > 0, label);
}

export function amounts(value, resources, label) {
  record(value, label);
  for (const [id, amount] of Object.entries(value)) {
    assert.ok(Object.hasOwn(resources, id), `${label}: unknown resource ${id}`);
    assert.ok(Number.isSafeInteger(amount) && amount > 0, `${label}.${id}: expected positive integer`);
  }
}
