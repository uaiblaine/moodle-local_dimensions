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
 * Tests of the competencies of a template under their structures.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {byStructure, inDrawnOrder} from '../../src/plans/structures';
import type {TemplateCompetency} from '../../src/plans/types';

const one = (id: number, frameworkid: number, parentid: number): TemplateCompetency => ({
    id, frameworkid, frameworkname: `F${frameworkid}`, parentid, path: parentid === 0 ? '' : `P${parentid}`,
} as TemplateCompetency);

/** The plan's order, which goes from one structure to the other and back. */
const PLAN = [one(1, 7, 70), one(2, 8, 0), one(3, 7, 71), one(4, 7, 70), one(5, 8, 80), one(6, 7, 0)];

it('puts each structure, and each parent in it, where the plan first comes to one of theirs', () => {
    const told = byStructure(PLAN).map(({name, count, parts}) =>
        [name, count, parts.map(({path, rows}) => [path, rows.map(({id}) => id)])]);
    expect(told).toEqual([
        // One of the first level stands right under the structure's name, though it comes last in the plan: under "P71" it would be
        // read as of that.
        ['F7', 4, [['', [6]], ['P70', [1, 4]], ['P71', [3]]]],
        ['F8', 2, [['', [2]], ['P80', [5]]]],
    ]);
});

it('names nobody over one whose path is not told', () => {
    const [{parts}] = byStructure([one(1, 7, 70), {...one(2, 7, 71), path: ''}]);
    expect(parts.map(({path, rows}) => [path, rows.length])).toEqual([['', 1], ['P70', 1]]);
});

it('is walked in the order it is drawn in, and the plan in its own', () => {
    expect(inDrawnOrder(PLAN, 'structure').map(({id}) => id)).toEqual([6, 1, 4, 3, 2, 5]);
    expect(inDrawnOrder(PLAN, 'plan')).toBe(PLAN);
    expect(byStructure([])).toEqual([]);
});
