import test from 'node:test';
import assert from 'node:assert/strict';
import { RESOURCE, resources } from '../../../js/data/resources.js';
import { fields, record, text } from '../../helpers/structure.mjs';

test('resource IDs are immutable, unique and match metadata one-to-one', () => {
  assert.ok(Object.isFrozen(RESOURCE));
  const ids = Object.values(RESOURCE);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), Object.keys(resources).sort());
  for (const [name, id] of Object.entries(RESOURCE)) {
    assert.match(name, /^[A-Z][A-Z0-9_]*$/);
    assert.equal(name.toLowerCase(), id);
  }
});

test('resource IDs preserve the existing save keys', () => {
  assert.deepEqual(Object.values(RESOURCE).sort(), [
    'wheat', 'wood', 'stone', 'metal', 'plastic', 'production', 'electricity',
    'science', 'money', 'bureaucracy', 'attack', 'defense', 'detection',
    'detection_max', 'attacks_survived', 'hope'
  ].sort());
});

test('every resource has supported metadata and visible resources have icons', () => {
  record(resources, 'resources');
  for (const [id, resource] of Object.entries(resources)) {
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    fields(resource, ['class', 'default', 'include', 'reset', 'negative', 'conditional'], [], id);
    for (const key of ['include', 'reset', 'negative']) {
      if (key in resource) assert.equal(typeof resource[key], 'boolean', `${id}.${key}`);
    }
    if ('default' in resource) assert.ok(Number.isFinite(resource.default) && resource.default >= 0, id);
    if ('class' in resource || resource.include !== false) text(resource.class, `${id}.class`);
    if ('conditional' in resource) text(resource.conditional, `${id}.conditional`);
  }
});
