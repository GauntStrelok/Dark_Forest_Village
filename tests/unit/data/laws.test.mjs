import test from 'node:test';
import assert from 'node:assert/strict';
import { laws, law_categories } from '../../../js/data/laws.js';
import { citizen_classes } from '../../../js/data/citizen_classes.js';
import { fields, record, text } from '../../helpers/structure.mjs';

test('laws reference valid categories and define support for every citizen class', () => {
  record(laws, 'laws');
  record(law_categories, 'law_categories');
  for (const [id, label] of Object.entries(law_categories)) text(label, id);
  for (const [id, law] of Object.entries(laws)) {
    fields(law, ['name', 'default', 'desc', 'short_desc', 'category', 'support_threshold'],
      ['name', 'desc', 'short_desc', 'category'], id);
    for (const key of ['name', 'desc', 'short_desc']) text(law[key], `${id}.${key}`);
    assert.ok(Object.hasOwn(law_categories, law.category), `${id}.category`);
    if ('default' in law) assert.equal(typeof law.default, 'boolean', id);
    if (!law.default || 'support_threshold' in law) {
      record(law.support_threshold, `${id}.support_threshold`);
      assert.deepEqual(Object.keys(law.support_threshold).sort(), Object.keys(citizen_classes).sort(), id);
      for (const threshold of Object.values(law.support_threshold)) {
        assert.ok(Number.isInteger(threshold) && threshold >= 0 && threshold <= 6, id);
      }
    }
  }
});

test('every law category has exactly one default', () => {
  for (const category of Object.keys(law_categories)) {
    assert.equal(Object.values(laws).filter(law => law.category === category && law.default).length, 1, category);
  }
});
