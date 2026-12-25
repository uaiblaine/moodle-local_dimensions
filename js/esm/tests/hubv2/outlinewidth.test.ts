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
 * Tests for the outline's width beside the map, the width under which its rows shrink their toolbar, and the one an
 * earlier version kept in the browser. The divider's keys and its drag are panewidth.test.ts's.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {MAP_RESERVE, OUTLINE_WIDTH, STORAGE_KEY, isNarrow, outlineBounds, takeStoredWidth} from '../../src/hubv2/outlinewidth';
import {clampWidth, upperBound} from '../../src/hubv2/panewidth';

describe('the outline\'s width', () => {
    it('is held between its minimum and its maximum', () => {
        expect(clampWidth(outlineBounds(0), 100)).toBe(OUTLINE_WIDTH.minimum);
        expect(clampWidth(outlineBounds(0), 900)).toBe(OUTLINE_WIDTH.maximum);
    });

    it('leaves the map its reserve when the panes are narrow, never going under the minimum', () => {
        expect(upperBound(outlineBounds(800))).toBe(800 - MAP_RESERVE);
        expect(clampWidth(outlineBounds(800), 560)).toBe(480);
        expect(upperBound(outlineBounds(400))).toBe(OUTLINE_WIDTH.minimum);
        expect(upperBound(outlineBounds(2000))).toBe(OUTLINE_WIDTH.maximum);
    });
});

describe('a narrow outline', () => {
    // What three buttons take of the outline's end: themselves, their gaps, the toolbar's, the row's and the list's padding.
    const TOOLBAR = {fine: 28 * 3 + 21, coarse: 40 * 3 + 21};

    /**
     * The narrowest outline whose rows carry their whole toolbar.
     *
     * @param {boolean} coarse Whether the pointer is a finger.
     * @returns {number} The width.
     */
    const least = (coarse: boolean): number =>
        [...Array(OUTLINE_WIDTH.maximum).keys()].find((width) => width > 0 && !isNarrow(width, coarse)) ?? 0;

    it('is the one a Moodle page 1366 px wide leaves, and neither the default nor the 262 px of a 1440 px page', () => {
        expect(isNarrow(OUTLINE_WIDTH.minimum, false)).toBe(true);
        expect(isNarrow(262, false)).toBe(false);
        expect(isNarrow(OUTLINE_WIDTH.initial, false)).toBe(false);
    });

    it('leaves the middle of the row clear of the buttons, a finger\'s larger ones too', () => {
        expect(least(false) - TOOLBAR.fine).toBeGreaterThan(least(false) / 2);
        expect(least(true) - TOOLBAR.coarse).toBeGreaterThan(least(true) / 2);
        // Control: the middle is under them in the narrowest outline.
        expect(OUTLINE_WIDTH.minimum - TOOLBAR.fine).toBeLessThan(OUTLINE_WIDTH.minimum / 2);
    });

    it('is none before it is measured', () => {
        expect(isNarrow(0, false)).toBe(false);
        expect(isNarrow(0, true)).toBe(false);
    });
});

describe('the width this browser kept', () => {
    beforeEach(() => window.localStorage.clear());

    it('is taken once, and is gone after', () => {
        expect(takeStoredWidth()).toBe(0);
        window.localStorage.setItem(STORAGE_KEY, '334');
        expect(takeStoredWidth()).toBe(334);
        expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(takeStoredWidth()).toBe(0);
    });

    it('is none when the server would not take it', () => {
        ['199', '561', '300.5', 'wide', '-1'].forEach((value) => {
            window.localStorage.setItem(STORAGE_KEY, value);
            expect(takeStoredWidth()).toBe(0);
            expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
        });
    });
});
