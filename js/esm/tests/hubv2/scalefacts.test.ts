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
 * Tests for what a scale's marks mean for a rule that completes a competency.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {valuesOf, weakDefault} from '../../src/hubv2/scalefacts';

/**
 * A scale of two values, the second one proficient.
 *
 * @param {number} marked The default one, 0 for none.
 * @returns {Array} The values.
 */
const scale = (marked: number) => [1, 2].map((id) => ({id, name: `V${id}`, isdefault: id === marked, proficient: id === 2}));

describe('a scale', () => {
    it('is the structure\'s while the competency has none, and not known when the server did not say', () => {
        expect(valuesOf({scalevalues: scale(1)}, scale(2))).toEqual(scale(1));
        expect(valuesOf({scalevalues: []}, scale(2))).toEqual(scale(2));
        expect(valuesOf({}, scale(2))).toEqual([]);
    });

    it('names its default value only when that completes nothing', () => {
        expect([1, 2, 0].map((marked) => weakDefault(scale(marked)))).toEqual(['V1', null, null]);
        expect(weakDefault([])).toBeNull();
    });
});
