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
 * The relations made in this visit, the newest first, so that a wrong one is undone some pairs later: with their branches closed
 * nothing on the map tells one from another. They are kept with the names they were made with, and in memory alone.
 *
 * One is in it when the write itself made it: of a pair that was there, or that nobody answered for, nothing says whose it is. What
 * was undone goes, wherever it was undone, and comes back when that is undone too. What was read since it was made wins over it: a
 * pair a colleague undid is none any more, though this visit made it, and a press on the two relates them anew.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/madepairs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {currentFirst, pairName, pairOf, relatedOf} from './relationlines';
import type {Pair, ShownFacts} from './relationlines';
import type {RelationAsk, RelationEnd, RelationNames} from './relations';

/** One of them. */
export type MadePair = {pair: Pair, names: RelationNames};

/**
 * The list once what one competency is related to was read, or what everybody is. Whoever reads asks again when a write ends
 * meanwhile, so that no reading is older than what is in the list.
 *
 * @param {Array} made The list.
 * @param {Array} pairs What was read.
 * @param {number|null} id The competency, null for a reading of everybody's.
 * @returns {Array} The list, the same one when nothing of it changed.
 */
export const madeSince = (made: MadePair[], pairs: Pair[], id: number | null = null): MadePair[] => {
    const read = new Set(pairs.map((pair) => pairName(...pair)));
    const left = made.filter(({pair}) => (id !== null && !pair.includes(id)) || read.has(pairName(...pair)));
    return left.length === made.length ? made : left;
};

/**
 * The list after a write.
 *
 * @param {Array} all The list.
 * @param {object} ask What was asked.
 * @param {object} end How it ended, with the first one's own list where that was read.
 * @returns {Array} The list, the same one when nothing of it changed.
 */
export const madeAfter = (all: MadePair[], {a, b, names = {}}: RelationAsk, end: RelationEnd): MadePair[] => {
    const {kind} = end;
    if (kind === 'gone') {
        return all.filter(({pair}) => !pair.some((id) => end.gone.includes(id)));
    }
    const made = 'after' in end ? madeSince(all, end.after.map((item) => pairOf(a, item.id)), a) : all;
    const without = made.filter(({pair}) => pairName(...pair) !== pairName(a, b));
    if (kind === 'made' && end.undo) {
        return [{pair: pairOf(a, b), names}, ...without];
    }
    return (kind === 'undone' || kind === 'notthere') && without.length !== made.length ? without : made;
};

/**
 * What undoes one of them.
 *
 * @param {Array} made The list.
 * @param {Array} pair The two.
 * @param {number|null} current The current competency, null for none.
 * @returns {object} What is asked, with the names it was related with: the tree may have none of a hit.
 */
export const undoOf = (made: MadePair[], pair: Pair, current: number | null): RelationAsk => {
    const [a, b] = currentFirst(pair, current);
    return {a, b, on: false, names: made.find((other) => pairName(...other.pair) === pairName(...pair))?.names};
};

/**
 * Whom a competency is related to, as far as the page knows: by what was read of the relations, and by what was made in this visit
 * and no reading has denied since: its own list may not be read, nor everybody's.
 *
 * @param {number|null} id The competency, null for none.
 * @param {object} facts What was read (relationlines.relatedOf()).
 * @param {Array} made The list.
 * @returns {Set} The others.
 */
export const partnersOf = (id: number | null, facts: Omit<ShownFacts, 'lens' | 'first'>, made: MadePair[]): Set<number> =>
    new Set([...relatedOf(id, facts), ...made.map(({pair}) => pair).filter((pair) => pair.includes(id as number))
        .map(([one, other]) => (one === id ? other : one))]);
