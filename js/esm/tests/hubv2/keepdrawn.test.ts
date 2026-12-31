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
 * Which cards of a large map stay in the page wherever it stands.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CardStep} from '../../src/hubv2/cardstep';
import {FRAMEWORK_ID} from '../../src/hubv2/graph';
import {keepDrawn} from '../../src/hubv2/keepdrawn';
import {ROOT} from '../../src/hubv2/tree';

const under = (...keys: string[]): ReadonlyMap<string, CardStep> => new Map(keys.map((key) => [key, 'whole']));
const REST = {stop: 'c1', last: null, fingers: under(), current: 1, menu: null, first: null};

describe('the cards that stay', () => {
    it.each([
        ['the Tab stop, a "load more" one too', {stop: 'm7'}, ['m7', 'c1']],
        ['the one that had the focus last, to which a layer gives it back', {last: 'c8'}, ['c1', 'c8']],
        ['those a finger is on', {fingers: under('c6', 'm7')}, ['c1', 'c6', 'm7']],
        ['the current one', {current: 5}, ['c1', 'c5']],
        ['the structure\'s while nothing is selected', {current: null}, ['c1', FRAMEWORK_ID]],
        ['the one whose menu is open', {menu: 6}, ['c1', 'c6']],
        ['the structure\'s when it is its menu', {menu: ROOT}, ['c1', FRAMEWORK_ID]],
        ['the first of two that are linked', {first: 9}, ['c1', 'c9']],
        ['one card that is all of them, once', {menu: 1, first: 1}, ['c1']],
    ])('are %s', (name, given, keys) => {
        expect([...keepDrawn({...REST, ...given})]).toEqual(keys);
    });
});
