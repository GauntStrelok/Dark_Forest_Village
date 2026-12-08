import test from 'node:test';
import assert from 'node:assert/strict';
import { research_tiers } from '../../../js/data/research_tiers.js';
import { fields, record } from '../../helpers/structure.mjs';

test('research tiers are contiguous and have positive costs and selection weights', () => {
  record(research_tiers, 'research_tiers');
  assert.deepEqual(Object.keys(research_tiers), Object.keys(research_tiers).map((_, i) => `tier_${i + 1}`));
  for (const [id, tier] of Object.entries(research_tiers)) {
    fields(tier, ['cost', 'weight'], ['cost', 'weight'], id);
    assert.ok(Number.isSafeInteger(tier.cost) && tier.cost > 0, `${id}.cost`);
    assert.ok(Number.isFinite(tier.weight) && tier.weight > 0, `${id}.weight`);
  }
});
