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
 * Tests for what is written of the network of relations: who is not on it and why, and what stands in its place.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {networkNote, stageNote, stageWords} from '../../src/hubv2/networkwords';
import type {NetworkFacts} from '../../src/hubv2/networkwords';
import type {Labels} from '../../src/hubv2/strings';

const labels = {
    'hubv2_network_some': '{$a->shown} of {$a->total}, round {$a->name}.', 'hubv2_board_some_short': '{$a->shown}/{$a->total}',
    'hubv2_network_nothere': '{$a} has none.', 'hubv2_branch_nothere': '{$a} is outside.', 'hubv2_network_notnear': '{$a} is far.',
    'hubv2_network_nothere_short': 'Not here', 'hubv2_network_somelost': 'Some lost.', 'hubv2_insights_retry': 'Again',
    'hubv2_network_reading': 'Reading', 'hubv2_network_failed': 'Failed', 'hubv2_network_none': 'None',
    'hubv2_network_nonehere': 'None here',
} as unknown as Labels;
const ALL: NetworkFacts = {shown: 8, total: 8, centre: null, missing: null, retry: null};

it('writes nothing where everybody related is there, and the current one with them', () => {
    expect(networkNote(labels, ALL)).toBeNull();
});

it('writes how many are there of how many, and why the current one is not', () => {
    const some = {...ALL, shown: 120, total: 1840, centre: 'A'};
    expect(networkNote(labels, some)).toEqual({text: '120 of 1840, round A.', brief: '120/1840', waits: false});
    const why = (given: NonNullable<NetworkFacts['missing']>['why']) =>
        networkNote(labels, {...some, missing: {name: 'B', why: given}});
    expect([why('unrelated')?.text, why('outside')?.text, why('far')?.text])
        .toEqual(['120 of 1840, round A. B has none.', '120 of 1840, round A. B is outside.', '120 of 1840, round A. B is far.']);
    expect(why('far')?.brief).toBe('Not here');
});

it('says that some were lost with what asks again, which never folds away', () => {
    const retry = jest.fn();
    const note = networkNote(labels, {...ALL, retry});
    expect(note).toEqual({text: 'Some lost.', brief: '', waits: false, again: {words: 'Again', run: retry}});
});

it('says "none" of an answer alone, and of a branch that it is that one\'s', () => {
    const of = (alone: boolean) => (['off', 'drawn', 'reading', 'lost', 'none'] as const)
        .map((stage) => stageWords(labels, stage, alone));
    expect(of(false)).toEqual(['', '', 'Reading', 'Failed', 'None']);
    expect(of(true)).toEqual(['', '', 'Reading', 'Failed', 'None here']);
    expect([stageNote('', 'reading'), stageNote('Reading', 'reading')?.waits, stageNote('None', 'none')?.waits])
        .toEqual([null, true, false]);
});
