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
 * How the keyboard walks a list of a popover: the context's, one button a row, and the structures', whose rows have their own
 * buttons after the name.
 *
 * The list is a grid with one Tab stop: a screen reader keeps the arrows for itself in a list of buttons, and hands them on in
 * a grid. Down and Up change the row and stay in the column, on the name where the row has no such button; the arrows sideways
 * walk a row's own buttons, the other way round in a page written right to left. Nothing wraps: the list may be a page of many.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/pickgrid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** A cell: its row, and its place in the row, the name's being 0. */
export type Cell = {row: number, column: number};

/** Where a key goes: to a cell, back to the search, or nowhere the list knows of. */
export type GridStep = {to: 'cell', cell: Cell} | {to: 'search'} | null;

/** A key as the list reads it. */
export type GridKey = {key: string, altKey?: boolean, ctrlKey?: boolean, metaKey?: boolean, shiftKey?: boolean};

/**
 * Where a key pressed in the search goes: Down enters the list at its first row.
 *
 * @param {number} rows How many rows there are.
 * @param {object} key The key.
 * @returns {object|null} The cell, or null for a key that is the text's.
 */
export const enterGrid = (rows: number, key: GridKey): Cell | null =>
    (key.key === 'ArrowDown' && !key.altKey && rows > 0 ? {row: 0, column: 0} : null);

/**
 * Where a key pressed in the list goes.
 *
 * @param {Array} widths How many buttons each row has, its name's among them.
 * @param {object} at The cell with the focus.
 * @param {object} key The key.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {object|null} Where; null for a key that is not the walk's.
 */
export const gridStep = (widths: number[], at: Cell, key: GridKey, rtl: boolean): GridStep => {
    if (key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) {
        return null;
    }
    /**
     * A row in the same column, or its name when it is shorter.
     *
     * @param {number} row The row.
     * @returns {object} The step.
     */
    const inRow = (row: number): GridStep => ({to: 'cell', cell: {row, column: at.column < widths[row] ? at.column : 0}});
    const last = widths.length - 1;
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    switch (key.key) {
        case 'ArrowDown':
            return inRow(Math.min(at.row + 1, last));
        case 'ArrowUp':
            return at.row === 0 ? {to: 'search'} : inRow(at.row - 1);
        case 'Home':
            return inRow(0);
        case 'End':
            return inRow(last);
        case 'ArrowLeft':
        case 'ArrowRight': {
            const column = at.column + (key.key === forward ? 1 : -1);
            return {to: 'cell', cell: {row: at.row, column: Math.max(0, Math.min(column, widths[at.row] - 1))}};
        }
        default:
            return null;
    }
};
