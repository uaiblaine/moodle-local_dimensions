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
 * The outline's width in the Both layout, and the width under which its rows shrink their toolbar.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {PaneBounds, PaneSize} from './panewidth';

/** The outline's widths, in pixels; the limits are the server's too (hub_map::PANE_WIDTHS). */
export const OUTLINE_WIDTH: PaneSize = {initial: 264, minimum: 200, maximum: 560, step: 24};

/** How much of the panes' width the map always keeps, in pixels. */
export const MAP_RESERVE = 320;

/** The narrowest outline whose rows carry their whole toolbar: a key step under its first width, in pixels. */
export const WHOLE_TOOLBAR = OUTLINE_WIDTH.initial - OUTLINE_WIDTH.step;

/**
 * How much wider the outline has to be for a row's whole toolbar on a coarse pointer: twice the 36 px its three buttons
 * gain there, so they stay as far from the row's middle.
 */
const COARSE_EXTRA = 72;

/** The localStorage key the outline's width was kept under. */
export const STORAGE_KEY = 'local_dimensions_hubv2_outline_width';

/**
 * The widths the outline may take beside the map.
 *
 * @param {number} panes The width of the outline, its divider and the map together, in pixels; 0 while it is not known.
 * @returns {object} The bounds.
 */
export const outlineBounds = (panes: number): PaneBounds => ({...OUTLINE_WIDTH, room: Math.max(0, panes - MAP_RESERVE)});

/**
 * Whether the outline is too narrow for its rows to carry their whole toolbar (itemtools.ts): under that, the buttons take
 * the name's room and the row's middle, where a click means to select it.
 *
 * @param {number} width The width the outline is drawn at, 0 when unknown.
 * @param {boolean} coarse Whether the pointer is a finger, for which the buttons are larger.
 * @returns {boolean} Whether it is.
 */
export const isNarrow = (width: number, coarse: boolean): boolean =>
    width > 0 && Math.round(width) < WHOLE_TOOLBAR + (coarse ? COARSE_EXTRA : 0);

/**
 * Take the width this browser kept, once: it is gone from there after.
 *
 * @returns {number} The width, 0 for none or for one out of the limits.
 */
export const takeStoredWidth = (): number => {
    try {
        const stored = Number(window.localStorage.getItem(STORAGE_KEY));
        window.localStorage.removeItem(STORAGE_KEY);
        return Number.isInteger(stored) && stored >= OUTLINE_WIDTH.minimum && stored <= OUTLINE_WIDTH.maximum ? stored : 0;
    } catch {
        // A browser may refuse storage; it then kept nothing.
        return 0;
    }
};
