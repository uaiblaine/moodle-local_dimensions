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
 * Whether the panel is drawn, and what of it stays while the page does: which of its sections and lists are open, and
 * whether a lens shows it although it is hidden.
 *
 * A hidden panel shows itself for as long as something lives only there: the checker, a move in progress, and, for the
 * visit, a lens, whose legend, measure and failure are in it. A lens counts whether it is chosen now or was on when the
 * page opened. Hiding the panel again ends that, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Lens} from './insights';
import type {UsageKind} from './types';

/** What decides whether the panel is drawn. */
export type PanelFacts = {
    // The panes stand one under the other: nothing is hidden there.
    stacked: boolean,
    // The viewer's own choice, which is saved.
    hidden: boolean,
    checker: boolean,
    moving: boolean,
    // A lens shows it for the visit.
    lensvisit: boolean,
};

/**
 * Whether the panel is drawn; the rail with the button that shows it is drawn otherwise.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it is.
 */
export const panelDrawn = ({stacked, hidden, checker, moving, lensvisit}: PanelFacts): boolean =>
    stacked || !hidden || checker || moving || lensvisit;

/**
 * Whether the panel shows what is selected: the checker, while it is open, is all there is in it.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it does.
 */
export const showsSelection = (facts: PanelFacts): boolean => panelDrawn(facts) && !facts.checker;

/** What of the panel stays while the page does. */
export type KeptView = {
    lensvisit: boolean,
    // The sections unfolded, by their key.
    folds: string[],
    // The kind whose list was opened last under the numbers.
    list: UsageKind | null,
};

/** The view kept, null before the first workspace of the page. */
let kept: KeptView | null = null;

/**
 * The view a workspace starts with: the one kept on this page, or that of a page just opened, where a lens that is on
 * shows the panel.
 *
 * @param {string} lens The lens the workspace opens with.
 * @returns {object} The view.
 */
export const keptView = (lens: Lens): KeptView => kept ?? {lensvisit: lens !== 'none', folds: [], list: null};

/**
 * Keep the view for the next workspace of this page.
 *
 * @param {object|null} view The view; null forgets it.
 * @returns {void}
 */
export const keepView = (view: KeptView | null): void => {
    kept = view;
};

/**
 * Fold a section, or unfold it.
 *
 * @param {Array} folds The sections unfolded.
 * @param {string} key The section.
 * @returns {Array} The sections unfolded after it.
 */
export const toggleFold = (folds: string[], key: string): string[] =>
    (folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key]);
