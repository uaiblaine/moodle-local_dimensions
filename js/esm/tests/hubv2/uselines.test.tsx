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
 * Tests for the relations the map draws of a network: all of them and no other, whoever is current and whatever the lens.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {useLines} from '../../src/hubv2/uselines';
import type {LinesFacts} from '../../src/hubv2/uselines';
import {drawnSet} from '../../src/hubv2/lenses';
import type {PathItem} from '../../src/hubv2/types';
import {treeOf} from './trees';

const tree = treeOf({'0': [1, 2, 3, 4]});
const boxes = Object.fromEntries([1, 2, 3, 4].map((id) => [`c${id}`, {x: (id % 2) * 300, y: id * 100, width: 232, height: 88}]));
const FACTS: LinesFacts = {drawnmap: true, tree, drawn: drawnSet(tree), index: null, lens: false, current: 1,
    related: [{id: 4, pathids: []} as unknown as PathItem], boxes, rtl: false, out: new Set()};
const of = (extra: Partial<LinesFacts>): string[] =>
    renderHook(() => useLines({...FACTS, ...extra})).result.current.lines.map(({key}) => key);

it('draws the network\'s own relations, each between its two cards', () => {
    expect(of({})).toEqual(['1-4']);
    expect(of({network: [[1, 2], [2, 3]]})).toEqual(['1-2', '2-3']);
    // One that has no card yet has no line, not even the current one's.
    expect(of({network: []})).toEqual([]);
    expect(of({network: [[1, 2]], hidden: true})).toEqual([]);
});
