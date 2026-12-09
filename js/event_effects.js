import { resources } from './data/resources.js';

/**
 * @typedef {Object} EventOption
 * @property {string} text Choice label.
 * @property {() => boolean} [isAvailable] Checked by the UI before applying the choice.
 * @property {import('./data/resources.js').ResourceAmounts} [resourceEffects]
 * Fixed signed resource changes, in display/application order. Use this OR the
 * custom resultText/result pair, never both. Costs do not imply availability;
 * preserve any required affordability checks in isAvailable.
 * @property {string} [resultText] HTML description for a custom result.
 * @property {() => void} [result] Custom outcome callback.
 */

/** Apply an available choice using the player's normal resource rules.
 * @param {EventOption} option
 * @param {{add_resource: (resource: string, amount: number) => void}} player
 */
export function applyOptionResult(option, player) {
    if (option.resourceEffects) {
        for (const [resource, amount] of Object.entries(option.resourceEffects)) {
            player.add_resource(resource, amount);
        }
    } else if (option.result) {
        option.result();
    }
}

/** Generate the outcome HTML without running callbacks or consuming randomness.
 * Resource metadata supplies icons and identifies harmful resource gains.
 * @param {EventOption} option
 * @returns {string}
 */
export function formatOptionResult(option) {
    if (!option.resourceEffects) return option.resultText ?? '';
    return Object.entries(option.resourceEffects).map(([resource, amount]) => {
        const definition = resources[resource];
        const icon = `<i class='${definition.class}'></i>`;
        const text = `${amount > 0 ? '+' : ''}${amount} ${icon}`;
        // Match existing event styling: Notice/attack gains are red; costs are signed.
        return definition.negative && amount > 0 ? `<span class='decrease'>${text}</span>` : text;
    }).join(', ');
}
