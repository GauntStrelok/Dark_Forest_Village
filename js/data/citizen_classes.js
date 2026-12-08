/**
 * @typedef {Object} CitizenClassDefinition
 * @property {string} name Nonempty display name.
 * @property {import('./resources.js').ResourceAmounts} [upkeep] Extra upkeep beyond one wheat:
 * resource IDs mapped to positive integer amounts.
 */

import { RESOURCE } from './resources.js';

/** @type {Record<string, CitizenClassDefinition>} */
export const citizen_classes = {
    "peasant": {
        "name": "Peasant"
    },
    "laborer": {
        "name": "Laborer"
    },
    "scientist": {
        "name": "Scientist"
    },
    "soldier": {
        "name": "Soldier"
    },
    "specialist": {
        "name": "Specialist",
        "upkeep": {[RESOURCE.MONEY]: 1}
    },
    "priest": {
        "name": "Priest"
    }
};