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
 * Tests for where a key goes in a toolbar with one Tab stop.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {toolbarKey} from '../../src/hubv2/toolbarkeys';

describe('a key in a toolbar', () => {
    it('goes to the next button as the page is written, and round the ends', () => {
        expect([0, 1, 4].map((at) => toolbarKey(5, at, {key: 'ArrowRight'}, false))).toEqual([1, 2, 0]);
        expect([0, 1, 4].map((at) => toolbarKey(5, at, {key: 'ArrowLeft'}, false))).toEqual([4, 0, 3]);
        expect([0, 1, 4].map((at) => toolbarKey(5, at, {key: 'ArrowLeft'}, true))).toEqual([1, 2, 0]);
        expect([0, 1, 4].map((at) => toolbarKey(5, at, {key: 'ArrowRight'}, true))).toEqual([4, 0, 3]);
    });

    it('goes to the ends with Home and End, in both directions of writing', () => {
        [false, true].forEach((rtl) => {
            expect(toolbarKey(5, 2, {key: 'Home'}, rtl)).toBe(0);
            expect(toolbarKey(5, 2, {key: 'End'}, rtl)).toBe(4);
        });
    });

    it('is not the toolbar\'s when it presses, leaves, or is held with another', () => {
        ['Enter', ' ', 'Tab', 'ArrowUp', 'ArrowDown', 'Escape', 'k'].forEach((key) =>
            expect(toolbarKey(5, 2, {key}, false)).toBeNull());
        ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'].forEach((held) =>
            expect(toolbarKey(5, 2, {key: 'ArrowRight', [held]: true}, false)).toBeNull());
        expect(toolbarKey(0, 0, {key: 'Home'}, false)).toBeNull();
    });
});
