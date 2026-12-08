import { constants } from './constants.js';
import * as helpers from './helpers.js';
import { RESOURCE, resources } from './data/resources.js';
import { citizen_classes } from './data/citizen_classes.js';
import { population_slot_cost } from './data/population_slot_cost.js';
import { enemy_names } from './data/enemy_names.js';
import { laws, law_categories } from './data/laws.js';
import { research_tiers } from './data/research_tiers.js';

// Temporary compatibility for classic scripts. New modules should import
// their dependencies directly rather than accessing these globals.
globalThis.constants = constants;
globalThis.helpers = helpers;
globalThis.RESOURCE = RESOURCE;
globalThis.game ??= {};
globalThis.game.data ??= {};
Object.assign(globalThis.game.data, {
    resources, citizen_classes, population_slot_cost, enemy_names,
    laws, law_categories, research_tiers
});
