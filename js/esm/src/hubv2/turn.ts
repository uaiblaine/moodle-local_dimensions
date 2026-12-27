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

/** Where the focus was: an item of a pane, what stands round the panes, the panel, the peek, or a part of the bar. */
export type Spot = 'pane' | 'panel' | 'sheet' | 'peek' | 'tools' | 'viewmenu' | 'views' | 'other';

/**
 * Where it goes: the same item in the pane that is drawn; the peek, or the dock while something is picked; the panel at the side,
 * or its rail; the view options; the view that is shown, in the switch; the first of the tools; the context's button; nowhere.
 */
export type Target = 'item' | 'foot' | 'panel' | 'view' | 'cell' | 'tools' | 'context' | null;

/**
 * What each spot is known by, asked in this order of an element that may have left the page: with it goes what was round it as far
 * as the part that is no longer drawn, so each is the part itself and nothing that stays.
 */
const SPOTS: [Spot, string][] = [
    ['sheet', '[data-region="panel-sheet"]'],
    ['peek', '[data-region="peek"]'],
    ['panel', '#local-dimensions-hubv2-panel, [data-region="panel-divider"], [data-action="show-panel"]'],
    ['viewmenu', '[data-action="view-options"], [data-menu="view"]'],
    ['views', '.local-dimensions-central-viewswitch-cell'],
    ['tools', '.local-dimensions-hubv2-ohead, [data-menu="display"], [data-menu="lens"], .local-dimensions-hubv2-bartools, '
        + '.local-dimensions-hubv2-bar-context, [data-region="context-picker"]'],
    ['pane', '.local-dimensions-hubv2-outline, .local-dimensions-hubv2-canvas, .local-dimensions-hubv2-splitter'],
];

/**
 * Where an element stands, or stood.
 *
 * @param {Element|null} element What had the focus.
 * @returns {string} The spot.
 */
export const spotOf = (element: Element | null): Spot => SPOTS.find(([, selector]) => element?.closest(selector))?.[0] ?? 'other';

/** The table: from each spot, as the workspace turns narrow and as it turns wide. */
const FOCUS: Record<Spot, {narrow: Target, wide: Target}> = {
    pane: {narrow: 'item', wide: 'item'},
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
