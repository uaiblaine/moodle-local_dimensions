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
 * Tests of where a competency goes in a template's order, and of what lies over what was read.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isAt, laidOver, slotOf, spotAt} from '../../src/plans/order';
import type {Change, Laid, TemplateCompetency} from '../../src/plans/types';

const IDS = [1, 2, 3, 4, 5];
const one = (id: number): TemplateCompetency => ({id} as TemplateCompetency);
const laid = (serial: number, id: number, change: Change): Laid => ({serial, id, ...change});
const over = (ids: number[], ...changes: Laid[]): number[] => laidOver(ids.map(one), changes).map(({id}) => id);

it('tells every place of a list by its neighbours, and finds it by either', () => {
    let places = 0;
    for (const id of IDS) {
        for (let at = 0; at < IDS.length; at++) {
            const spot = spotAt(IDS, id, at);
            const rest = IDS.filter((other) => other !== id);
            const wanted = [...rest.slice(0, at), id, ...rest.slice(at)];
            expect(spot && over(IDS, laid(1, id, {does: 'place', ...spot}))).toEqual(wanted);
            expect(spot && isAt(wanted, id, spot)).toBe(true);
            // By the one after it alone, where there is one.
            expect(slotOf(rest, {after: 99, before: spot?.before ?? null})).toBe(at < rest.length ? at : null);
            places++;
        }
    }
    expect(places).toBe(25);
    expect([spotAt(IDS, 1, -1), spotAt(IDS, 1, 5)]).toEqual([null, null]);
});

it('prefers the one before it once the two are not neighbours any more', () => {
    expect(slotOf([1, 9, 2], {after: 1, before: 2})).toBe(1);
    expect(isAt([1, 9, 3, 2], 3, {after: 1, before: 2})).toBe(false);
});

it('lays the changes one over the other, and one that is taken away leaves the others', () => {
    const moved = laid(1, 1, {does: 'place', after: 2, before: 3});
    const out = laid(2, 3, {does: 'remove'});
    const back = laid(3, 9, {does: 'put', competency: one(9), after: 4, before: 5});
    expect(over(IDS, moved, out, back)).toEqual([2, 1, 4, 9, 5]);
    expect(over(IDS, out, back)).toEqual([1, 2, 4, 9, 5]);
});

it('leaves one whose neighbours both left where it is, and puts one that comes back last then', () => {
    expect(over(IDS, laid(1, 2, {does: 'place', after: 7, before: 8}))).toEqual(IDS);
    expect(over(IDS, laid(1, 9, {does: 'put', competency: one(9), after: 7, before: 8}))).toEqual([...IDS, 9]);
    // One that is there already, put back by somebody else, stays; and one that is not there moves nowhere.
    expect(over(IDS, laid(1, 2, {does: 'put', competency: one(2), after: 4, before: 5}))).toEqual(IDS);
    expect(over(IDS, laid(1, 9, {does: 'place', after: 4, before: 5}))).toEqual(IDS);
});
