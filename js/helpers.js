// Various helping functions

import { constants } from "./constants.js";

// Work with dicts

// get
export function get(dict, key, def=null) {
    if (key in dict) return dict[key];
    else return def;
}

// =====================
// =====================

// Random functions

// Generate a random integer in the [low, high] interval, inclusive; [0, low] if high is not defined
export function randint(low, high = null) {
    if (high != null) return randint(high - low) + low;
    if (low < 0) return -randint(-low);
    return Math.floor(Math.random() * (low + 1));
}

// Generate a random ID for the population storage (alphanumeric, default length of 8 symbols)
export function generate_id(length = 8) {
    let alphanum = "0123456789abcdefghijklmnopqrstuvwxyz";
    let id = [];
    for (let i = 0; i < length; i++) {
        id.push(alphanum[randint(alphanum.length - 1)]);
    }
    return id.join("");
}

// Roll a percentile chance
export function percentile_roll(chance) {
    return Math.random() * 100 < chance;
}

// Get a random key
export function random_key(dict) {
    let key_count = 0;
    for (let key in dict) key_count += 1;
    if (key_count == 0) return null;
    key_count = randint(key_count - 1);
    for (let key in dict) {
        key_count -= 1;
        if (key_count < 0) return key;
    }
}

// =====================
// =====================

// Mixed function/number inputs

export function resolve(f) {
    if (typeof f === 'function') return f();
    else return f;
}


// =====================
// =====================

// Number formatting

export function number_format(number) {
    if (number == constants.INFINITY) return "\u221E";
    if (number < 0) return "-" + number_format(-number);
    let suffixes = ["k", "M", "B", "T"];
    let current_suffix = -1;
    while (number >= 1000 && current_suffix < suffixes.length - 1) {
        number = number / 1000.0;
        current_suffix += 1;
    }
    if (current_suffix == -1) return number;
    else return parseFloat(number.toPrecision(3)) + suffixes[current_suffix];
}

// precision is number of digits *after* the dot
export function roundto(number, precision=2) {
    return Math.round(number * (10 ** precision)) / (10 ** precision);
}

// =====================
// =====================

// Sleep

export function sleep(timeout) {
    return new Promise(function(resolve) { setTimeout(resolve, timeout) });
}