const test = require('node:test');
const assert = require('node:assert/strict');
const { createGame } = require('./helpers/game.cjs');
const plain = value => JSON.parse(JSON.stringify(value));

test('new game starts with three peasants, five slots and ten food', async () => {
  const { player } = await createGame();
  assert.equal(player.year, 1);
  assert.equal(player.population_limit, 5);
  assert.equal(player.resources.wheat, 10);
  assert.equal(player.citizen_count(), 3);
  assert.ok(Object.values(player.citizens).every(die => die.class === 'peasant' && die.sides.length === 6));
});

test('a failed multi-resource purchase spends nothing; an affordable one spends exactly its cost', async () => {
  const { player } = await createGame();
  player.resources.wood = 4;
  const before = plain(player.resources);
  assert.equal(player.buy({ wheat: 3, wood: 5 }), false);
  assert.deepEqual(plain(player.resources), before);
  assert.equal(player.buy({ wheat: 3, wood: 4 }), true);
  assert.equal(player.resources.wheat, 7);
  assert.equal(player.resources.wood, 0);
});

test('infinite resources survive spending and resource gains', async () => {
  const { player, constants } = await createGame();
  player.resources.wood = constants.INFINITY;
  assert.equal(player.buy({ wood: 100 }), true);
  player.add_resource('wood', 12);
  assert.equal(player.resources.wood, constants.INFINITY);
});

test('attack reductions stop at two and hope earnings count gains only', async () => {
  const { player } = await createGame();
  player.add_resource('attack', -100);
  assert.equal(player.resources.attack, 2);
  player.add_resource('hope', 10);
  player.add_resource('hope', -4);
  assert.equal(player.resources.hope, 6);
  assert.equal(player.stats.hope_earned, 10);
});

test('dice symbols stay between zero and 999', async () => {
  const { game } = await createGame();
  const die = game.elements.dice.create();
  die.add_symbol('wood', 1000, 0);
  assert.equal(die.get_side(0).symbols.wood, 999);
  die.add_symbol('wood', -2000, 0);
  assert.equal(die.get_side(0).symbols.wood, 0);
});

test('weighted rolls skip zero-weight faces and respect interval boundaries', async () => {
  const { game, random } = await createGame();
  const die = game.elements.dice.create();
  [0, 1, 3, 0, 0, 0].forEach((weight, i) => { die.sides[i].weight = weight; });
  for (const [sample, expected] of [[0, 1], [0.249, 1], [0.25, 2], [0.999, 2]]) {
    random(sample);
    die.roll();
    assert.equal(die.rolled, expected);
  }
});

test('cloning a die does not share symbols or weights with its parent', async () => {
  const { game } = await createGame();
  const parent = game.elements.dice.create();
  parent.sides[1].weight = 3;
  const child = game.elements.dice.create(parent);
  assert.deepEqual(plain(child.sides), plain(parent.sides));
  child.add_symbol('wheat', 4, 1);
  child.sides[1].weight = 8;
  assert.equal(parent.sides[1].symbols.wheat, 1);
  assert.equal(parent.sides[1].weight, 3);
});

test('production includes food upkeep and self-sufficiency removes peasant upkeep', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: { wheat: 4 } }, { symbols: { wood: 2 } }]);
  const before = plain(player.resources);
  assert.deepEqual(plain(game.resource_production().wheat), { increase: 4, decrease: 2 });
  assert.deepEqual(plain(player.resources), before);
  player.temporary_flags.research_self_sufficiency = true;
  assert.equal(game.resource_production().wheat.decrease, 0);
});

test('double production doubles positive symbols but not detection or upkeep', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: { wheat: 3, detection: 2 } }]);
  player.temporary_flags.one_turn_double_production = true;
  const production = game.resource_production();
  assert.deepEqual(plain(production.wheat), { increase: 6, decrease: 1 });
  assert.equal(production.detection.increase, 2);
});

test('staffed lumberjack uses job production instead of unemployed symbols', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: { production: 2, wood: 1 }, place: 'lumberjack', slot: 0 }]);
  player.buildings.lumberjack.built = true;
  assert.equal(game.resource_production().wood.increase, 3);
  assert.equal(game.resource_production().production.increase, 0);
  player.temporary_flags.research_wooden_tools = true;
  assert.equal(game.resource_production().wood.increase, 4);
  player.buildings.lumberjack.choice = 'electricity';
  const production = game.resource_production();
  assert.equal(production.wood.increase, 8);
  assert.equal(production.electricity.decrease, 3);
});

test('research purchase pays science, unlocks its effect and cannot be bought twice from the same slot', async () => {
  const { game, player } = await createGame();
  player.researches = ['persistence_hunting'];
  player.resources.science = 1;
  game.elements.researches.research_slot(0);
  assert.equal(player.researches[0], 'persistence_hunting');
  assert.equal(player.resources.science, 1);
  player.resources.science = 5;
  game.elements.researches.research_slot(0);
  assert.equal(player.resources.science, 3);
  assert.equal(player.temporary_flags.research_persistence_hunting, true);
  assert.equal(player.researches[0], null);
  game.elements.researches.research_slot(0);
  assert.equal(player.resources.science, 3);
});

