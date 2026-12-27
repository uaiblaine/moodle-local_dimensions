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
 * Tests for a scale's marks: how they are written and read, and what they mean for a rule that completes a competency.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {configOf, givenBy, isSameMarks, marksOf, missingMarks, valuesOf, weakDefault} from '../../src/hubv2/scalefacts';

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

    it('gives a value that is proficient, one that is not, or nobody knows what', () => {
        expect([2, 1, 0].map((marked) => givenBy(scale(marked))))
            .toEqual([{kind: 'proficient'}, {kind: 'weak', value: 'V1'}, {kind: 'unknown'}]);
        expect(givenBy([])).toEqual({kind: 'unknown'});
    });
});

describe('the marks', () => {
    const VALUES = [{id: 1}, {id: 2}, {id: 3}];

    it('are written with the scale\'s id as text, which core\'s dialogue compares by type, and read back', () => {
        const json = configOf(5, VALUES, {chosen: 1, proficient: [2, 3]});
        expect(JSON.parse(json)).toEqual([
            {scaleid: '5'}, {id: 1, scaledefault: 1, proficient: 0}, {id: 2, scaledefault: 0, proficient: 1},
            {id: 3, scaledefault: 0, proficient: 1},
        ]);
        expect(marksOf(json, 5)).toEqual({chosen: 1, proficient: [2, 3]});
    });

    it('are read of a number too, and of core\'s shorter form, which leaves out what has none', () => {
        expect(marksOf('[{"scaleid":5},{"id":2,"scaledefault":1,"proficient":1}]', 5)).toEqual({chosen: 2, proficient: [2]});
    });

    it('are none for another scale, and for what cannot be read', () => {
        const other = configOf(6, VALUES, {chosen: 1, proficient: [1]});
        ['', 'null', '{}', '[]', '[null]', 'no json', other].forEach((json) =>
            expect([json, marksOf(json, 5)]).toEqual([json, {chosen: 0, proficient: []}]));
    });

    it('miss a column until each has one', () => {
        expect([[0, []], [1, []], [0, [1]], [1, [2]]].map(([chosen, proficient]) =>
            missingMarks({chosen: chosen as number, proficient: proficient as number[]})))
            .toEqual([['default', 'proficient'], ['proficient'], ['default'], []]);
    });

    it('are the same whatever order they were put in', () => {
        expect(isSameMarks({chosen: 1, proficient: [3, 2]}, {chosen: 1, proficient: [2, 3]})).toBe(true);
        expect(isSameMarks({chosen: 1, proficient: [2]}, {chosen: 2, proficient: [2]})).toBe(false);
        expect(isSameMarks({chosen: 1, proficient: [2]}, {chosen: 1, proficient: [2, 3]})).toBe(false);
    });
});
