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
 * Tests for what is told of one branch that stands alone, and of how it ended.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {aloneNote, leftWords} from '../../src/hubv2/branchwords';
import type {Left, NoteFacts} from '../../src/hubv2/branchwords';
import type {Labels} from '../../src/hubv2/strings';

const labels = {
    'hubv2_branch_again': 'again {$a}', 'hubv2_branch_gone': 'gone {$a}', 'hubv2_branch_led': 'led to {$a}',
    'hubv2_branch_left': 'whole', 'hubv2_branch_nothere': 'not here {$a}', 'hubv2_branch_failed': 'lost {$a}',
    'hubv2_branch_findings': '{$a->here} of {$a->total}', 'hubv2_network_back': 'back',
    'hubv2_network_led': '{$a->arrangement}: {$a->name}',
    'hubv2_network_ledboth': '{$a->arrangement}: {$a->name} twice', 'hubv2_network_ledroot': 'whole in {$a}',
    'hubv2_network_noparent': 'no parents, {$a}', 'hubv2_arrange_columns': 'Columns', 'hubv2_arrange_board': 'Board',
} as unknown as Labels;
const LEFT: Left = {how: 'left', id: 1, name: 'A', view: {arrangement: 'board', only: 1}, whom: ''};

it('tells how it ended, whom for, and the way back to it unless it is gone', () => {
    expect(leftWords(labels, LEFT)).toEqual({text: 'whole', back: 'again A', of: 'A'});
    expect(leftWords(labels, {...LEFT, how: 'led', whom: 'B'})).toEqual({text: 'led to B', back: 'again A', of: 'A'});
    // The structure itself is in no branch: nobody is told so.
    expect(leftWords(labels, {...LEFT, how: 'led'})).toEqual({text: 'whole', back: 'again A', of: 'A'});
    expect(leftWords(labels, {...LEFT, how: 'gone'})).toEqual({text: 'gone A', back: null});
});

it('tells in one sentence all that gave way with the network, and leads back to it', () => {
    const of = (how: Left['how'], whom: string, to: Left['to'] = 'board') =>
        leftWords(labels, {...LEFT, view: {arrangement: 'network', only: null}, how, whom, to});
    expect([of('network', 'B').text, of('both', 'B').text, of('parent', '').text])
        .toEqual(['Board: B', 'Board: B twice', 'no parents, Board']);
    // The structure itself has a relation no more than a card: nobody is told that it has none.
    expect([of('network', '', 'columns').text, of('both', '').text]).toEqual(['whole in Columns', 'whole in Board']);
    expect([of('network', 'B'), of('both', 'B'), of('parent', '')].map(({back, of: name}) => [back, name]))
        .toEqual([['back', undefined], ['back', undefined], ['back', undefined]]);
});

it('has one line under its name: what could not be read, else who is not there, else the findings', () => {
    const note = (extra: Partial<NoteFacts>): string => aloneNote(labels, {outside: '', lost: '', findings: null, ...extra});
    const findings = {here: 3, total: 29};
    expect([note({}), note({findings}), note({findings, outside: 'B'}), note({findings, outside: 'B', lost: 'A'})])
        .toEqual(['', '3 of 29', 'not here B', 'lost A']);
});
