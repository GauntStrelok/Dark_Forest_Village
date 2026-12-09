import test from 'node:test';
import assert from 'node:assert/strict';
import { applyOptionResult, formatOptionResult } from '../../js/event_effects.js';
import { RESOURCE } from '../../js/data/resources.js';
import { createGame } from '../helpers/game.cjs';

test('resource text preserves signed amounts, icons, order and harmful-gain styling', () => {
  const option = { text: 'Trade', resourceEffects: {
    [RESOURCE.WHEAT]: 5, [RESOURCE.MONEY]: -1, [RESOURCE.DETECTION]: 2
  } };
  assert.equal(formatOptionResult(option), "+5 <i class='fa-solid fa-wheat-awn'></i>, -1 <i class='fa-solid fa-sack-dollar'></i>, <span class='decrease'>+2 <i class='fa-solid fa-satellite-dish'></i></span>");
  assert.equal(formatOptionResult({ text: 'Fight', resourceEffects: { [RESOURCE.ATTACK]: 2 } }),
    "<span class='decrease'>+2 <i class='fa-solid fa-hand-fist'></i></span>");
});

test('resource effects retain infinite resources, attack floor, seen flags and Hope statistics', async () => {
  const { player, constants } = await createGame();
  player.resources.wood = constants.INFINITY;
  applyOptionResult({ text: 'Change resources', resourceEffects: {
    [RESOURCE.WOOD]: -5, [RESOURCE.ATTACK]: -20, [RESOURCE.HOPE]: 3
  } }, player);
  assert.equal(player.resources.wood, constants.INFINITY);
  assert.equal(player.resources.attack, 2);
  assert.equal(player.resources.hope, 3);
  assert.equal(player.stats.hope_earned, 3);
  assert.equal(player.temporary_flags.seen_hope, true);
  assert.equal(player.flags.help_seen_hope, true);
});

test('formatting custom outcomes is passive and applying runs the callback once', () => {
  let calls = 0;
  const option = { text: 'Custom', resultText: 'A special <b>outcome</b>', result() { calls += 1; } };
  assert.equal(formatOptionResult(option), option.resultText);
  assert.equal(formatOptionResult(option), option.resultText);
  assert.equal(calls, 0);
  applyOptionResult(option, { add_resource() { assert.fail('Custom choice must not apply resource effects'); } });
  assert.equal(calls, 1);
});
