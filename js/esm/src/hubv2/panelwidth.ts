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
 * The panel's width beside the panes, and when there is no room beside them: the workspace then shows one pane at a time, and the
 * panel is a sheet.
 *
 * What decides is the workspace's own width and never the window's, since the theme's drawers take their part of it. In the
 * Both layout the panel has a softer bound (panewidth.ts): the width at which the outline would be drawn too narrow for its
 * rows' toolbar, or narrower than the viewer made it. Until the viewer gives the panel a width, it opens narrower than its
 * first one where that leaves the outline its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panelwidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {MAP_RESERVE, OUTLINE_WIDTH, WHOLE_TOOLBAR} from './outlinewidth';
import {firstWidth} from './panewidth';
import type {PaneBounds, PaneSize} from './panewidth';
import type {Layout} from './selection';

/** The panel's widths, in pixels; the limits are the server's too (hub_map::PANE_WIDTHS). */
export const PANEL_WIDTH: PaneSize = {initial: 360, minimum: 280, maximum: 640, step: 24};

/** The width of a divider, in pixels (.local-dimensions-hubv2-splitter). */
export const DIVIDER = 8;

/** Under this the panel's three numbers do not fit side by side, in pixels. */
const BOXES_FIT = 330;

/** From this width the panel's list of uses is a table, in pixels. */
const TABLE_FITS = 480;

/** The workspace's narrowest width with everything side by side, one value for the three layouts, in pixels. */
export const STACK_BELOW = PANEL_WIDTH.minimum + DIVIDER + OUTLINE_WIDTH.minimum + DIVIDER + MAP_RESERVE;

/**
 * Whether the workspace is too narrow for its panes side by side.
 *
 * @param {number} workspace The workspace's width, 0 while it is not known.
 * @returns {boolean} Whether it is.
 */
export const isStacked = (workspace: number): boolean => workspace > 0 && workspace < STACK_BELOW;

/**
 * The widths the panel may take beside the panes.
 *
 * @param {number} workspace The workspace's width, 0 while it is not known.
 * @param {string} layout The layout.
 * @param {number} outline The width chosen for the outline.
 * @returns {object} The bounds.
 */
export const panelBounds = (workspace: number, layout: Layout, outline: number): PaneBounds => {
    const beside = Math.max(0, workspace - DIVIDER - MAP_RESERVE);
    if (layout !== 'both') {
        return {...PANEL_WIDTH, room: beside};
    }
    const room = Math.max(0, beside - DIVIDER - OUTLINE_WIDTH.minimum);
    return workspace > 0
        ? {...PANEL_WIDTH, room, soft: beside - DIVIDER - Math.min(WHOLE_TOOLBAR, outline)}
        : {...PANEL_WIDTH, room};
};

/**
 * The width the panel has until the viewer gives it one: in the Both layout it goes down to what its three numbers need before
 * the outline goes under its first width. What the outline was given does not count, or the panel would move as soon as the
 * outline's divider is dragged.
 *
 * @param {number} workspace The workspace's width, 0 while it is not known.
 * @param {string} layout The layout.
 * @param {number} outline The width chosen for the outline.
 * @returns {number} The width.
 */
export const openingWidth = (workspace: number, layout: Layout, outline: number): number => {
    const bounds = panelBounds(workspace, layout, outline);
    if (layout !== 'both' || workspace === 0) {
        return firstWidth(bounds);
    }
    const left = workspace - 2 * DIVIDER - MAP_RESERVE - OUTLINE_WIDTH.initial;
    return firstWidth({...bounds, initial: Math.min(PANEL_WIDTH.initial, Math.max(BOXES_FIT, left))});
};

/**
 * Whether the panel's numbers are drawn as rows, one under the other.
 *
 * @param {number} width The width the panel is drawn at, 0 while it is not known.
 * @returns {boolean} Whether they are.
 */
export const boxesAsRows = (width: number): boolean => width > 0 && width < BOXES_FIT;

/**
 * Whether the panel's list of uses has room for the window's columns.
 *
 * @param {number} width The width the panel is drawn at, 0 while it is not known.
 * @returns {boolean} Whether it has.
 */
export const listAsTable = (width: number): boolean => width >= TABLE_FITS;
