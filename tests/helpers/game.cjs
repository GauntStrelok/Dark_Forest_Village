const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const scripts = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .matchAll(/<script[^>]*src="(js\/[^"?]+)(?:\?[^" ]*)?"/g)]
  .map(match => match[1]);

async function createGame() {
  let seed = 12345;
  let now = 10000;
  const math = Object.create(Math);
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const game = { data: {}, elements: {}, tech: {}, render: {}, game: {}, prestige: {} };
  const context = vm.createContext({ game, Math: math, Date: { now: () => now } });
  // Evaluate real ES modules inside each game's VM so their random source stays
  // isolated alongside the remaining classic scripts.
  const modules = new Map();
  function loadModule(filename) {
    if (!modules.has(filename)) {
      modules.set(filename, new vm.SourceTextModule(fs.readFileSync(filename, 'utf8'), {
        context, identifier: filename
      }));
    }
    return modules.get(filename);
  }
  const bridge = loadModule(path.join(root, 'js/legacy-bridge.js'));
  await bridge.link((specifier, referencing) =>
    loadModule(path.resolve(path.dirname(referencing.identifier), specifier)));
  await bridge.evaluate();
  // These scripts start browser/storage services. All gameplay scripts are loaded
  // unchanged, in the same order as the page. No permissive fake DOM is supplied.
  const excluded = new Set(['js/legacy-bridge.js', 'js/index.js', 'js/onload.js', 'js/saveload.js', 'js/game/saveload.js']);
  for (const script of scripts) {
    if (!excluded.has(script)) vm.runInContext(fs.readFileSync(path.join(root, script), 'utf8'), context, { filename: script });
  }
  const Player = vm.runInContext('Player', context);
  game.render_loop = () => {};
  game.game.save = () => {};
  game.tech.open_event = id => { game.player.current_event = id; };
  // Player.init/cleanup mix DOM and location bookkeeping. Replace these two
  // boundaries only; turn, production, purchase, dice and prestige rules stay real.
  Player.prototype.cleanup = function() {
    for (const slots of Object.values(this.locations)) slots.fill(null);
  };
  Player.prototype.init = function() {
    for (const [id, die] of Object.entries(this.citizens)) {
      if (die.location.place === 'aether') {
        die.location = { place: 'population', id: this.locations.population.indexOf(null) };
      }
      this.locations[die.location.place][die.location.id] = id;
    }
  };
  game.player = new Player();
  game.player.locations.population = Array(36).fill(null);
  for (const [id, building] of Object.entries(game.data.buildings)) {
    game.player.locations[id] = Array(building.slots.max).fill(null);
  }
  game.player.init();

  return {
    game, player: game.player, constants: context.constants,
    random: value => { math.random = typeof value === 'function' ? value : () => value; },
    advance: milliseconds => { now += milliseconds; },
    // Use known citizens rather than random starting rolls for scenario setup.
    citizens(specs) {
      game.player.cleanup();
      game.player.citizens = {};
      return specs.map((spec, index) => {
        const die = new game.elements.dice.class();
        die.class = spec.class || 'peasant';
        die.sides[0].symbols = { ...spec.symbols };
        die.location = { place: spec.place || 'population', id: spec.slot ?? index };
        game.player.citizens['citizen' + index] = die;
        game.player.locations[die.location.place][die.location.id] = 'citizen' + index;
        return die;
      });
    }
  };
}

module.exports = { createGame };
