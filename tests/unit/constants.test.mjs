import test from 'node:test';
import assert from 'node:assert/strict';
import { constants } from '../../js/constants.js';

test('module conversion preserves configuration and the save namespace', () => {
  assert.deepEqual(constants, {
    MAX_POPULATION: 36,
    DICE_TOOLTIP_HOVER_DELAY: 500,
    ANIMATION_INTERVAL: 10,
    RENDER_INTERVAL: 100,
    DB_REFRESH_INTERVAL: 20,
    SAVE_INTERVAL: 1000,
    TURN_COOLDOWN: 1000,
    INFINITY: -1e9,
    INFINITE_ATTACK: 10000,
    SAVE_NAME: 'darkforestvillage'
  });
});
