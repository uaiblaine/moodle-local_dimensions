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
 * Reading the ends of relations that the page does not have where it looked for them: what they are called, where they are now,
 * and which of them are gone.
 *
 * With them a competency known to be there is asked for as well: the reading service gives one answer for one that is gone and for
 * a structure that may not be read any more, and only the other's coming back tells the two apart.
 *
 * @module     local_dimensions/hubv2/lineends
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodeAnswer} from './repository';

/** How many one request asks for. */
export const BATCH = 50;

/** What came of it: the answers of those that are there, which are gone, and whether some could not be read. */
export type Ends = {found: Map<number, NodeAnswer>, gone: number[], unread: boolean};

/**
 * Read some competencies, all of them, in as many requests as that takes. One request that is lost takes nothing from the others.
 *
 * @param {Array} ids The competencies.
 * @param {number|null} witness A competency of the structure that is on the page, null for none.
 * @param {Function} read Reads some of them.
 * @returns {Promise} Resolves with what came of it; never rejects.
 */
export const readEnds = async(ids: number[], witness: number | null, read: (ids: number[]) => Promise<NodeAnswer[]>):
Promise<Ends> => {
    const batches = Array.from({length: Math.ceil(ids.length / BATCH)}, (nothing, index) =>
        ids.slice(index * BATCH, (index + 1) * BATCH));
    const ends: Ends = {found: new Map(), gone: [], unread: false};
    await Promise.all(batches.map(async(batch) => {
        const answers = await read(witness === null ? batch : [...batch, witness]).catch((): NodeAnswer[] => []);
        const missing = batch.filter((id, index) => {
            const answer = answers[index];
            if (answer?.found && answer.node) {
                ends.found.set(id, answer);
                return false;
            }
            return true;
        });
        if (witness !== null && answers[batch.length]?.found) {
            ends.gone.push(...missing);
        } else {
            ends.unread = ends.unread || missing.length > 0;
        }
    }));
    return ends;
};
