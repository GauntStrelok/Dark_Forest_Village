import test from 'node:test';
import assert from 'node:assert/strict';
import { constants } from '../../../js/constants.js';
import { population_slot_cost } from '../../../js/data/population_slot_cost.js';
import { resources } from '../../../js/data/resources.js';
import { amounts } from '../../helpers/structure.mjs';

test('population costs cover every purchasable slot with positive known-resource costs', () => {
  // A new run starts with five slots; the index is capacity before purchase.
  const expected = Array.from({ length: constants.MAX_POPULATION - 5 }, (_, i) => String(i + 5));
  assert.deepEqual(Object.keys(population_slot_cost), expected);
  for (const [slot, cost] of Object.entries(population_slot_cost)) amounts(cost, resources, `slot ${slot}`);
});
