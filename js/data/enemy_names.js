/**
 * @typedef {Record<number, string>} EnemyNames
 * Attack thresholds mapped to nonempty display names. Thresholds are positive
 * integers, plus constants.INFINITY for the special infinite-attack enemy.
 * The largest threshold not exceeding current attack supplies the display name.
 */
import { constants } from '../constants.js';

/** @type {EnemyNames} */
export const enemy_names = {};

enemy_names[constants.INFINITY] = "Preemptive Alien Strike";
enemy_names[1] = "A Jealous Nearby Tribe";
enemy_names[5] = "A Neighboring City-State";
enemy_names[20] = "A Fledging Country";
enemy_names[60] = "A Viking Raid";
enemy_names[150] = "Conquistadors";
enemy_names[300] = "World-Conquering Empire";
enemy_names[1500] = "Foreign Country-Backed Coup";
enemy_names[3000] = "Full-Scale Modern Invasion";
enemy_names[6000] = "Unfriendly Spacefaring Civilization";