import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { constants } from '../../js/constants.js';
import { resources } from '../../js/data/resources.js';

test('classic namespace initialization preserves bridged definitions and the save namespace', () => {
  const game = { data: { resources } };
  const context = vm.createContext({
    game, constants,
    SaveLoad: class { constructor(name) { this.name = name; } }
  });
  vm.runInContext(readFileSync(new URL('../../js/index.js', import.meta.url), 'utf8'), context);
  assert.equal(context.game, game);
  assert.equal(game.data.resources, resources);
  assert.equal(game.saveload.name, constants.SAVE_NAME);
  for (const namespace of ['elements', 'tech', 'render', 'game', 'prestige']) {
    assert.equal(typeof game[namespace], 'object', namespace);
  }
});
