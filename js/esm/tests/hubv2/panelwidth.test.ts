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
 * Tests for the panel's width beside the panes, and for when there is no room for them side by side.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {PANEL_WIDTH, STACK_BELOW, boxesAsRows, isStacked, listAsTable, openingWidth, panelBounds} from '../../src/hubv2/panelwidth';
import {OUTLINE_WIDTH, outlineBounds} from '../../src/hubv2/outlinewidth';
import {clampWidth, keyWidth, upperBound} from '../../src/hubv2/panewidth';

const END = {side: 'end', rtl: false} as const;

describe('the panes', () => {
    it('stack under one width, which is the narrowest everything fits side by side at', () => {
        expect(STACK_BELOW).toBe(816);
        expect(isStacked(815)).toBe(true);
        expect(isStacked(816)).toBe(false);
        expect(isStacked(0)).toBe(false);
        expect(upperBound(panelBounds(816, 'both', 264))).toBe(PANEL_WIDTH.minimum);
    });
});

describe('the panel', () => {
    it('leaves the outline or the map 320 px beside its divider, and both of them 528', () => {
        expect(upperBound(panelBounds(900, 'map', 264))).toBe(900 - 8 - 320);
        expect(upperBound(panelBounds(900, 'outline', 264))).toBe(900 - 8 - 320);
        expect(upperBound(panelBounds(1100, 'both', 264))).toBe(1100 - 8 - 528);
        expect(upperBound(panelBounds(2000, 'both', 264))).toBe(PANEL_WIDTH.maximum);
        expect(upperBound(panelBounds(0, 'both', 264))).toBe(PANEL_WIDTH.maximum);
    });

    it('opens at its first width, and goes down to 330 px before the outline goes under its own', () => {
        /**
         * The panel's and the outline's widths in a workspace where nobody chose any.
         *
         * @param {number} workspace The workspace's width.
         * @returns {Array} The panel's and the outline's.
         */
        const opening = (workspace: number): number[] => {
            const panel = openingWidth(workspace, 'both', OUTLINE_WIDTH.initial);
            return [panel, clampWidth(outlineBounds(workspace - 8 - panel), OUTLINE_WIDTH.initial)];
        };
        expect(opening(1400)).toEqual([360, 360]);
        expect(opening(1056)).toEqual([360, 360]);
        expect(opening(1040)).toEqual([344, 360]);
        expect(opening(1026)).toEqual([330, 360]);
        // A 1366 px page with the theme's drawer open.
        expect(opening(928)).toEqual([330, 270]);
        // Where 330 px would leave the outline less than its toolbar needs, the panel gives way again.
        expect(opening(880)[0]).toBe(304);
        expect(openingWidth(928, 'map', 360)).toBe(360);
        expect(openingWidth(0, 'both', 360)).toBe(360);
    });

    it('stays as it opened when the outline is given a width, so its divider moves nothing else', () => {
        expect([200, 240, 264, 300, 560].map((outline) => openingWidth(928, 'both', outline))).toEqual([330, 330, 330, 330, 330]);
    });

    it('stops with the arrow where the outline would shrink, and goes on with End', () => {
        const bounds = panelBounds(928, 'both', 264);
        expect(keyWidth(bounds, END, 'ArrowLeft', 340)).toBe(352);
        expect(keyWidth(bounds, END, 'End', 352)).toBe(392);
        expect(keyWidth(bounds, END, 'ArrowLeft', 392)).toBe(392);
        // An outline the viewer made narrower than its toolbar asks for keeps that width, and leaves the panel the rest.
        expect(keyWidth(panelBounds(928, 'both', 200), END, 'ArrowLeft', 380)).toBe(392);
    });

    it('draws its numbers one under the other when they do not fit, and its list as a table when it does', () => {
        expect([329, 330].map(boxesAsRows)).toEqual([true, false]);
        expect(boxesAsRows(0)).toBe(false);
        expect([479, 480].map(listAsTable)).toEqual([false, true]);
    });
});
