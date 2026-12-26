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
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker or a lens's list, and what is selected is then not described. A name pressed
 * in the list leaves a trail: the panel describes that competency, with the way back to the list. What the person selects
 * anywhere else ends both.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a trail, a move in progress. It is
 * hidden again after, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Measure} from './insights';
import type {UsageKind} from './types';

/** What fills the panel in place of what is selected. */
export type Filling = 'checker' | 'list';

/** Where a lens's list was left: how many entries it showed, and the name pressed last (LensList.tsx). */
export type Trail = {shown: number, name: string};

/** What the panel holds besides what is selected. */
export type Content = {filling: Filling | null, trail: Trail | null};

/** A panel that describes what is selected, and nothing else. */
export const PLAIN: Content = {filling: null, trail: null};

/**
 * What the panel holds once something is selected.
 *
 * @param {object} content What it held.
 * @param {boolean} led Whether what fills the panel led there: a name of the list, a finding.
 * @returns {object} What it holds.
 */
export const afterSelection = (content: Content, led: boolean): Content => {
    if (!led) {
        return PLAIN;
    }
    return content.filling === 'list' ? {filling: null, trail: content.trail} : content;
};

/**
 * What the panel holds once the list is no longer what was asked for: the checker stays.
 *
 * @param {object} content What it held.
 * @returns {object} What it holds.
 */
export const withoutList = (content: Content): Content =>
    (content.filling === 'checker' ? content : PLAIN);

/** What decides whether the panel is drawn. */
export type PanelFacts = Content & {
    // The panes stand one under the other: nothing is hidden there.
    stacked: boolean,
    // The viewer's own choice, which is saved.
    hidden: boolean,
    moving: boolean,
};

/**
 * Whether the panel is drawn; the rail with the button that shows it is drawn otherwise.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it is.
 */
export const panelDrawn = ({stacked, hidden, moving, filling, trail}: PanelFacts): boolean =>
    stacked || !hidden || moving || filling !== null || trail !== null;

/**
 * Whether the panel shows what is selected: what fills it, while something does, is all there is in it.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it does.
 */
export const showsSelection = (facts: PanelFacts): boolean => panelDrawn(facts) && facts.filling === null;

/** What stays while the page does. */
export type KeptView = {
    // The sections unfolded, by their key.
    folds: string[],
    // The kind whose list was opened last under the numbers.
    list: UsageKind | null,
    // Whether the map draws its overview, and what the usage lens counts.
    minimap: boolean,
    measure: Measure,
    // Whether the workspace covers the page.
    expanded: boolean,
};

/** The view kept, null before the first workspace of the page. */
let kept: KeptView | null = null;

/**
 * The view a workspace starts with: the one kept on this page, or that of a page just opened.
 *
 * @returns {object} The view.
 */
export const keptView = (): KeptView => kept
    ?? {folds: [], list: null, minimap: false, measure: 'courses', expanded: false};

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
