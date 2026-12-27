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
 * Tests for the outline's width beside the map, how much of a row's toolbar has room, and the width an
 * earlier version kept in the browser. The divider's keys and its drag are panewidth.test.ts's.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    MAP_RESERVE, NAME_LEAST, OUTLINE_WIDTH, ROW_FRAME, STORAGE_KEY, UNMEASURED, WHOLE_TOOLBAR, indentOf, nameRoom, outlineBounds,
    rowTools, takeStoredWidth, toolsWidth,
} from '../../src/hubv2/outlinewidth';
import type {RowRoom, RowTools} from '../../src/hubv2/outlinewidth';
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

/**
 * The room of the rows in an outline without a scroll bar.
 *
 * @param {number} width The outline's width.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @returns {object} The room.
 */
const room = (width: number, coarse = false): RowRoom => ({width, narrow: width < WHOLE_TOOLBAR, coarse});

const LEVELS = [2, 3, 4, 5, 6, 7];

describe('a row\'s toolbar', () => {
    it('is decided for each row, by what it leaves of the name', () => {
        // The outline's width, then for each level how much of the toolbar the row carries and what that leaves of its name.
        const table: [number, RowTools[], number[]][] = [
            [200, ['more', 'more', 'more', 'more', 'more', 'more'], [84, 74, 64, 54, 44, 34]],
            [240, ['three', 'more', 'more', 'more', 'more', 'more'], [64, 108, 92, 76, 60, 44]],
            [264, ['three', 'three', 'more', 'more', 'more', 'more'], [88, 72, 116, 100, 84, 68]],
            [360, ['three', 'three', 'three', 'three', 'three', 'three'], [184, 168, 152, 136, 120, 104]],
        ];
        table.forEach(([width, tools, names]) => {
            expect(LEVELS.map((level) => rowTools(room(width), level))).toEqual(tools);
            expect(LEVELS.map((level, index) => nameRoom(room(width), level, tools[index]))).toEqual(names);
        });
    });

    it('never leaves the name under 64 px where it holds more than "More", nor covers the row\'s middle', () => {
        const widths = [...Array(1001).keys()].slice(OUTLINE_WIDTH.minimum);
        [false, true].forEach((coarse) => {
            const carried = widths.flatMap((width) => [1, ...LEVELS].map((level) => ({width, level})))
                .map((place) => ({...place, tools: rowTools(room(place.width, coarse), place.level)}))
                .filter(({tools}) => tools !== 'more');
            expect(carried.length).toBeGreaterThan(0);
            const names = carried.map(({width, level, tools}) => nameRoom(room(width, coarse), level, tools));
            expect(Math.min(...names)).toBeGreaterThanOrEqual(NAME_LEAST);
            const clear = carried.map(({width, tools}) => width - 16 - toolsWidth(tools, coarse) - width / 2);
            expect(Math.min(...clear)).toBeGreaterThanOrEqual(0);
        });
        // Control: three buttons cover the middle of the narrowest outline.
        expect(OUTLINE_WIDTH.minimum - 16 - toolsWidth('three', false)).toBeLessThan(OUTLINE_WIDTH.minimum / 2);
    });

    it('begins on the first competencies at the width the panel leaves the outline, a number that is its own', () => {
        expect([rowTools(room(WHOLE_TOOLBAR - 1), 2), rowTools(room(WHOLE_TOOLBAR), 2)]).toEqual(['more', 'three']);
        expect(WHOLE_TOOLBAR).toBe(240);
        expect(OUTLINE_WIDTH.initial).toBe(360);
    });

    it('asks for more room under a finger, whose buttons are larger', () => {
        expect([rowTools(room(264, true), 2), rowTools(room(264), 2)]).toEqual(['more', 'three']);
        expect(rowTools(room(OUTLINE_WIDTH.initial, true), 2)).toBe('three');
    });

    it('has two buttons at most on a narrow workspace, measured as they are drawn: a phone\'s rows keep the pencil', () => {
        const phone = (width: number, extra: Partial<RowRoom> = {}): RowRoom =>
            ({...room(width, true), stacked: true, boxless: true, ...extra});
        [280, 318, 350].forEach((width) => expect([1, 2, 3, 4, 5].map((level) => rowTools(phone(width), level)))
            .toEqual(['two', 'two', 'two', 'two', 'two']));
        expect(rowTools(phone(700, {coarse: false, boxless: false}), 2)).toBe('two');
        // The boxes that nothing hovers for take no room, and those of a mouse do.
        expect(rowTools(phone(280, {boxless: false}), 5)).toBe('more');
        expect(nameRoom(phone(280), 5, 'two')).toBe(280 - ROW_FRAME + 18 - 48 - 96);
        // Control: three would leave the first level no middle to press.
        expect(rowTools(room(280, true), 2)).toBe('more');
    });

    it('is whole where the outline has the workspace, and before it is measured', () => {
        expect([rowTools(room(440), 2), rowTools(room(600), 7)]).toEqual(['three', 'all']);
        expect(rowTools(UNMEASURED, 7)).toBe('all');
    });

    it('counts a scroll bar out of the room, and not in what makes the outline a narrow one', () => {
        const barred: RowRoom = {width: 225, narrow: false, coarse: false};
        expect(rowTools(barred, 2)).toBe('more');
        expect(nameRoom(barred, 3, 'more')).toBe(225 - ROW_FRAME - 16 - 34);
    });
});

describe('a level\'s indent', () => {
    it('starts past the first competencies, and is less in a narrow outline', () => {
        expect([1, 2, 3, 7].map((level) => indentOf(level, false))).toEqual([0, 0, 1, 5]);
        expect([1, 2, 3, 7].map((level) => indentOf(level, true))).toEqual([0, 0, 0.625, 3.125]);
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
