import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { RESOURCE } from '../../js/data/resources.js';
import { constants } from '../../js/constants.js';

test('player resource operations accept IDs and preserve spending, flags and hope statistics', () => {
  // Test only Player resource methods, without constructing UI or other systems.
  const game = {};
  const context = vm.createContext({ game, constants, RESOURCE });
  vm.runInContext(readFileSync(new URL('../../js/player.js', import.meta.url), 'utf8'), context);
  const player = vm.runInContext('Object.create(Player.prototype)', context);
  Object.assign(player, {
    resources: { wheat: 10, wood: 0, attack: 3, hope: 0 },
    temporary_flags: {}, flags: {}, stats: { hope_earned: 0 }
  });
  game.player = player;
  assert.equal(player.buy({ [RESOURCE.WHEAT]: 3, [RESOURCE.WOOD]: 1 }), false);
  assert.equal(player.resources.wheat, 10);
  assert.equal(player.buy({ [RESOURCE.WHEAT]: 3 }), true);
  assert.equal(player.resources.wheat, 7);
  player.add_resource(RESOURCE.WOOD, 5);
  assert.equal(player.resources.wood, 5);
  assert.equal(player.temporary_flags.seen_wood, true);
  assert.equal(player.flags.help_seen_wood, true);
  player.add_resource(RESOURCE.ATTACK, -10);
  assert.equal(player.resources.attack, 2);
  player.add_resource(RESOURCE.HOPE, 6);
  player.add_resource(RESOURCE.HOPE, -2);
  assert.equal(player.resources.hope, 4);
  assert.equal(player.stats.hope_earned, 6);
});
