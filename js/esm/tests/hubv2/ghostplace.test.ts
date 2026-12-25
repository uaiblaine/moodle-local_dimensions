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
 * Tests for where the copy that follows the pointer stands.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ghostPlace} from '../../src/hubv2/ghostplace';

const VIEW = {width: 1000, height: 600};
const SIZE = {width: 200, height: 60};

describe('the copy of the row', () => {
    it.each<[string, number, number, boolean, number, number]>([
        ['stands after the pointer and below it', 300, 300, false, 314, 310],
        ['turns before it at the right edge', 900, 300, false, 686, 310],
        ['turns above it at the bottom', 300, 580, false, 314, 510],
        ['turns both ways in the corner', 990, 595, false, 776, 525],
        ['stands on the left where the text runs from right to left', 300, 300, true, 86, 310],
        ['turns to the right there at the left edge', 100, 300, true, 114, 310],
    ])('%s', (name, x, y, rtl, left, top) => {
        expect(ghostPlace({x, y}, SIZE, VIEW, rtl)).toEqual({left, top});
    });

    it('fits exactly without turning', () => {
        expect(ghostPlace({x: 786, y: 530}, SIZE, VIEW, false)).toEqual({left: 800, top: 540});
        expect(ghostPlace({x: 787, y: 531}, SIZE, VIEW, false)).toEqual({left: 573, top: 461});
    });

    it('stays inside a window too small for either side', () => {
        expect(ghostPlace({x: 120, y: 30}, SIZE, {width: 250, height: 70}, false)).toEqual({left: 50, top: 10});
        expect(ghostPlace({x: 120, y: 30}, SIZE, {width: 150, height: 40}, true)).toEqual({left: 0, top: 0});
    });
});
