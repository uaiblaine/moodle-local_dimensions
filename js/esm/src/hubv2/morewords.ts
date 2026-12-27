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
 * What is said in the place of children that are not read: how many the next page brings, that they are on their way, or that
 * they were lost. One answer for the tree's row and the map's card, on screen and in the item's name.
 *
 * @module     local_dimensions/hubv2/morewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fill, fillCount} from './strings';
import type {Labels} from './strings';

/** The children it stands for: how many are known to remain, 0 for a branch nothing was read of, and whether they were lost. */
export type Unread = {remaining: number, failed: boolean, of: string};

/** The words: what is told, what a press does, and the item's name. An empty one is not drawn. */
export type MoreWords = {state: 'more' | 'busy' | 'failed', line: string, action: string, name: string};

/**
 * The words.
 *
 * @param {object} labels The labels.
 * @param {object} unread The children.
 * @param {boolean} busy Whether they are being asked for.
 * @param {number} pagesize How many a page brings at most.
 * @returns {object} The words.
 */
export const moreWords = (labels: Labels, unread: Unread, busy: boolean, pagesize: number): MoreWords => {
    const {remaining, failed, of} = unread;
    const whole = remaining === 0;
    if (busy) {
        const line = whole ? fill(labels.hubv2_branch_opening, of) : labels['core:loading'];
        return {state: 'busy', line, action: '', name: line};
    }
    if (failed) {
        const line = whole ? fill(labels.hubv2_branch_failed, of) : labels.hubv2_more_failed;
        const action = labels.hubv2_insights_retry;
        return {state: 'failed', line, action, name: `${line} ${action}`};
    }
    const line = fillCount(labels, 'hubv2_outline_remaining', remaining);
    const action = fill(labels.hubv2_loadmore, String(Math.min(remaining, pagesize)));
    return {state: 'more', line, action, name: `${action}, ${line}`};
};
