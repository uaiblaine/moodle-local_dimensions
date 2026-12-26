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
 * What is left of some competencies after core refused something about them all: a set is refused whole when one of them is gone.
 *
 * The service that reads a competency gives one answer for one that is not there and for one the viewer may not read, so one is
 * gone only when something else of the structure was read. When none of them was, the structure's first page decides; when that
 * says nothing either, nothing is known, and nothing may be taken out of the tree for it.
 *
 * Pure: the two readings are given to it.
 *
 * @module     local_dimensions/hubv2/whatisleft
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodeAnswer} from './repository';
import type {StructureNode} from './types';

/** How many competencies one request reads. */
export const LOOK_BATCH = 50;

/** What is left: those that are there, as they are now, and those that are gone; null when the structure cannot be read. */
export type Left = {fresh: StructureNode[], gone: number[]} | null;

/**
 * Look for some competencies again.
 *
 * @param {Array} ids The competencies.
 * @param {Function} read Reads some of them, LOOK_BATCH at most.
 * @param {Function} anything Whether the structure's first page has anything; rejects when it cannot be read.
 * @returns {Promise} Resolves with what is left; rejects when a reading of them was lost.
 */
export const whatIsLeft = async(
    ids: number[],
    read: (ids: number[]) => Promise<NodeAnswer[]>,
    anything: () => Promise<boolean>,
): Promise<Left> => {
    const fresh: StructureNode[] = [];
    const gone: number[] = [];
    for (let start = 0; start < ids.length; start += LOOK_BATCH) {
        const batch = ids.slice(start, start + LOOK_BATCH);
        (await read(batch)).forEach(({found, node}, index) => {
            if (found && node) {
                fresh.push(node);
            } else {
                gone.push(batch[index]);
            }
        });
    }
    const readable = fresh.length > 0 || await anything().catch(() => false);
    return readable ? {fresh, gone} : null;
};
