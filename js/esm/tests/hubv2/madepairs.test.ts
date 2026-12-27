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
 * Tests for the relations made in this visit: which are kept, in which order, and what takes one out.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {madeAfter, madeSince, partnersOf, undoOf} from '../../src/hubv2/madepairs';
import type {MadePair} from '../../src/hubv2/madepairs';
import type {RelationAsk, RelationEnd} from '../../src/hubv2/relations';
import type {PathItem} from '../../src/hubv2/types';

const relate = (a: number, b: number): RelationAsk => ({a, b, on: true, names: {[a]: `C${a}`, [b]: `C${b}`}});
const part = (a: number, b: number): RelationAsk => ({...relate(a, b), on: false});
const item = (id: number): PathItem => ({id, shortname: `C${id}`, idnumber: '', path: '', pathids: []});
/** How a write ended, with the first one's list as it was read after it: nothing of this visit is missing in it when not said. */
const end = (kind: 'made' | 'undone' | 'already' | 'notthere' | 'still' | 'unmade' | 'lost', undo: boolean = false,
    after: number[] = [1, 2, 3, 4]): RelationEnd => ({kind, undo, after: after.map(item)});
const pairs = (made: MadePair[]): string => made.map(({pair}) => pair.join('-')).join(' ');
// 3 and 1 first, then 2 and 4.
const TWO = madeAfter(madeAfter([], relate(3, 1), end('made', true)), relate(2, 4), end('made', true));

it('keeps what was made, the newest first, with the names it was made with', () => {
    expect(pairs(TWO)).toBe('2-4 1-3');
    expect(TWO[1].names).toEqual({'1': 'C1', '3': 'C3'});
});

it.each<[string, RelationAsk, RelationEnd, string]>([
    // Nothing says whose it is, so undoing it from here could take a colleague's.
    ['a pair that was there already is not', relate(5, 6), end('already'), '2-4 1-3'],
    ['nor one that a later reading found', relate(5, 6), end('made'), '2-4 1-3'],
    ['nor one that came to nothing', relate(5, 6), end('unmade'), '2-4 1-3'],
    ['what is undone goes, whichever way round it is asked for', part(1, 3), end('undone', true), '2-4'],
    ['what somebody else undid goes too', part(3, 1), end('notthere'), '2-4'],
    ['what is related still stays', part(1, 3), end('still'), '2-4 1-3'],
    ['an undoing nobody knows the end of changes nothing', part(1, 3), {kind: 'unknown'}, '2-4 1-3'],
    ['one given back is the newest', relate(1, 3), end('made', true), '1-3 2-4'],
    ['a competency that is gone takes its own', part(2, 4), {kind: 'gone', gone: [4]}, '1-3'],
])('%s', (name, ask, how, left) => {
    expect(pairs(madeAfter(TWO, ask, how))).toBe(left);
});

it('is the same list when nothing of it changed', () => {
    expect(madeAfter(TWO, part(7, 8), end('undone', true))).toBe(TWO);
    expect(madeSince(TWO, [[1, 3], [2, 4]])).toBe(TWO);
});

it('gives way to what was read since: of one, whose list has only its own, and of everybody', () => {
    // 1 and 3 were undone by somebody else; of 2 and 4 the list of 1 says nothing.
    expect(pairs(madeSince(TWO, [[1, 5]], 1))).toBe('2-4');
    expect(pairs(madeSince(TWO, [[1, 3]], 1))).toBe('2-4 1-3');
    expect(pairs(madeSince(TWO, [[2, 4], [1, 5]]))).toBe('2-4');
    // And to the list a write came with.
    expect(pairs(madeAfter(TWO, relate(1, 9), end('made', true, [9])))).toBe('1-9 2-4');
});

it('knows whom one is related to, by what was read and by what was made since', () => {
    // The structure's as it was read, before 1-3 and 2-4 were made; and the current one's own list.
    const read = {all: [[1, 5]] as [number, number][], current: 2, related: [6]};
    const of = (id: number | null, made: MadePair[]): number[] => [...partnersOf(id, read, made)].sort();
    expect([1, 2, 3, 9, null].map((id) => of(id, TWO))).toEqual([[3, 5], [4, 6], [1], [], []]);
    expect([1, 2, 3].map((id) => of(id, []))).toEqual([[5], [6], []]);
});

it('undoes one with the names it was made with, the current competency first, whose list is read with it', () => {
    expect(undoOf(TWO, [1, 3], 3)).toEqual({a: 3, b: 1, on: false, names: {'1': 'C1', '3': 'C3'}});
    expect(undoOf(TWO, [1, 3], 2)).toEqual({a: 1, b: 3, on: false, names: {'1': 'C1', '3': 'C3'}});
});
