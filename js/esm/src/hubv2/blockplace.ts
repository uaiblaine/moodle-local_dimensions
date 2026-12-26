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
 * Where a block of competencies goes when several are moved to one place, and how many of core's calls that takes.
 *
 * They land one after another, in the tree's order: the first at the place asked for and each next one right after the one before
 * it, which holds though somebody else changes the branch meanwhile (moves.resolvePlace()). The places are counted without any of
 * the ones that move, wherever they stand. At the end those that are under the parent already stay where they are; at a place none
 * does, or the block would be broken.
 *
 * Core has no "put it at place N" (movesteps.ts), so a place far from the end of a long branch costs a call for each step, for each
 * of them. That is the one limit a position for several has.
 *
 * Pure: Jest pins the number of calls against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/blockplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {atTheEnd} from './movesteps';
import type {Place} from './movesteps';

/** Over so many calls a person is told that it takes a while. */
export const CALLS_SLOW = 50;

/** The most calls a place for several may take: some eight seconds where each of core's queries takes a millisecond. */
export const CALLS_MAX = 500;

/** The chosen parent's children, as far as the calls depend on them: how many, and where those that move stand among them. */
export type Branch = {total: number, own: {id: number, index: number}[]};

/**
 * Where a place counted without the ones that move is among all the children.
 *
 * @param {number} place The place, from 0.
 * @param {Array} own The indexes of the ones that move, in order.
 * @returns {number} The index.
 */
export const among = (place: number, own: number[]): number => own.reduce((at, index) => (index <= at ? at + 1 : at), place);

/**
 * How many calls take a block to a place: for each competency its new parent, when that changes, and a call a step.
 *
 * @param {object} branch The chosen parent's children.
 * @param {Array} ids The competencies, in the order they land.
 * @param {number|string} position The place among the others, from 0, or 'last'.
 * @returns {number} The number; 0 when they stand so already.
 */
export const blockCalls = (branch: Branch, ids: number[], position: number | 'last'): number => {
    const inside = new Set(branch.own.map(({id}) => id));
    if (position === 'last') {
        return ids.filter((id) => !inside.has(id)).length;
    }
    const row: number[] = Array.from({length: branch.total}, () => 0);
    branch.own.forEach(({id, index}) => {
        row[index] = id;
    });
    // Right after the sibling the first one follows, as core's steps are counted.
    let after = position === 0 ? -1 : among(position - 1, branch.own.map(({index}) => index).sort((a, b) => a - b));
    let calls = 0;
    ids.forEach((id) => {
        const from = row.indexOf(id);
        if (from >= 0) {
            row.splice(from, 1);
            after -= from <= after ? 1 : 0;
        }
        const start = from >= 0 ? from : row.length;
        after++;
        calls += Math.abs(start - after) + (from >= 0 ? 0 : 1);
        row.splice(after, 0, id);
    });
    return calls;
};

/**
 * The place of the next one of a block.
 *
 * @param {object} place The place asked for.
 * @param {number|null} before The one that landed right before it, null for the first.
 * @param {number} nth Which of them it is, from 0.
 * @returns {object} The place.
 */
export const nextPlace = (place: Place, before: number | null, nth: number): Place => {
    if (place.position === 'last') {
        return atTheEnd(place.parent);
    }
    return before === null ? place : {...place, position: place.position + nth, after: before};
};
