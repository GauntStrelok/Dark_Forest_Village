/**
 * @typedef {Object} ResearchTierDefinition
 * @property {number} cost Positive integer science cost.
 * @property {number} weight Positive finite relative selection weight.
 * Tier IDs are contiguous: tier_1, tier_2, and so on.
 */

/** @type {Record<string, ResearchTierDefinition>} */
export const research_tiers = {
    "tier_1": {"cost": 2, "weight": 100},
    "tier_2": {"cost": 4, "weight": 60},
    "tier_3": {"cost": 7, "weight": 20},
    "tier_4": {"cost": 15, "weight": 10},
    "tier_5": {"cost": 30, "weight": 4},
    "tier_6": {"cost": 80, "weight": 1.5},
    "tier_7": {"cost": 150, "weight": 0.5},
    "tier_8": {"cost": 400, "weight": 0.15},
    "tier_9": {"cost": 1000, "weight": 0.04},
    "tier_10": {"cost": 2500, "weight": 0.01},
    "tier_11": {"cost": 6000, "weight": 0.003},
    "tier_12": {"cost": 16000, "weight": 0.0006}
};
