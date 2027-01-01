// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Relations drawn from a seed: the same ones each time.
 *
 * @module     local_dimensions/hubv2/tests/graphs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Pair} from '../../src/hubv2/relationlines';

/** A source of numbers from 0 to 1, without the 1. */
export type Chance = () => number;

/**
 * A source of numbers that gives the same ones for a seed (Park and Miller's).
 *
 * @param {number} seed The seed.
 * @returns {Function} Gives the next.
 */
export const chanceOf = (seed: number): Chance => {
    let state = (seed * 7919 + 1) % 2147483647;
    /**
     * The next one.
     *
     * @returns {number} It.
     */
    const next = (): number => {
        state = (state * 48271) % 2147483647;
        return (state - 1) / 2147483646;
    };
    // The first ones of two seeds that are near are near too.
    next();
    next();
    return next;
};

/**
 * A list in another order.
 *
 * @param {Array} list The list.
 * @param {Function} chance The numbers.
 * @returns {Array} Another with the same in it.
 */
export const shuffled = <T>(list: T[], chance: Chance): T[] => {
    const left = [...list];
    return list.map(() => left.splice(Math.floor(chance() * left.length), 1)[0]);
};

/**
 * Relations between some competencies: some each with one near it, some with anybody, some twice, some with themselves, and one
 * that is related to more than the others.
 *
 * @param {Function} chance The numbers.
 * @returns {object} The competencies in the structure's order, and the relations.
 */
export const graphOf = (chance: Chance): {ids: number[], pairs: Pair[]} => {
    const ids = shuffled(Array.from({length: 2 + Math.floor(chance() * 118)}, (nothing, index) => 100 + index), chance);
    /**
     * Somebody.
     *
     * @returns {number} Their place in the list.
     */
    const pick = (): number => Math.floor(chance() * ids.length);
    const near = chance();
    const pairs = Array.from({length: 1 + Math.floor(chance() * ids.length * 1.5)}, (): Pair => {
        const from = pick();
        const to = chance() < near ? Math.min(ids.length - 1, from + 1 + Math.floor(chance() * 3)) : pick();
        return [ids[chance() < 0.1 ? 0 : from], ids[to]];
    });
    return {ids, pairs};
};
