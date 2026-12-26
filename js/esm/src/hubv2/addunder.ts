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
 * What is known of a parent just before a competency is added under it.
 *
 * Core resets the parent's rule on every creation, without a word, and another manager may have set one since the tree was read. A
 * parent that is not there cannot be added under: core's form would offer the top level in its place. The reading service gives one
 * answer for a competency that is gone and for one whose structure may no longer be read, so the structure's first competency is
 * asked for in the same request: only when that comes back is the parent gone, and may leave the tree.
 *
 * Pure: the reading is given to it.
 *
 * @module     local_dimensions/hubv2/addunder
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReadAsk, Reading} from './moves';
import {ROOT} from './tree';

/** What to do: go on, ask first, since the parent has a rule, or stop. */
export type AddUnder = {kind: 'go'} | {kind: 'ask', name: string} | {kind: 'gone'} | {kind: 'unread'};

/**
 * What to read of a parent.
 *
 * @param {number} parent The parent.
 * @returns {object} The competency, and the structure's first one.
 */
export const askUnder = (parent: number): ReadAsk => ({nodes: [parent], pages: [{parent: ROOT, from: 0, count: 1}]});

/**
 * What the reading says.
 *
 * @param {object} reading The answers to askUnder().
 * @returns {object} What to do.
 */
export const addUnder = ({nodes: [answer], pages}: Reading): AddUnder => {
    if (answer.found && answer.node) {
        return answer.node.ruletype ? {kind: 'ask', name: answer.node.shortname} : {kind: 'go'};
    }
    return pages.some((page) => page.total > 0) ? {kind: 'gone'} : {kind: 'unread'};
};
