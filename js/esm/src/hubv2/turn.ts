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
 * What becomes of the focus, and of what is open, as the workspace turns narrow or wide: the one table.
 *
 * A width that changes takes away panes, buttons and lists, with the focus that was in them, and the browser gives it to the
 * page's body, where no key of the workspace is heard. So each place has the one that stands for it on the other side. What is
 * still drawn keeps the focus, and is not asked about.
 *
 * A list of the bar that lost its button is closed: nothing would hold it, and the workspace would believe that something is open.
 *
 * Pure: Jest pins it without a page.
 *
 * @module     local_dimensions/hubv2/turn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {BarLayer} from './Bar';

/**
 * Where the focus was: an item of a pane, what says that a press links two, the toolbar of a relation's line or its list, what
 * stands round the panes or on them, the panel, the peek, or a part of the bar.
 */
export type Spot = 'pane' | 'link' | 'line' | 'maptools' | 'legend' | 'panel' | 'sheet' | 'peek' | 'tools' | 'viewmenu' | 'views'
    | 'other';

/**
 * Where it goes: the same item in the pane that is drawn; what says that a press links two, and the line's toolbar, wherever each
 * stands now; the map's toolbar; the legend's list; the peek, or the dock while something is picked; the panel at the side, or its
 * rail; the view options; the view that is shown, in the switch; the first of the tools; the context's button; nowhere. A place
 * that is not drawn is the item's.
 */
export type Target = 'item' | 'link' | 'line' | 'maptools' | 'legend' | 'foot' | 'panel' | 'view' | 'cell' | 'tools' | 'context'
    | null;

/**
 * What each spot is known by, asked in this order of what has the focus while it is still in the page.
 */
const SPOTS: [Spot, string][] = [
    ['sheet', '[data-region="panel-sheet"]'],
    ['peek', '[data-region="peek"]'],
    ['panel', '#local-dimensions-hubv2-panel, [data-region="panel-divider"], [data-action="show-panel"]'],
    ['viewmenu', '[data-action="view-options"], [data-menu="view"]'],
    ['views', '.local-dimensions-central-viewswitch-cell'],
    ['tools', '.local-dimensions-hubv2-ohead, [data-menu="display"], [data-menu="lens"], .local-dimensions-hubv2-bartools, '
        + '.local-dimensions-hubv2-bar-context, [data-region="context-picker"]'],
    // Its buttons are others on each side, and the one that was pressed last may be on both.
    ['maptools', '.local-dimensions-hubv2-maptools'],
    ['legend', '.local-dimensions-hubv2-legend'],
    // Over the map, over both panes, or at the workspace's foot.
    ['link', '[data-region="link-capsule"], [data-region="link-search"], [data-region="made-list"]'],
    // It stands on the map or at its foot, and its list in a layer of its own.
    ['line', '[data-region="line-tools"], [data-region="line-list"]'],
    // The toolbar of an item too, which has fewer buttons on a narrow page, and is at the map's foot there.
    ['pane', '.local-dimensions-hubv2-outline, .local-dimensions-hubv2-canvas, .local-dimensions-hubv2-splitter'],
];

/**
 * Where an element stands.
 *
 * @param {Element|null} element What had the focus.
 * @returns {string} The spot.
 */
export const spotOf = (element: Element | null): Spot => SPOTS.find(([, selector]) => element?.closest(selector))?.[0] ?? 'other';

/**
 * What stands at a narrow workspace's foot and leads to its panel: the peek's button, or the dock's, which lists the picks or, with
 * none, ends the picking. While a new parent is picked the peek has the way out of that instead, as the panel does. One of them is
 * drawn at a time. While a press links two it is the way out of that.
 */
export const FOOT_BUTTON = '[data-action="see-details"], [data-action="list-picks"], [data-action="end-picking"], '
    + '[data-region="peek"] [data-way="movecancel"], [data-action="link-done"]';

