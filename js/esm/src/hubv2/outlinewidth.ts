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
 * The outline's width in the Both layout, and what of a row's toolbar has room beside its name.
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
export const OUTLINE_WIDTH: PaneSize = {initial: 360, minimum: 200, maximum: 560, step: 24};

/** How much of the panes' width the map always keeps, in pixels. */
export const MAP_RESERVE = 320;

/**
 * The narrowest outline whose first competencies carry three buttons (rowTools() gives the same number), in pixels: under it
 * the levels are indented less, and the panel's divider stops by itself where the outline would go under it. A number of its
 * own, which a new first width does not move.
 */
export const WHOLE_TOOLBAR = 240;

/**
 * What a competency's row takes before its name and at its end, in pixels: the list's padding (16), the row's (12), and the
 * box (18), the chevron (26) and the band (10) with their margins. styles.css draws them; Outline.test.tsx and the
 * stylesheet's test hold the sum.
 */
export const ROW_FRAME = 82;

/** The band's part of that, which the framework's row does without. */
export const BAND_FRAME = 10;

/** The box's part. */
export const BOX_FRAME = 18;

/** The least a toolbar leaves of a name, in pixels: about nine letters. */
export const NAME_LEAST = 64;

/** An indent of one level, in rem: in an outline of WHOLE_TOOLBAR pixels or more, and in a narrower one. */
const INDENT = {whole: 1, narrow: 0.625};

/** How much of its toolbar a row has: all of it, its first two actions and "More", its first one and "More", or "More" alone. */
export type RowTools = 'all' | 'three' | 'two' | 'more';

/** The room of the outline's rows. */
export type RowRoom = {
    // The room of the list, a scroll bar's left out, in pixels; 0 while it is not measured.
    width: number,
    // Whether the outline is narrower than WHOLE_TOOLBAR, scroll bar included, so a bar that comes and goes moves no name.
    narrow: boolean,
    // Whether the pointer is a finger, for which the buttons are larger.
    coarse: boolean,
    // Whether the workspace is narrow, and whether its rows keep no room for a box: nothing hovers there, and none is drawn before
    // several are picked, when no row has a toolbar. Neither when not said.
    stacked?: boolean,
    boxless?: boolean,
};

/** The room before the outline is measured: enough for everything. */
export const UNMEASURED: RowRoom = {width: 0, narrow: false, coarse: false};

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
 * How far a row's parts stand from its padding, in rem. The framework and the first competencies start at one edge.
 *
 * @param {number} level The row's level, the framework's being 1.
 * @param {boolean} narrow Whether the outline is narrower than WHOLE_TOOLBAR.
 * @returns {number} The indent.
 */
export const indentOf = (level: number, narrow: boolean): number =>
    Math.max(0, level - 2) * (narrow ? INDENT.narrow : INDENT.whole);

/**
 * What a row's toolbar takes of it, with its margin, in pixels: buttons of 28 px, or 44, two pixels apart. The word of the
 * selected row's first button is given the room of a long one.
 *
 * @param {string} tools How much of the toolbar.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @returns {number} The width.
 */
export const toolsWidth = (tools: RowTools, coarse: boolean): number => {
    const button = coarse ? 44 : 28;
    return 6 + {more: button, two: button * 2 + 2, three: button * 3 + 4, all: 112 + button * 3 + 15}[tools];
};

/**
 * What is left of a row for its name beside a toolbar, in pixels.
 *
 * @param {object} room The room of the rows.
 * @param {number} level The row's level.
 * @param {string} tools How much of the toolbar.
 * @returns {number} The width, under 0 where it does not fit.
 */
export const nameRoom = (room: RowRoom, level: number, tools: RowTools): number =>
    room.width - ROW_FRAME + (room.boxless ? BOX_FRAME : 0) + (level === 1 ? BAND_FRAME : 0)
        - indentOf(level, room.narrow) * 16 - toolsWidth(tools, room.coarse);

/**
 * How much of its toolbar a row has room for (itemtools.ts). Decided for each row, since the level takes from the name what
 * a narrow outline does: the buttons leave the name NAME_LEAST pixels, and the row's middle, where a click selects it, clear.
 * On a narrow workspace a row has two at most, measured as they are drawn.
 *
 * @param {object} room The room of the rows.
 * @param {number} level The row's level.
 * @returns {string} How much.
 */
export const rowTools = (room: RowRoom, level: number): RowTools => {
    if (room.width === 0) {
        return 'all';
    }
    const steps: RowTools[] = room.stacked ? ['two'] : ['all', 'three'];
    return steps.find((tools) => nameRoom(room, level, tools) >= NAME_LEAST
        && room.width - 16 - toolsWidth(tools, room.coarse) >= room.width / 2) ?? 'more';
};

/**
 * Take the width this browser kept, once: it is gone from there after.
 *
 * @param {string} key What it was kept under; the Learning plans tab's list had its own.
 * @returns {number} The width, 0 for none or for one out of the limits.
 */
export const takeStoredWidth = (key: string = STORAGE_KEY): number => {
    try {
        const stored = Number(window.localStorage.getItem(key));
        window.localStorage.removeItem(key);
        return Number.isInteger(stored) && stored >= OUTLINE_WIDTH.minimum && stored <= OUTLINE_WIDTH.maximum ? stored : 0;
    } catch {
        // A browser may refuse storage; it then kept nothing.
        return 0;
    }
};
