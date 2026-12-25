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
 * Tests for what the usage window holds and what it asks next.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    countsOf, isWhole, nextCursor, nextStep, openWindow, orderOf, shownRows, windowReducer,
} from '../../src/hubv2/usagepages';
import type {WindowAction, WindowState} from '../../src/hubv2/usagepages';
import type {Usage, UsageSummary} from '../../src/hubv2/types';

const ORIGIN = 'https://site.test';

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
 * Play actions on a window.
 *
 * @param {object} state The window.
 * @param {Array} actions The actions.
 * @returns {object} The window after them.
 */
const play = (state: WindowState, ...actions: WindowAction[]): WindowState => actions.reduce(windowReducer, state);

/**
 * Give a window the answer it waits for.
 *
 * @param {object} state The window.
 * @param {object|null} answer The answer.
 * @returns {object} The window after it.
 */
const answered = (state: WindowState, answer: Usage | null): WindowState =>
    windowReducer(state, {type: 'answer', ask: state.ask, answer, origin: ORIGIN});

/**
 * Numbers in a row.
 *
 * @param {number} from The first.
 * @param {number} count How many.
 * @returns {Array} The numbers.
 */
const range = (from: number, count: number): number[] => Array.from({length: count}, (unused, at) => from + at);

describe('what the window asks next', () => {
    it('is the rows still missing, a page at a time, and then nothing', () => {
        let state = answered(openWindow('courses'), courses(range(1, 100), {total: 214, matching: 214}));
        expect(nextStep(state)).toEqual({step: 'rows', count: 100});
        state = windowReducer(state, {type: 'more'});
        expect(state.request).toMatchObject({limitfrom: 100, coursefrom: 0});
        state = answered(state, courses(range(101, 100), {total: 214, matching: 214}));
        expect(nextStep(state)).toEqual({step: 'rows', count: 14});
        state = answered(windowReducer(state, {type: 'more'}), courses(range(201, 14), {total: 214, matching: 214}));
        expect([nextStep(state), nextCursor(state), state.rows.length]).toEqual([null, null, 214]);
        expect(state.said).toBe('page');
    });

    it('goes on to the next courses once the rows of the ones read are here, adding their counts up', () => {
        let state = answered(openWindow('activities'),
            activities([1, 2], {total: 3, matching: 3, coursesread: 200, coursestotal: 300}));
        expect(nextCursor(state)).toEqual({coursefrom: 0, limitfrom: 2});
        state = answered(windowReducer(state, {type: 'more'}),
            activities([3], {total: 3, matching: 3, coursesread: 200, coursestotal: 300}));
        expect(nextStep(state)).toEqual({step: 'courses', count: 100});
        state = answered(windowReducer(state, {type: 'more'}),
            activities([4, 5], {total: 2, matching: 2, coursesread: 300, coursestotal: 300}));
        expect([countsOf(state).total, state.rows.length, state.mixed, state.said]).toEqual([5, 5, true, 'courses']);
        expect([nextStep(state), isWhole(state)]).toEqual([null, true]);
    });

    it('is one request at a time, and an answer to an earlier one is dropped', () => {
        const state = answered(openWindow('courses'), courses(range(1, 100), {total: 300, matching: 300}));
        const asking = windowReducer(state, {type: 'more'});
        expect(windowReducer(asking, {type: 'more'})).toBe(asking);
        const other = play(asking, {type: 'type', text: 'c4'}, {type: 'find'});
        expect(windowReducer(other, {type: 'answer', ask: asking.ask, answer: courses([1]), origin: ORIGIN})).toBe(other);
        expect(other).toMatchObject({rows: [], status: 'loading', request: {query: 'c4', limitfrom: 0}});
    });

    it('ends a list whose last page came empty', () => {
        const state = answered(openWindow('courses'), courses(range(1, 100), {total: 101, matching: 101}));
        expect(nextStep(answered(windowReducer(state, {type: 'more'}), courses([], {total: 101, matching: 101})))).toBeNull();
    });
});

describe('a link changed while the window is open', () => {
    const state = answered(openWindow('courses'), courses(range(1, 100), {total: 200, matching: 200}));

    it.each([199, 201])('reads the list again when a page says %d of what was 200', (total) => {
        const after = answered(windowReducer(state, {type: 'more'}), courses(range(101, 99), {total, matching: total}));
        expect(after).toMatchObject({rows: [], status: 'loading', request: {limitfrom: 0, coursefrom: 0}});
        expect(after.ask).toBe(state.ask + 2);
    });

    it('reads it again when the courses are others, and keeps the text and the order', () => {
        let read = play(openWindow('activities'), {type: 'type', text: 'page'}, {type: 'find'}, {type: 'sort'});
        read = answered(read, activities([1], {coursesread: 1, coursestotal: 3}));
        read = answered(windowReducer(read, {type: 'more'}), activities([2], {coursesread: 2, coursestotal: 2}));
        expect(read).toMatchObject({rows: [], request: {query: 'page', descending: true, coursefrom: 0}});
    });

    it('drops a row that comes twice', () => {
        const after = answered(windowReducer(state, {type: 'more'}), courses(range(100, 100), {total: 200, matching: 200}));
        expect(after.rows.map((row) => row.id)).toEqual(range(1, 199));
        expect(nextStep(after)).toBeNull();
    });
});

