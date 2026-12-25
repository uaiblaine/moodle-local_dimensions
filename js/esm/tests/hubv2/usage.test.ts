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
 * Tests for what the panel holds of where the selected competency is used.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    isScoped, openBox, rowsOf, startUsage, toldTotal, usageBoxes, usageReducer, withheldLines,
} from '../../src/hubv2/usage';
import type {UsageState} from '../../src/hubv2/usage';
import type {Usage, UsageAccess, UsageSummary} from '../../src/hubv2/types';

const ORIGIN = 'https://site.test';
const SOME: UsageAccess = {courses: 'some', activities: 'some', templates: 'some'};
const NONE: UsageAccess = {courses: 'none', activities: 'none', templates: 'none'};

/**
 * An answer of the usage service about the courses.
 *
 * @param {Array} ids The rows' ids.
 * @param {object} summary What it says of them.
 * @returns {object} The answer.
 */
const courses = (ids: number[], summary: Partial<UsageSummary> = {}): Usage => ({
    courses: ids.map((id) => ({id, name: `Course ${id}`, shortname: `C${id}`, url: `${ORIGIN}/course/view.php?id=${id}`})),
    activities: [],
    templates: [],
    summary: {courses: {access: 'some', total: ids.length, matching: ids.length, ...summary}},
});

/**
 * An answer about the activities.
 *
 * @param {Array} ids The rows' ids.
 * @param {object} summary What it says of them.
 * @returns {object} The answer.
 */
const activities = (ids: number[], summary: Partial<UsageSummary> = {}): Usage => ({
    courses: [],
    activities: ids.map((cmid) => ({
        cmid, name: `Page ${String(cmid).padStart(2, '0')}`, coursename: 'Régua', courseshortname: 'RG', url: '',
    })),
    templates: [],
    summary: {activities: {
        access: 'some', total: ids.length, matching: ids.length, coursesread: 1, coursestotal: 1, ...summary,
    }},
});

/**
 * The state after a selection.
 *
 * @param {object} access The viewer's words.
 * @returns {object} The state.
 */
const selected = (access: UsageAccess = SOME): UsageState =>
    usageReducer(startUsage(access), {type: 'select', ask: 1, competencyid: 7});

describe('an answer', () => {
    it('is taken by the selection it was asked for alone', () => {
        const later = usageReducer(selected(), {type: 'select', ask: 2, competencyid: 8});
        expect(usageReducer(later, {type: 'answer', ask: 1, kind: 'courses', answer: courses([1]), origin: ORIGIN})).toBe(later);
        const taken = usageReducer(later, {type: 'answer', ask: 2, kind: 'courses', answer: courses([1]), origin: ORIGIN});
        expect(toldTotal(taken, 'courses')).toBe(1);
    });

    it('leaves what is shown until the next one, for the same competency only', () => {
        const read = usageReducer(selected(), {type: 'answer', ask: 1, kind: 'courses', answer: courses([1, 2]), origin: ORIGIN});
        const again = usageReducer(read, {type: 'select', ask: 2, competencyid: 7});
        expect(usageBoxes(again, 9)[0]).toMatchObject({form: 'list', total: 2});
        expect(toldTotal(again, 'courses')).toBeNull();
        const other = usageReducer(read, {type: 'select', ask: 2, competencyid: 8});
        expect(usageBoxes(other, 9)[0]).toMatchObject({form: 'window', total: 9, rows: null});
    });

    it('that failed is read again by itself', () => {
        let state = usageReducer(selected(), {type: 'answer', ask: 1, kind: 'courses', answer: courses([1]), origin: ORIGIN});
        state = usageReducer(state, {type: 'answer', ask: 1, kind: 'templates', answer: null, origin: ORIGIN});
        expect(state.cells.templates?.status).toBe('failed');
        expect(usageBoxes(state, 1).map((box) => box.kind)).toEqual(['courses', 'activities']);
        state = usageReducer(state, {type: 'retry', ask: 1});
        expect([state.cells.courses?.status, state.cells.templates?.status]).toEqual(['ready', 'loading']);
    });

    it('whose word is another replaces the page\'s', () => {
        const state = usageReducer(selected(), {
            type: 'answer', ask: 1, kind: 'courses', answer: courses([], {access: 'none'}), origin: ORIGIN,
        });
        expect(state.access.courses).toBe('none');
        expect(usageBoxes(state, 4).map((box) => box.kind)).toEqual(['activities', 'templates']);
    });

    it('names no page of another site', () => {
        const answer = courses([1, 2]);
        answer.courses[1].url = 'https://elsewhere.test/course';
        expect(rowsOf('courses', answer, ORIGIN).map((row) => row.url)).toEqual([`${ORIGIN}/course/view.php?id=1`, '']);
        answer.courses[1].url = ['javascript', 'alert(1)'].join(':');
        expect(rowsOf('courses', answer, ORIGIN)[1]).toMatchObject({name: 'Course 2', url: ''});
    });
});

