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
 * What is said of an arrangement once it is chosen (usearrangesaid.ts): each part once, and nothing of the one a page opens with.
 *
 * @module     local_dimensions/tests/hubv2/usearrangesaid.test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {waitNote} from '../../src/hubv2/boardnote';
import type {MapNote} from '../../src/hubv2/boardnote';
import type {Labels} from '../../src/hubv2/strings';
import {useArrangeSaid} from '../../src/hubv2/usearrangesaid';
import type {ArrangeFacts} from '../../src/hubv2/usearrangesaid';

const labels = {'hubv2_arrange_columns': 'Columns', 'hubv2_arrange_board': 'Board', 'hubv2_competencies': '{$a} competencies',
    'hubv2_competencies_one': '1 competency'} as unknown as Labels;
const HELD: MapNote = {text: '103 of 2001.', brief: '103', waits: false};
const COLUMNS: ArrangeFacts = {chosen: 'columns', count: 2001, reading: false, note: null};
const said: string[] = [];

/**
 * A workspace, and all that its own region had, each change once.
 *
 * @param {object} first What it opens with.
 * @returns {object} What draws it again, and what was heard after the first words.
 */
const mount = (first: ArrangeFacts) => {
    const after: string[] = [];
    const {rerender} = renderHook((facts: ArrangeFacts) => {
        const words = useArrangeSaid(labels, facts, (now) => said.push(now));
        if (words !== '' && words !== after[after.length - 1]) {
            after.push(words);
        }
    }, {initialProps: first});
    return {rerender, after};
};

beforeEach(() => {
    said.length = 0;
});

it('says its name and how many there are at once, and what the board does not show once it is read, each once', () => {
    const {rerender, after} = mount(COLUMNS);
    const board: ArrangeFacts = {...COLUMNS, chosen: 'board', reading: true};
    rerender(board);
    expect([said, after]).toEqual([['Board. 2001 competencies.'], []]);
    // A wait that lasts is said in its place, and is none of it.
    rerender({...board, note: waitNote('Reading…')});
    expect(after).toEqual(['Reading…']);
    rerender({...board, reading: false, note: HELD});
    expect(after).toEqual(['Reading…', '103 of 2001.']);
    // A branch that is read later, or a competency that is added, is another matter.
    rerender({...board, reading: false, count: 2002, note: {...HELD, text: '123 of 2002.'}});
    expect([said.length, after.length]).toEqual([1, 2]);
});

it('says both together of a board that was read before, and nothing after the first where all is there', () => {
    const {rerender, after} = mount(COLUMNS);
    rerender({...COLUMNS, chosen: 'board', note: HELD});
    expect([said, after]).toEqual([['Board. 2001 competencies.'], ['103 of 2001.']]);
    rerender(COLUMNS);
    expect(said).toEqual(['Board. 2001 competencies.', 'Columns. 2001 competencies.']);
    rerender({...COLUMNS, chosen: 'board', count: 1});
    expect([said[2], after.length]).toEqual(['Board. 1 competency.', 1]);
});

it('says how many one branch has once that is known, before what the board does not show, and never of another number', () => {
    const {rerender, after} = mount({...COLUMNS, count: null});
    const board: ArrangeFacts = {...COLUMNS, count: null, chosen: 'board', reading: true};
    rerender(board);
    expect([said, after]).toEqual([['Board.'], []]);
    rerender({...board, reading: false, count: 10, note: HELD});
    expect(after).toEqual(['10 competencies. 103 of 2001.']);
    // One that is not read whole stays without.
    rerender({...COLUMNS, count: null});
    expect([said[1], after.length]).toEqual(['Columns.', 1]);
});

it('says nothing of the arrangement the page opened with, before its reading or after', () => {
    const {rerender, after} = mount({...COLUMNS, chosen: 'board', reading: true});
    rerender({...COLUMNS, chosen: 'board', note: HELD});
    expect([said, after]).toEqual([[], []]);
});

it('says nothing more of a board that somebody left before it was read', () => {
    const {rerender, after} = mount(COLUMNS);
    rerender({...COLUMNS, chosen: 'board', reading: true});
    rerender(COLUMNS);
    rerender({...COLUMNS, note: null});
    expect([said.length, after]).toEqual([2, []]);
});

it('says no number of a network, which the structure\'s is not, and nothing beside what is told of why the map is another', () => {
    const words = {...labels, 'hubv2_arrange_network': 'Network'} as Labels;
    const {rerender} = renderHook((facts: ArrangeFacts) => useArrangeSaid(words, facts, (now) => said.push(now)),
        {initialProps: COLUMNS});
    rerender({...COLUMNS, chosen: 'network'});
    expect(said).toEqual(['Network.']);
    rerender({...COLUMNS, told: true});
    expect(said).toEqual(['Network.']);
});
