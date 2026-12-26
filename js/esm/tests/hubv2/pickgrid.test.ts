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
 * Tests for the keys of a popover's list.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {enterGrid, gridStep} from '../../src/hubv2/pickgrid';
import type {Cell} from '../../src/hubv2/pickgrid';

// Three rows: a name with three buttons, a name alone, a name with three.
const WIDTHS = [4, 1, 4];

/**
 * Where a key goes from a cell.
 *
 * @param {string} key The key.
 * @param {number} row The row.
 * @param {number} column The column.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {Array|string|null} The cell as [row, column], 'search', or null.
 */
const from = (key: string, row: number, column: number, rtl: boolean = false): number[] | string | null => {
    const step = gridStep(WIDTHS, {row, column}, {key}, rtl);
    return step && (step.to === 'search' ? 'search' : [(step.cell as Cell).row, step.cell.column]);
};

describe('the list\'s keys', () => {
    it('keep the column from row to row, and take the name where a row has no such button', () => {
        expect(gridStep([4, 4], {row: 0, column: 2}, {key: 'ArrowDown'}, false)).toEqual({to: 'cell', cell: {row: 1, column: 2}});
        expect(from('ArrowDown', 0, 2)).toEqual([1, 0]);
        expect(from('ArrowUp', 2, 3)).toEqual([1, 0]);
    });

    it('stay on the last row, and leave the first one for the search', () => {
        expect(from('ArrowDown', 2, 1)).toEqual([2, 1]);
        expect(from('ArrowUp', 0, 1)).toBe('search');
        expect(from('Home', 2, 1)).toEqual([0, 1]);
        expect(from('End', 0, 1)).toEqual([2, 1]);
    });

    it('walk a row sideways without wrapping, the other way round right to left', () => {
        expect(from('ArrowRight', 0, 0)).toEqual([0, 1]);
        expect(from('ArrowRight', 0, 3)).toEqual([0, 3]);
        expect(from('ArrowLeft', 0, 0)).toEqual([0, 0]);
        expect(from('ArrowLeft', 0, 0, true)).toEqual([0, 1]);
        expect(from('ArrowRight', 0, 1, true)).toEqual([0, 0]);
    });

    it('are no others, nor any with a modifier', () => {
        ['Enter', ' ', 'Tab', 'Escape', 'a'].forEach((key) => expect(from(key, 0, 0)).toBeNull());
        expect(gridStep(WIDTHS, {row: 0, column: 0}, {key: 'ArrowDown', altKey: true}, false)).toBeNull();
        expect(gridStep(WIDTHS, {row: 0, column: 0}, {key: 'Home', shiftKey: true}, false)).toBeNull();
    });

    it('enter from the search with Down, where there is a row', () => {
        expect(enterGrid(3, {key: 'ArrowDown'})).toEqual({row: 0, column: 0});
        expect(enterGrid(0, {key: 'ArrowDown'})).toBeNull();
        expect(enterGrid(3, {key: 'ArrowRight'})).toBeNull();
    });
});