describe('the numbers', () => {
    it('are text at zero, a list up to five, and a window above or when they are a floor', () => {
        const forms = [0, 1, 5, 6].map((total) => usageBoxes(
            usageReducer(selected(), {type: 'answer', ask: 1, kind: 'courses', answer: courses([], {total}), origin: ORIGIN}), null
        )[0].form);
        expect(forms).toEqual(['zero', 'list', 'list', 'window']);
        const floor = usageReducer(selected(), {
            type: 'answer', ask: 1, kind: 'activities', answer: activities([1], {coursestotal: 3}), origin: ORIGIN,
        });
        expect(usageBoxes(floor, 0)[1]).toMatchObject({form: 'window', total: 1, partial: true});
    });

    it('wait for the service, but for the courses\', which the tree counted by the same rule', () => {
        expect(usageBoxes(selected(), 3).map((box) => box.form)).toEqual(['list', 'loading', 'loading']);
        expect(usageBoxes(selected(), 0).map((box) => box.form)).toEqual(['zero', 'loading', 'loading']);
    });

    it('open the list chosen last, where there are few of that kind', () => {
        const state = usageReducer(selected(), {
            type: 'answer', ask: 1, kind: 'activities', answer: activities([1, 2]), origin: ORIGIN,
        });
        expect(openBox(usageBoxes(state, 3), 'courses')?.kind).toBe('courses');
        expect(openBox(usageBoxes(state, 9), 'courses')).toBeUndefined();
        expect(openBox(usageBoxes(state, 0), 'courses')).toBeUndefined();
        expect(openBox(usageBoxes(state, 9), 'activities')?.kind).toBe('activities');
        expect(openBox(usageBoxes(state, 3), null)).toBeUndefined();
    });
});

describe('a word another reader of the service was given', () => {
    it('takes its kind away when it is none, and nothing else', () => {
        let state = usageReducer(startUsage(SOME), {type: 'select', ask: 1, competencyid: 7});
        state = usageReducer(state, {type: 'answer', ask: 1, kind: 'courses', answer: courses([1]), origin: ORIGIN});
        expect(usageReducer(state, {type: 'access', kind: 'courses', access: 'some'})).toBe(state);
        const after = usageReducer(state, {type: 'access', kind: 'courses', access: 'none'});
        expect(after.access).toEqual({...SOME, courses: 'none'});
        expect(Object.keys(after.cells)).toEqual(['activities', 'templates']);
        expect(withheldLines(after.access)).toEqual(['hubv2_usage_noaccess_courses']);
        // More than before is said too, and the number stays.
        const all = usageReducer(state, {type: 'access', kind: 'courses', access: 'all'});
        expect([all.access.courses, toldTotal(all, 'courses')]).toEqual(['all', 1]);
    });
});

describe('what the viewer may not see', () => {
    it('is one sentence for everything, or a line a door', () => {
        expect(withheldLines(NONE)).toEqual(['hubv2_usage_noaccess']);
        expect(withheldLines({...NONE, templates: 'some'})).toEqual(['hubv2_usage_noaccess_courses']);
        expect(withheldLines({...SOME, templates: 'none'})).toEqual(['hubv2_usage_noaccess_templates']);
        expect(withheldLines(SOME)).toEqual([]);
        expect(usageBoxes(selected(NONE), 4)).toEqual([]);
    });

    it('is told as a constant wherever something may be left out', () => {
        expect(isScoped(SOME)).toBe(true);
        expect(isScoped({courses: 'all', activities: 'some', templates: 'none'})).toBe(true);
        expect(isScoped({courses: 'all', activities: 'all', templates: 'none'})).toBe(false);
    });
});
