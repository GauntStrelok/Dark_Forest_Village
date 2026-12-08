/**
 * @typedef {Object} ResourceDefinition
 * @property {string} [class] FontAwesome classes; required when shown in the header.
 * @property {number} [default=0] Finite, nonnegative starting amount.
 * @property {boolean} [include=true] Show in the resource header.
 * @property {boolean} [reset=true] Reset this resource on prestige.
 * @property {boolean} [negative=false] Whether the symbol is detrimental.
 * @property {string} [conditional] Visibility flag or condition identifier.
 */

/** Stable resource IDs used by gameplay and saves; display text belongs in metadata. */
export const RESOURCE = Object.freeze(/** @type {const} */ ({
    WHEAT: "wheat",
    WOOD: "wood",
    STONE: "stone",
    METAL: "metal",
    PLASTIC: "plastic",
    PRODUCTION: "production",
    ELECTRICITY: "electricity",
    SCIENCE: "science",
    MONEY: "money",
    BUREAUCRACY: "bureaucracy",
    ATTACK: "attack",
    DEFENSE: "defense",
    DETECTION: "detection",
    DETECTION_MAX: "detection_max",
    ATTACKS_SURVIVED: "attacks_survived",
    HOPE: "hope"
}));

/** @typedef {typeof RESOURCE[keyof typeof RESOURCE]} ResourceId */
/** @typedef {Partial<Record<ResourceId, number>>} ResourceAmounts */

/** @type {Record<ResourceId, ResourceDefinition>} */
export const resources = {
    [RESOURCE.WHEAT]: {
        "class": "fa-solid fa-wheat-awn",
        "default": 10 
    },
    [RESOURCE.WOOD]: {
        "class": "fa-solid fa-tree",
        "conditional": "seen_wood"
    },
    [RESOURCE.STONE]: {
        "class": "fa-solid fa-cube",
        "conditional": "seen_stone"
    },
    [RESOURCE.METAL]: {
        "class": "fa-solid fa-gem",
        "conditional": "seen_metal"
    },
    [RESOURCE.PLASTIC]: {
        "class": "fa-solid fa-sheet-plastic",
        "conditional": "seen_plastic"
    },
    [RESOURCE.PRODUCTION]: {
        "class": "fa-solid fa-hammer",
        "conditional": "seen_production"
    },
    [RESOURCE.ELECTRICITY]: {
        "class": "fa-solid fa-bolt",
        "conditional": "seen_electricity"
    },
    [RESOURCE.SCIENCE]: {
        "class": "fa-solid fa-flask",
        "conditional": "seen_science"
    },
    [RESOURCE.MONEY]: {
        "class": "fa-solid fa-sack-dollar",
        "conditional": "seen_money"
    },
    [RESOURCE.BUREAUCRACY]: {
        "class": "fa-solid fa-landmark",
        "conditional": "seen_bureaucracy"
    },
    [RESOURCE.ATTACK]: {
        "class": "fa-solid fa-hand-fist",
        "default": 3,
        "include": false,
        "negative": true
    },
    [RESOURCE.DEFENSE]: {
        "class": "fa-solid fa-shield-halved",
        "include": false
    },
    [RESOURCE.DETECTION]: {
        "class": "fa-solid fa-satellite-dish",
        "include": false,
        "negative": true
    },
    [RESOURCE.DETECTION_MAX]: {
        "include": false,
        "default": 10
    },
    [RESOURCE.ATTACKS_SURVIVED]: {
        "include": false
    },
    [RESOURCE.HOPE]: {
        "class": "fa-solid fa-sun",
        "include": false,
        "reset": false
    }
}