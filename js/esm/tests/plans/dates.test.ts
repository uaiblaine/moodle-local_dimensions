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
 * Tests of what is said of a due date.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {dateNote, rowDate} from '../../src/plans/dates';
import type {TemplateDetail, TemplateRow} from '../../src/plans/types';
import {LABELS} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const row = (duedate: number, past: boolean, activeplans: number): string =>
    rowDate(LABELS, {duedate, past, activeplans, duedatetext: 'May'} as TemplateRow);
const note = (duedate: number, past: boolean, active: number): string =>
    dateNote(LABELS, {template: {duedate, past}, counts: {active}} as TemplateDetail);

it('says when a row is due, that it ended, or that it was due with plans active still', () => {
    expect([row(0, false, 3), row(9, false, 3), row(9, true, 0), row(9, true, 3)])
        .toEqual(['', 'until May', 'ended May', 'late May']);
});

it('says what the date does to the plans, by their number', () => {
    expect(note(0, false, 3)).toBe('due_none {$a}');
    expect([0, 1, 2].map((active) => note(9, false, active))).toEqual(['due_on_none {$a}', 'due_on_one 1', 'due_on 2']);
    expect([0, 1, 2].map((active) => note(9, true, active))).toEqual(['due_past {$a}', 'due_soon_one 1', 'due_soon 2']);
});
