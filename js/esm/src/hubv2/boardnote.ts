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
 * has to be told so, and how to have the rest from where the board is seen; that it goes on past the map; and that the columns of a
 * structure with one domain are no domains. And what a screen reader is told of the
 * keys, which are not those of the tree where nothing closes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardnote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {BoardPlan} from './boardlayout';
import type {Means} from './linkview';
import type {Drawn} from './mapview';
import {fillObject} from './strings';
import type {Labels} from './strings';

/** What decides what is written. */
export type NoteFacts = {
    // The board, null in Columns, of which nothing is.
    plan: Pick<BoardPlan, 'onedomain'> | null,
    // Whether the next level does not fit, how many competencies are there and how many the structure has.
    held: boolean,
    shown: number,
    // Null where nobody told it, as of one branch alone.
    total: number | null,
    // Whether the rows are too small for the button that opens one, which the current one's toolbar has then; and whether the board
    // is larger than the map at its least zoom, where it stands over all it can. Neither when not said.
    small?: boolean,
    cut?: boolean,
};

/** A note of the map: all of it, and the few words it folds to on a narrow or a low map, '' for one that never folds. */
export type MapNote = {
    text: string,
    brief: string,
    // Whether it is of a wait, which the workspace says by itself.
    waits: boolean,
    // What can be done about it, and its words; absent for nothing.
    again?: {words: string, run: () => void},
};

/**
 * What a note folds to: of what is not there, which is the first thing to know, then of what is out of sight.
 *
 * @param {object} labels The labels.
 * @param {string} some How many of all are there, '' for all of them.
 * @param {boolean} cut Whether the board is larger than the map.
 * @param {boolean} one Whether its columns are of one domain.
 * @returns {string} The words.
 */
const briefOf = (labels: Labels, some: string, cut: boolean, one: boolean): string =>
    some || (cut && labels.hubv2_board_cut) || (one ? labels.hubv2_board_onedomain_short : '');

/**
 * What is written.
 *
 * @param {object} labels The labels.
 * @param {object} facts What decides it.
 * @returns {object|null} The note, null for nothing.
 */
export const boardNote = (labels: Labels, {plan, held, shown, total, small = false, cut = false}: NoteFacts): MapNote | null => {
    if (plan === null || (plan.onedomain === null && !held && !cut)) {
        return null;
    }
    const some = held && total !== null ? {shown: String(shown), total: String(total)} : null;
    return {
        text: [
            ...plan.onedomain === null ? [] : [labels.hubv2_board_onedomain],
            ...some ? [fillObject(labels.hubv2_board_some, some)] : [],
            // From where it is a crowd of blocks nobody opens one, and on a phone a third sentence would cover them.
            ...held && !cut ? [small ? labels.hubv2_board_held_small : labels.hubv2_board_held] : [],
            ...cut ? [labels.hubv2_board_cut] : [],
        ].join(' '),
        brief: briefOf(labels, some ? fillObject(labels.hubv2_board_some_short, some) : '', cut, plan.onedomain !== null),
        waits: false,
    };
};

/**
 * What is written while the board is read.
 *
 * @param {string} words What is said of the wait, '' for none.
 * @returns {object|null} The note, null for nothing.
 */
export const waitNote = (words: string): MapNote | null => (words === '' ? null : {text: words, brief: '', waits: true});

/** What Enter does to a card, by what a press means. */
const PRESSES = {selects: 'hubv2_a11y_select', pairs: 'hubv2_a11y_choose', marks: 'hubv2_a11y_mark'};

/**
 * What each card of the map is described by: the keys that go on from it, and what Enter does to it, which is another thing while a
 * press links two or marks.
 *
 * @param {object} labels The labels.
 * @param {string} drawn How the map is drawn.
 * @param {string|null} press What a press means besides selecting, null for that.
 * @returns {string} The words.
 */
export const walkWords = (labels: Labels, drawn: Drawn, press: Means | null = null): string => [({
    columns: `${labels.hubv2_a11y_node} ${labels.hubv2_a11y_blocks}`, board: labels.hubv2_a11y_board,
    network: labels.hubv2_a11y_network,
})[drawn], labels[PRESSES[press ?? 'selects']]].join(' ');
