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
 * What is written on the map of what a board does not show, and why its columns are what they are: a person who sees 104 of 2,001
 * has to be told so, and that the columns of a structure with one domain are no domains. And what a screen reader is told of the
 * keys, which are not those of the tree where nothing closes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardnote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {BoardPlan} from './boardlayout';
import {fillObject} from './strings';
import type {Labels} from './strings';

/** What decides what is written. */
export type NoteFacts = {
    // The board, null in Columns, of which nothing is.
    plan: Pick<BoardPlan, 'onedomain'> | null,
    // Whether the next level does not fit, how many competencies are there and how many the structure has.
    held: boolean,
    shown: number,
    total: number,
};

/**
 * What is written.
 *
 * @param {object} labels The labels.
 * @param {object} facts What decides it.
 * @returns {string} The words, '' for nothing.
 */
export const boardNote = (labels: Labels, {plan, held, shown, total}: NoteFacts): string => (plan === null ? '' : [
    ...plan.onedomain === null ? [] : [labels.hubv2_board_onedomain],
    ...held ? [fillObject(labels.hubv2_board_some, {shown: String(shown), total: String(total)}), labels.hubv2_board_held] : [],
].join(' '));

/**
 * What each card of the map is described by: the keys that go on from it.
 *
 * @param {object} labels The labels.
 * @param {boolean} board Whether the map is a board.
 * @returns {string} The words.
 */
export const walkWords = (labels: Labels, board: boolean): string =>
    (board ? labels.hubv2_a11y_board : `${labels.hubv2_a11y_node} ${labels.hubv2_a11y_blocks}`);