test('research selection excludes completed, locked and ineligible entries without duplicates', async () => {
  const { game, player } = await createGame();
  // Small content fixture tests the real selection algorithm with an exhausted pool.
  game.data.researches = {
    done: { weight: 1 },
    locked: { weight: 1, prerequisites: ['missing'] },
    unavailable: { weight: 1, possible: () => false },
    eligible: { weight: 1, prerequisites: ['done'] }
  };
  player.temporary_flags.research_done = true;
  game.elements.researches.populate();
  assert.deepEqual(plain(player.researches), ['eligible', null, null]);
});

test('starvation blocks a turn without spending resources or advancing time', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: {} }]);
  player.resources.wheat = 0;
  const before = plain(player.resources);
  game.game.next_year();
  assert.equal(player.year, 1);
  assert.equal(player.stats.years_passed, 0);
  assert.deepEqual(plain(player.resources), before);
  assert.equal(player.flags.unlocked_prestige, true);
});

test('attack forecast blocks insufficient defense but permits exact defense', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: { detection: 1 } }]);
  player.resources.detection = 9;
  player.resources.defense = 2;
  assert.equal(game.game.can_do_next_year(), false);
  player.resources.defense = 3;
  assert.equal(game.game.can_do_next_year(), true);
});

test('successful turn consumes food, resolves attack, expires flags and enforces cooldown', async () => {
  const { game, player, citizens, advance } = await createGame();
  citizens([{ symbols: { wheat: 4, detection: 1 } }]);
  game.data.events = {}; // Isolate turn/attack rules from random event choices.
  player.resources.detection = 9;
  player.resources.defense = 3;
  player.temporary_flags.one_turn_example = true;
  player.temporary_flags.research_example = true;
  game.game.next_year();
  assert.equal(player.year, 2);
  assert.equal(player.stats.years_passed, 1);
  assert.equal(player.resources.wheat, 13);
  assert.equal(player.resources.defense, 0);
  assert.equal(player.resources.detection, 0);
  assert.equal(player.resources.detection_max, 20);
  assert.equal(player.resources.attack, 9);
  assert.equal(player.resources.attacks_survived, 1);
  assert.equal(player.stats.attacks_defeated, 1);
  assert.equal(player.temporary_flags.one_turn_example, undefined);
  assert.equal(player.temporary_flags.research_example, true);
  game.game.next_year();
  assert.equal(player.year, 2);
  advance(1000);
  game.game.next_year();
  assert.equal(player.year, 3);
});

test('blocked actions and the win state prevent turns', async () => {
  for (const reason of ['blocked', 'won']) {
    const { game, player } = await createGame();
    if (reason === 'blocked') game.tech.actions_blocked = true;
    else player.stats.won = true;
    game.game.next_year();
    assert.equal(player.year, 1);
  }
});

test('a turn produces lumber before training the worker and returns workers to population', async () => {
  const { game, player, citizens } = await createGame();
  const [worker] = citizens([{ symbols: { production: 2, wood: 1 }, place: 'lumberjack', slot: 0 }]);
  game.data.events = {};
  player.buildings.lumberjack.built = true;
  game.game.next_year();
  assert.equal(player.resources.wood, 3);
  assert.equal(worker.sides[0].symbols.production, 1);
  assert.equal(worker.sides[0].symbols.wood, 2);
  assert.equal(worker.location.place, 'population');
  assert.ok(player.locations.lumberjack.every(id => id === null));
  assert.equal(player.locations.population[worker.location.id], 'citizen0');
});

test('a guaranteed eligible event applies its immediate effect and opens after a turn', async () => {
  const { game, player, citizens } = await createGame();
  citizens([{ symbols: { wheat: 1 } }]);
  game.data.events = {
    unavailable: { percentage: 100, isEligible: () => false, onSelected: () => assert.fail('Ineligible event fired') },
    gift: { percentage: 100, onSelected: () => player.add_resource('wood', 5) }
  };
  game.game.next_year();
  assert.equal(player.resources.wood, 5);
  assert.equal(player.current_event, 'gift');
});