/** The way out of the mode in which a press links two; and, while it is open, the search for one of them, and its field. */
export const LINK_DONE = '[data-action="link-done"]';
export const LINK_SEARCH = '[data-region="link-search"]';
export const LINK_FIELD = `${LINK_SEARCH} input`;

/** The Tab stop of the map's toolbar, and that of the toolbar of a relation's line, which may be drawn beside it. */
export const MAP_TOOL = '.local-dimensions-hubv2-maptools [data-tool][tabindex="0"]';
export const LINE_TOOL = '[data-region="line-tools"] [data-tool][tabindex="0"]';

/** The table: from each spot, as the workspace turns narrow and as it turns wide. */
const FOCUS: Record<Spot, {narrow: Target, wide: Target}> = {
    pane: {narrow: 'item', wide: 'item'},
    link: {narrow: 'link', wide: 'link'},
    line: {narrow: 'line', wide: 'line'},
    maptools: {narrow: 'maptools', wide: 'maptools'},
    legend: {narrow: 'legend', wide: 'legend'},
    panel: {narrow: 'foot', wide: null},
    sheet: {narrow: null, wide: 'panel'},
    peek: {narrow: null, wide: 'panel'},
    // The tree's three and the bar's are in the view options there.
    tools: {narrow: 'view', wide: 'tools'},
    viewmenu: {narrow: null, wide: 'tools'},
    views: {narrow: 'cell', wide: 'cell'},
    other: {narrow: null, wide: null},
};

/**
 * Where the focus goes from a spot that is gone.
 *
 * @param {string} spot The spot.
 * @param {boolean} stacked Whether the workspace is narrow now.
 * @returns {string|null} The place, null for none.
 */
export const afterTurn = (spot: Spot, stacked: boolean): Target => FOCUS[spot][stacked ? 'narrow' : 'wide'];

/**
 * What of the bar is open, and what becomes of it: it stays with its button; or it closes, and the button that took the place of
 * its own has the focus.
 */
const LAYERS: Record<BarLayer, {narrow: Target | 'stays', wide: Target | 'stays'}> = {
    structure: {narrow: 'stays', wide: 'stays'},
    menu: {narrow: 'stays', wide: 'stays'},
    // The bar closes it itself once the field is there (Bar.tsx), and the dock its own menu (Dock.tsx).
    search: {narrow: 'stays', wide: 'stays'},
    dock: {narrow: 'stays', wide: 'stays'},
    context: {narrow: 'view', wide: 'context'},
    view: {narrow: 'stays', wide: 'tools'},
};

/**
 * What becomes of what is open of the bar.
 *
 * @param {string|null} layer It, null for nothing.
 * @param {boolean} stacked Whether the workspace is narrow now.
 * @returns {string|null} Where the focus goes as it closes; 'stays' for what stays open, or for nothing.
 */
export const layerAfterTurn = (layer: BarLayer | null, stacked: boolean): Target | 'stays' =>
    (layer === null ? 'stays' : LAYERS[layer][stacked ? 'narrow' : 'wide']);

/**
 * Whether the menu of an item closes: its pane is gone, or what it held was for the other side of the width, and an empty box would
 * have no item to hear a key.
 *
 * @param {object|null} menu The menu: its item's key, whether its pane is drawn, and whether it holds anything; null for none.
 * @returns {string|null} The item that has the focus as it closes, by its key; null for a menu that stays, or for none.
 */
export const menuAfterTurn = (menu: {key: string, drawn: boolean, holds: boolean} | null): string | null =>
    (menu === null || (menu.drawn && menu.holds) ? null : menu.key);

/**
 * Give the focus to the first of some places that takes it: one may not be drawn, and an item knows by itself where it is.
 *
 * @param {Array} places The places, each an element, or what gives the focus to one; nothing for one that is not drawn.
 * @returns {void}
 */
export const focusFirst = (places: (HTMLElement | (() => void) | null | undefined)[]): void => {
    places.some((place) => {
        if (typeof place === 'function') {
            place();
        } else {
            place?.focus({preventScroll: true});
        }
        return place && document.activeElement !== null && document.activeElement !== document.body;
    });
};
