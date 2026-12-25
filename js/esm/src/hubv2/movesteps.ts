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
 * A place among siblings, and core's calls that reach it.
 *
 * Core has no "put it at place N". Its services give a new parent, which puts the competency after the children it has,
 * and move it one place up or down. A move of one competency is therefore its new parent, when that changes, and then
 * one call a place; a move of several is each of them at the end of the new parent, one after another.
 *
 * Every place here counts from 0 among the siblings WITHOUT the competency that moves, so it reads the same whether it is
 * one of them already or not. Siblings are held as far as they were read, which may be a part in the middle.
 *
 * Pure: Jest pins it against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/movesteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodePage} from './types';

/** The most calls one request carries: a proxy cuts a long request, and a failure then loses less. */
export const CALLS_PER_REQUEST = 50;

/** The most children one call of browse_structure answers (browse_structure::MAX_LIMIT). */
export const PAGE_MAX = 100;

/** How many siblings on each side of a place are read to know its neighbours. */
export const AROUND = 12;

/**
 * Where a competency is asked to go: the parent (0 for the top level), the place, and the neighbours the person saw there,
 * which win over the number when somebody else changed the branch. A neighbour is null at an end, and also when it is not
 * known, which only a place in the middle can be.
 */
export type Place = {parent: number, position: number | 'last', after: number | null, before: number | null};

/** Where a competency stands, as it was read; a neighbour is null at that end of the branch. The total counts it. */
export type Stand = {parent: number, index: number, after: number | null, before: number | null, total: number};

/** One call of core's: a new parent, or one place up or down. */
export type MoveCall = {kind: 'parent', parent: number} | {kind: 'up'} | {kind: 'down'};

/** A page of a parent's children to read. */
export type PageAsk = {parent: number, from: number, count: number};

/** A parent's children as far as they were read: the id at each index, and how many there are. */
export type Siblings = {at: Record<number, number>, total: number};

/** No siblings read yet. */
export const NOBODY: Siblings = {at: {}, total: 0};

/**
 * Add a page to the siblings read. The page read last has the word on the total.
 *
 * @param {object} siblings What was read before.
 * @param {number} from The page's first index.
 * @param {object} page The page.
 * @returns {object} Both together.
 */
export const withPage = (siblings: Siblings, from: number, page: NodePage): Siblings => ({
    at: {...siblings.at, ...Object.fromEntries(page.items.map((item, index) => [from + index, item.id]))},
    total: page.total,
});

/**
 * Where a competency stands among the siblings read.
 *
 * @param {object} siblings The siblings.
 * @param {number|null} id The competency.
 * @returns {number} Its index, -1 when it is not among those read.
 */
export const indexIn = (siblings: Siblings, id: number | null): number => {
    const found = Object.entries(siblings.at).find(([, other]) => other === id);
    return found ? Number(found[0]) : -1;
};

/**
 * The pages that would complete a branch.
 *
 * @param {number} parent The branch's parent.
 * @param {object} siblings What was read of it.
 * @returns {Array} The pages to ask for, none when all of it was read.
 */
export const gaps = (parent: number, siblings: Siblings): PageAsk[] => {
    const pages: PageAsk[] = [];
    for (let index = 0; index < siblings.total; index++) {
        const last = pages[pages.length - 1];
        if (siblings.at[index] !== undefined) {
            continue;
        }
        if (last && last.from + last.count === index && last.count < PAGE_MAX) {
            last.count++;
        } else {
            pages.push({parent, from: index, count: 1});
        }
    }
    return pages;
};

/**
 * The siblings without the competency that moves, when it is among those read; the places are counted among these.
 *
 * @param {object} siblings The siblings.
 * @param {number} id The competency.
 * @returns {object} The others, closed up.
 */
export const withoutMoving = (siblings: Siblings, id: number): Siblings => {
    const own = indexIn(siblings, id);
    if (own < 0) {
        return siblings;
    }
    const others = Object.entries(siblings.at).filter(([, other]) => other !== id)
        .map(([index, other]) => [Number(index) > own ? Number(index) - 1 : Number(index), other]);
    return {at: Object.fromEntries(others), total: siblings.total - 1};
};

/**
 * Where a competency stands, with both neighbours, or null while that is not known.
 *
 * @param {number} parent The parent.
 * @param {object} siblings Its children, as far as they were read.
 * @param {number} id The competency.
 * @returns {object|null} The stand, or null when the competency or a neighbour it has was not read.
 */
export const standIn = (parent: number, siblings: Siblings, id: number): Stand | null => {
    const index = indexIn(siblings, id);
    const after = siblings.at[index - 1];
    const before = siblings.at[index + 1];
    if (index < 0 || (index > 0 && after === undefined) || (index + 1 < siblings.total && before === undefined)) {
        return null;
    }
    return {parent, index, after: after ?? null, before: before ?? null, total: siblings.total};
};

/**
 * The calls that take a competency from where it stands to a place.
 *
 * The steps after a new parent count on core having put it last. Where numbers are missing or repeated in the branch it
 * is not always so (tests/fixtures/core_move_cases.json), and N steps are not always N places: the place is read
 * afterwards, never taken from here.
 *
 * @param {object} from Where it stands: the parent and the index.
 * @param {object} to The parent, the place among the others, and how many others there are.
 * @returns {Array} The calls, in order; none when it is there already.
 */
export const stepsTo = (
    from: {parent: number, index: number},
    to: {parent: number, position: number, others: number},
): MoveCall[] => {
    const changes = from.parent !== to.parent;
    const start = changes ? to.others : from.index;
    const steps = Math.abs(start - to.position);
    const step: MoveCall = {kind: start > to.position ? 'up' : 'down'};
    return [
        ...(changes ? [{kind: 'parent', parent: to.parent} as const] : []),
        ...Array.from({length: steps}, () => step),
    ];
};

/**
 * The calls cut into the requests that carry them, one after another.
 *
 * @param {Array} calls The calls.
 * @returns {Array} The requests, each a list of calls.
 */
export const requestsOf = (calls: MoveCall[]): MoveCall[][] =>
    Array.from({length: Math.ceil(calls.length / CALLS_PER_REQUEST)}, (none, index) =>
        calls.slice(index * CALLS_PER_REQUEST, (index + 1) * CALLS_PER_REQUEST));

/**
 * The end of a parent's children: where the dock puts each of the picked, one after another, so they end in the order
 * they are sent.
 *
 * @param {number} parent The parent, 0 for the top level.
 * @returns {object} The place.
 */
export const atTheEnd = (parent: number): Place => ({parent, position: 'last', after: null, before: null});