describe('the search and the order', () => {
    it('ask the server while something is left to read', () => {
        const state = answered(openWindow('activities'), activities([1, 2], {coursesread: 1, coursestotal: 2}));
        expect(windowReducer(state, {type: 'sort'})).toMatchObject({status: 'loading', request: {descending: true}});
        expect(play(state, {type: 'type', text: ' page '}, {type: 'find'})).toMatchObject({request: {query: 'page'}});
        // The courses always do: their names are searched as the server stores them.
        const whole = answered(openWindow('courses'), courses([1, 2]));
        expect(windowReducer(whole, {type: 'sort'}).status).toBe('loading');
    });

    it('are the browser\'s own once every activity is here, and find a word without its accents', () => {
        const state = answered(openWindow('activities'), activities([2, 1]));
        const found = play(state, {type: 'type', text: 'REGUA'}, {type: 'find'});
        expect([found.ask, shownRows(found).length, countsOf(found)]).toEqual([state.ask, 2, {total: 2, matching: 2}]);
        const one = play(found, {type: 'type', text: 'page 02'}, {type: 'find'});
        expect([shownRows(one).map((row) => row.id), countsOf(one).matching, one.said]).toEqual([[2], 1, 'found']);
        expect(shownRows(play(one, {type: 'type', text: ''}, {type: 'find'})).length).toBe(2);
    });

    it('put rows of several groups in order with the first press, and turn them with the next', () => {
        let state = answered(openWindow('activities'), activities([5, 6], {coursesread: 1, coursestotal: 2}));
        state = answered(windowReducer(state, {type: 'more'}), activities([1, 2], {coursesread: 2, coursestotal: 2}));
        expect([state.mixed, state.rows.map((row) => row.id)]).toEqual([true, [5, 6, 1, 2]]);
        state = windowReducer(state, {type: 'sort'});
        expect([state.mixed, state.descending, state.rows.map((row) => row.id)]).toEqual([false, false, [1, 2, 5, 6]]);
        state = windowReducer(state, {type: 'sort'});
        expect([state.descending, state.rows.map((row) => row.id)]).toEqual([true, [6, 5, 2, 1]]);
    });
});

describe('a new order asked of the server', () => {
    const state = answered(openWindow('courses'), courses(range(1, 100), {total: 214, matching: 214}));
    const sorting = windowReducer(state, {type: 'sort'});

    it('keeps the rows, and what their heading says of them, until its answer takes their place', () => {
        expect(sorting).toMatchObject({status: 'loading', stale: true, request: {descending: true, limitfrom: 0}});
        expect([sorting.rows.length, countsOf(sorting).total, orderOf(sorting)]).toEqual([100, 214, 'ascending']);
        const after = answered(sorting, courses([214, 213], {total: 214, matching: 214}));
        expect([after.rows.map((row) => row.id), orderOf(after), after.stale]).toEqual([[214, 213], 'descending', false]);
        // And back, from the other side.
        const back = windowReducer(after, {type: 'sort'});
        expect([orderOf(back), orderOf(answered(back, courses([1])))]).toEqual(['descending', 'ascending']);
    });

    it('takes no other press while it is on its way, and is asked for again after it failed', () => {
        expect(windowReducer(sorting, {type: 'sort'})).toBe(sorting);
        const failed = answered(sorting, null);
        expect([failed.status, failed.rows.length, orderOf(failed)]).toEqual(['failed', 100, 'ascending']);
        (['again', 'sort'] as const).forEach((type) => {
            const again = windowReducer(failed, {type});
            expect(again).toMatchObject({status: 'loading', request: {descending: true, limitfrom: 0}});
            expect(answered(again, courses([214], {total: 214, matching: 214})).rows.map((row) => row.id)).toEqual([214]);
        });
    });

    it('drops the rows for another text or another tab', () => {
        expect(play(sorting, {type: 'type', text: 'c4'}, {type: 'find'})).toMatchObject({rows: [], stale: false});
        expect(windowReducer(sorting, {type: 'tab', kind: 'templates'})).toMatchObject({rows: [], stale: false});
    });
});

describe('an answer to a viewer who lost their access', () => {
    it('is no empty list: the word says it, and the rows go', () => {
        const state = answered(openWindow('courses'), courses([1, 2]));
        expect(state.access).toBe('some');
        const after = answered(windowReducer(state, {type: 'sort'}), courses([], {access: 'none'}));
        expect(after).toMatchObject({access: 'none', rows: [], status: 'loading', said: null});
        expect(windowReducer(after, {type: 'tab', kind: 'templates'}).access).toBeNull();
    });
});

describe('a tab and a failure', () => {
    it('start the other kind at its beginning, without the text', () => {
        const state = play(openWindow('courses'), {type: 'type', text: 'c4'}, {type: 'find'}, {type: 'tab', kind: 'templates'});
        expect(state).toMatchObject({kind: 'templates', typed: '', request: {kind: 'templates', query: ''}});
        expect(windowReducer(state, {type: 'tab', kind: 'templates'})).toBe(state);
    });

    it('keep the rows that arrived, and ask for the same page again', () => {
        const state = answered(openWindow('courses'), courses(range(1, 100), {total: 150, matching: 150}));
        const failed = answered(windowReducer(state, {type: 'more'}), null);
        expect([failed.status, failed.rows.length, failed.said]).toEqual(['failed', 100, 'failed']);
        expect(windowReducer(failed, {type: 'more'})).toBe(failed);
        const again = windowReducer(failed, {type: 'again'});
        expect(again).toMatchObject({status: 'more', request: {limitfrom: 100}});
        expect(again.ask).toBe(failed.ask + 1);
    });
});