test('every event choice result runs without throwing', async t => {
  const { applyOptionResult } = await import('../js/event_effects.js');
  const catalog = (await createGame()).game.data.events;
  for (const [eventId, definition] of Object.entries(catalog)) {
    for (const [optionIndex, choice] of definition.options.entries()) {
      await t.test(`${eventId}: ${choice.text}`, async () => {
        // Each choice gets an isolated game: a previous choice cannot remove its
        // citizens, spend its resources, or set its once-per-run flags.
        const { game, player, citizens } = await createGame();
        player.year = 100;
        for (const resourceId of Object.keys(game.data.resources)) {
          player.resources[resourceId] = 100;
          player.temporary_flags[`seen_${resourceId}`] = true;
        }
        player.resources.attack = 10;
        player.resources.defense = 10;
        player.resources.detection = 90;
        player.buildings.lumberjack.built = true;
        const workers = citizens([
          { class: 'peasant', symbols: { wheat: 1, detection: 1 } },
          { class: 'laborer', symbols: { production: 1 } },
          { class: 'scientist', symbols: { science: 1 } }
        ]);
        // Give symbol-removal results real work on any randomly selected side.
        for (const worker of workers) {
          for (const side of worker.sides) side.symbols = { ...worker.sides[0].symbols };
        }
        const attackByEvent = {
          vassalization: 20, civil_war: 300, new_world_plague: 150,
          diplomatic_settlement: 20, world_war: 600
        };
        if (eventId in attackByEvent) player.resources.attack = attackByEvent[eventId];
        if (eventId === 'weary_traveller') player.temporary_flags.seen_detection = false;
        if (eventId === 'taste_of_human_flesh') player.resources.wheat = 1;

        const event = game.data.events[eventId];
        const option = event.options[optionIndex];
        // Fail on unsuitable fixtures rather than silently skipping a choice.
        assert.ok(!event.isEligible || event.isEligible(), 'Fixture must make the event eligible');
        if (event.onSelected) event.onSelected();
        assert.ok(!option.isAvailable || option.isAvailable(), 'Fixture must make the choice available');
        assert.doesNotThrow(() => applyOptionResult(option, player));
      });
    }
  }
});

test('event callbacks use the current player after player replacement', async () => {
  const { game, player } = await createGame();
  player.resources.wheat = 9;
  const replacement = Object.create(player);
  replacement.resources = { ...player.resources, wheat: 5 };
  replacement.temporary_flags = {};
  replacement.flags = {};
  replacement.year = 100;
  game.player = replacement;
  game.data.events.famine.options[0].result();
  game.data.events.venture_trader.onSelected();
  assert.equal(replacement.resources.wheat, 2);
  assert.equal(player.resources.wheat, 9);
  assert.equal(replacement.temporary_flags.venture_trader_happened, true);
  assert.equal(player.temporary_flags.venture_trader_happened, undefined);
  assert.equal(game.data.events.satellite_launch.isEligible(), true);
});

test('event percentages retain first-occurrence and prestige adjustments', async () => {
  const { game, player } = await createGame();
  assert.equal(game.data.events.venture_trader.percentage(), 2);
  player.temporary_flags.venture_trader_happened = true;
  assert.equal(game.data.events.venture_trader.percentage(), 0.2);
  game.prestige.modify_negative_event_percentage = value => value / 2;
  assert.equal(game.data.events.famine.percentage(), 0.25);
});

test('aggressive isolationism suppresses events only while its toggle is enabled', async () => {
  for (const enabled of [true, false]) {
    const { game, player, citizens } = await createGame();
    citizens([{ symbols: { wheat: 1 } }]);
    game.data.events = { gift: { percentage: 100 } };
    player.prestige_upgrades.aggressive_isolationism.level = 1;
    player.prestige_upgrades.aggressive_isolationism.toggle = enabled;
    game.game.next_year();
    assert.equal(player.current_event, enabled ? null : 'gift');
    assert.equal(player.resources.detection, enabled ? 1 : 0);
  }
});

test('hope requires a survived attack and caps partial attack credit at one', async () => {
  const { game, player } = await createGame();
  player.resources.defense = 100;
  assert.equal(game.prestige.hope_gain_formula(), 0);
  player.resources.attacks_survived = 2;
  player.resources.attack = 10;
  player.resources.defense = 5;
  assert.equal(game.prestige.hope_gain_formula(), 6);
  player.resources.defense = 100;
  assert.equal(game.prestige.hope_gain_formula(), 9);
});

test('prestige resets the run while preserving hope, upgrades, settings and permanent flags', async () => {
  const { game, player } = await createGame();
  player.year = 12;
  player.resources.hope = 7;
  player.resources.attacks_survived = 2;
  player.resources.defense = 0;
  player.resources.wood = 50;
  player.buildings.lumberjack.built = true;
  player.temporary_flags.research_wooden_tools = true;
  player.flags.unlocked_prestige = true;
  player.settings.theme = 'dark';
  player.prestige_upgrades.r42.level = 2;
  player.prestige_upgrades.self_sufficiency.level = 1;
  player.prestige();
  assert.equal(player.resources.hope, 11);
  assert.equal(player.stats.hope_earned, 4);
  assert.equal(player.stats.prestiged, 1);
  assert.equal(player.year, 1);
  assert.equal(player.resources.wheat, 10);
  assert.equal(player.resources.wood, 0);
  assert.equal(player.resources.attacks_survived, 0);
  assert.equal(player.buildings.lumberjack.built, false);
  assert.equal(player.temporary_flags.research_wooden_tools, undefined);
  assert.equal(player.flags.unlocked_prestige, true);
  assert.equal(player.settings.theme, 'dark');
  assert.equal(player.prestige_upgrades.r42.level, 2);
  assert.equal(player.population_limit, 7);
  assert.equal(player.citizen_count(), 3);
  assert.ok(Object.values(player.citizens).every(die => die.sides[0].symbols.wheat === 1));
});
