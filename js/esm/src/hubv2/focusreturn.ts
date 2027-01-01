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
 * Where the focus goes when one of the workspace's layers closes (a node's menu, the palette, "Move to"),
 * so it never falls to the page's body.
 *
 * A layer opened on an item (a row or a node, by a key, a right click or its toolbar) gives the focus back
 * to that item, in its pane, which owns the Tab stop: the toolbar is out of the Tab order and may be gone by
 * then. A layer opened by another layer that has since closed (the palette or a menu running "Move to") gives
 * it to the selected item of the pane that last had the focus, or of the pane still drawn.
 *
 * What comes with an answer (a move that ended) takes the focus only where it left it: a person who went on to the search or
 * the panel meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/focusreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isTextField} from './gestures';
import type {FocusPlace} from './undo';

/** The panes and the message about a move, by what their elements carry. */
const PLACES: [FocusPlace, string][] = [
    ['toast', '[data-region="move-toast"]'],
    ['tree', '.local-dimensions-hubv2-tree'],
    ['map', '.local-dimensions-hubv2-canvas'],
];

/** What says that a press means something else than selecting: one of the two (Capsule.tsx). */
export const CAPSULE = '[data-region="link-capsule"], [data-region="sim-capsule"]';

/**
 * A list of relations (LineTools.tsx), or what says that a press links two, or marks, and the search it opens (LinkCapsule.tsx):
 * what is done there is told with the key that undoes it, and an answer leaves the focus there, where the next one is asked for.
 */
const LIST = `[data-region="line-list"], [data-region="made-list"], ${CAPSULE}, [data-region="link-search"], `
    + '[data-region="sim-list"]';

/** One of the two panes. */
export type Pane = 'outline' | 'map';

/** What opened a layer. */
export type LayerOrigin =
    {kind: 'item', pane: Pane}
    | {kind: 'layer'};

/** Where the focus goes: an item of a pane, or nowhere to go. */
export type FocusReturn = {kind: 'item', pane: Pane} | {kind: 'none'};

/**
 * The pane to give the focus to: the one asked for when it is drawn, else the outline, else the map.
 *
 * @param {string|null} wanted The pane asked for, or null.
 * @param {object} panes Which panes are drawn.
 * @returns {string|null} The pane, or null when neither is drawn.
 */
export const drawnPane = (wanted: Pane | null, panes: {outline: boolean, map: boolean}): Pane | null => {
    if (wanted && panes[wanted]) {
        return wanted;
    }
    if (panes.outline) {
        return 'outline';
    }
    return panes.map ? 'map' : null;
};

/**
 * Where the focus goes when a layer closes.
 *
 * @param {object} origin What opened the layer.
 * @param {string|null} lastpane The pane that last had the focus, or null.
 * @param {object} panes Which panes are drawn now.
 * @returns {object} Where the focus goes.
 */
export const focusReturn = (origin: LayerOrigin, lastpane: Pane | null, panes: {outline: boolean, map: boolean}): FocusReturn => {
    const pane = drawnPane(origin.kind === 'item' ? origin.pane : lastpane, panes);
    return pane ? {kind: 'item', pane} : {kind: 'none'};
};

/**
 * Where the focus is, as the workspace's answers and its undo key need it.
 *
 * @param {Element|null} active What has the focus.
 * @param {Element|null} workspace The workspace.
 * @returns {string} One of the panes, a list of relations or what links two, the message, nothing, a text field, or elsewhere.
 */
export const focusPlace = (active: Element | null, workspace: Element | null): FocusPlace => {
    if (active === null || active === document.body) {
        return 'nothing';
    }
    if (isTextField(active)) {
        return 'field';
    }
    if (active.closest(LIST) !== null) {
        return 'list';
    }
    const place = workspace?.contains(active) ? PLACES.find(([, selector]) => active.closest(selector) !== null) : undefined;
    return place ? place[0] : 'elsewhere';
};

/**
 * Whether an answer may move the focus to what it is about.
 *
 * @param {Element|null} active What has the focus.
 * @param {Element|null} workspace The workspace.
 * @returns {boolean} Whether it is on nothing, in a pane or in the message about a move.
 */
export const mayTakeFocus = (active: Element | null, workspace: Element | null): boolean =>
    !['field', 'list', 'elsewhere'].includes(focusPlace(active, workspace));

/**
 * Whether the person is still where they were when they asked for something, so that its answer may take the focus. A layer that
 * closed over the question takes what had the focus with it: they went nowhere.
 *
 * @param {Element|null} had What had the focus then.
 * @param {Element|null} active What has it now.
 * @returns {boolean} Whether they are.
 */
export const stayedPut = (had: Element | null, active: Element | null): boolean =>
    active === had || active === null || active === document.body || had?.isConnected === false;

/** What had the focus as something was asked for, and what was written in it, when that is a field. */
export type AskedFrom = {had: Element | null, text: string};

/**
 * What is written in a field.
 *
 * @param {Element|null} element What may be one.
 * @returns {string} It, '' for anything else.
 */
const textOf = (element: Element | null): string => (element as HTMLInputElement | null)?.value ?? '';

/**
 * Note where somebody asks from. Asked in a layer, that is what the layer gives the focus back to: it is noted once that is gone.
 *
 * @param {Element|null} active What has the focus.
 * @returns {object} It.
 */
export const askedFrom = (active: Element | null): AskedFrom => ({had: active, text: textOf(active)});

/**
 * Whether the focus is on the very control something was asked from: a button of the bar, or a field nobody has typed in since.
 * What is not there any more is no place to be at, so this answers less than stayedPut() does.
 *
 * @param {object} from Where it was asked from.
 * @param {Element|null} active What has the focus now.
 * @returns {boolean} Whether it is.
 */
export const stillAt = ({had, text}: AskedFrom, active: Element | null): boolean =>
    active !== null && active === had && textOf(active) === text;

/** Whom a pane gave the focus to as the item that had it left it, and who had it before; null where nobody was. */
export type Handed = {from: Element, to: Element} | null;

/** Where a walk to a competency began: what had the focus then, and the panel's sheet when it was up, null when it was not. */
export type WalkFrom = {had: Element | null, sheet: Element | null};

/**
 * Whether a walk that arrives may take the focus to where it leads. One that began in the sheet arrives as that goes, and what had
 * the focus goes with it whatever the person did since: it takes a focus that is on nothing, or in the sheet still. One that began
 * on a card takes it from the one the map gave it to as that card left with an arrangement: nobody went there.
 *
 * @param {object} walk Where it began.
 * @param {Element|null} active What has the focus now.
 * @param {object|null} handed Whom the map gave the focus to by itself, where it did.
 * @returns {boolean} Whether it may.
 */
export const mayLand = ({had, sheet}: WalkFrom, active: Element | null, handed: Handed = null): boolean =>
    (sheet === null ? stayedPut(had, active) || (handed !== null && handed.from === had && handed.to === active)
        : active === null || active === document.body || sheet.contains(active));
