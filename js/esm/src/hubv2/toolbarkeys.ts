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
 * Where a key goes in a toolbar with one Tab stop (the APG toolbar): Left and Right to the next button, as the page is written
 * and round the ends, Home and End to the first and the last. Every other key is the button's or the page's.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolbarkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {KeyPress} from './keynav';

/**
 * The button a key goes to.
 *
 * @param {number} count How many buttons there are.
 * @param {number} active The button that has the focus.
 * @param {object} key The key and its modifiers.
 * @param {boolean} rtl Whether the page is written right to left.
 * @returns {number|null} The button's place, or null for a key that is not the toolbar's.
 */
export const toolbarKey = (count: number, active: number, key: KeyPress, rtl: boolean): number | null => {
    if (count === 0 || key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) {
        return null;
    }
    const next = rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = rtl ? 'ArrowRight' : 'ArrowLeft';
    const places: Record<string, number> = {
        [next]: (active + 1) % count, [previous]: (active - 1 + count) % count, Home: 0, End: count - 1,
    };
    return places[key.key] ?? null;
};
