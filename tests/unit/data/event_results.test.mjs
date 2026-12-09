import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../helpers/game.cjs';
import { applyOptionResult } from '../../../js/event_effects.js';

// Characterized before migrating the callbacks to declarative resource effects.
const cases = [
  ['weary_traveller', 0, { detection: 1 }],
  ['stealing_science', 0, { science: 6, attack: 2, detection: 3 }],
  ['stealing_science', 1, { science: 2, detection: 2 }],
  ['stealing_science', 2, { detection: 1 }],
  ['famine', 1, { detection: 2 }],
  ['culture_craze', 0, { production: -4 }],
  ['culture_craze', 1, { detection: 1 }],
  ['receding_forest', 1, { detection: 1 }],
  ['windfall', 2, { money: 2 }],
  ['death_of_great_person', 1, { detection: 2 }],
  ['hunting_grounds_contested', 0, { wheat: 8, attack: 1, detection: 2 }],
  ['hunting_grounds_contested', 1, { detection: 1 }],
  ['merchant_caravan', 0, { wheat: 5, money: -1, detection: 2 }],
  ['merchant_caravan', 1, { wood: 5, money: -1, detection: 2 }],
  ['merchant_caravan', 2, { stone: 5, money: -1, detection: 2 }],
  ['merchant_caravan', 3, { detection: 1 }],
  ['civil_war', 1, { detection: 5 }],
  ['scientist_emigrates', 1, { money: -3 }],
  ['diplomatic_settlement', 0, { bureaucracy: 1, detection: 3 }],
  ['refugees', 1, { detection: 1 }],
  ['olympics', 0, { bureaucracy: 1, money: -5, detection: 3 }],
  ['inflation', 1, { detection: 2 }],
  ['disaster_relief', 0, { wheat: -5, detection: 1 }],
  ['disaster_relief', 1, { attack: 2 }]
];

for (const [id, index, changes] of cases) {
  test(`${id} choice ${index + 1} preserves resource gains and losses`, async () => {
    const { game, player } = await createGame();
    for (const resource of Object.keys(game.data.resources)) player.resources[resource] = 100;
    const expected = { ...player.resources };
    for (const [resource, amount] of Object.entries(changes)) expected[resource] += amount;
    applyOptionResult(game.data.events[id].options[index], player);
    assert.deepEqual({ ...player.resources }, expected);
  });
}
