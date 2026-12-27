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
 * Tests for the list of the courses a competency is linked to: its pages, what is open, and what a change does to them.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    NO_LINKS, NOTHING, OFFERED, PAGE, activityJoined, activityLink, activityParted, asked, countsOf, courseLink, followerOf,
    isLinked, joined, led, neverHappens, offered, paged, parted, reopened, reread, searched, shownCourses, toggled, withActivities,
    withLink,
} from '../../src/hubv2/courselinks';
import type {CourseLink, Linked} from '../../src/hubv2/courselinks';

const ORIGIN = 'http://localhost';

/** A course's link. */
const link = (id: number, more: Partial<CourseLink> = {}): CourseLink => ({
    id, name: `Course ${id}`, code: `C${id}`, hidden: false, outcome: 1, count: 0, completes: true, canmanage: true, url: '',
    completionurl: '', gone: false, ...more,
});

/** Nothing that is known is newer than a reading. */
const older = (): boolean => false;

/** A list with a page of courses, of so many. */
const list = (ids: number[], total: number, query: string = ''): Linked => paged({...NO_LINKS, query}, {
    courses: ids.map((id) => link(id)), total, canlink: true, done: ids.length >= total,
}, older);

const ACTIVITY = {cmid: 9, name: 'Essay', modtype: 'Assignment', ruleoutcome: 1, hascompletion: 0, sharedcount: 0, canmanage: 1};

/** A list whose course 1 is open, with an activity linked and another that can be. */
const opened = (): Linked => withActivities(toggled(list([1, 2], 2), 1), 1, {
    linked: [activityLink(ACTIVITY, ORIGIN)], available: [{id: 8, name: 'Quiz', type: 'Quiz'}], canmanage: true,
}, older);

describe('the pages', () => {
    it('counts what is left by the server and the rows', () => {
        expect(countsOf(list([1, 2], 60))).toEqual({shown: 2, total: 60, left: 58});
        expect(countsOf(list([1, 2], 2)).left).toBe(0);
    });

    it('asks for no more once a page came short, whatever the server counted', () => {
        const short = paged(asked(list([1], 3), 'more'), {courses: [], total: 3, canlink: true, done: true}, older);
        expect(countsOf(short).left).toBe(0);
    });

    it('shows a course linked meanwhile once', () => {
        const now = joined(list([1, 2], 3), link(7));
        expect(shownCourses(now)).toEqual([7, 1, 2]);
        const next = paged(asked(now, 'more'), {courses: [link(3), link(7)], total: 4, canlink: true, done: true}, older);
        expect(shownCourses(next)).toEqual([7, 1, 2, 3]);
        expect(countsOf(next)).toEqual({shown: 4, total: 4, left: 0});
    });

    it('takes no outcome from a reading that is of before it', () => {
        const page = {courses: [link(1, {outcome: 1})], total: 1, canlink: true, done: true};
        const changed = withLink(list([1], 1), 1, {outcome: 3});
        expect(reread(changed, page, (id) => id === 1).links[1].outcome).toBe(3);
        expect(reread(changed, page, older).links[1].outcome).toBe(1);
    });
});

describe('a course that was linked here', () => {
    it('stands first until the list is read again', () => {
        const now = joined(joined(list([1, 2], 2), link(7)), link(8));
        expect(shownCourses(now)).toEqual([8, 7, 1, 2]);
        expect(now).toMatchObject({total: 4, whole: 4, stale: false});
        const again = reread(now, {courses: [1, 2, 7, 8].map((id) => link(id)), total: 4, canlink: true, done: true}, older);
        expect(shownCourses(again)).toEqual([1, 2, 7, 8]);
    });

    it('waits for the text to go when the list is of one, which is old by then', () => {
        const now = joined({...list([1], 1, 'one'), whole: 9}, link(7));
        expect(shownCourses(now)).toEqual([1]);
        expect(now).toMatchObject({total: 1, whole: 10, stale: true});
        expect(isLinked(now, 7)).toBe(true);
    });

    it('is led to: first, open, and with no text left', () => {
        const now = led(joined({...list([1], 1, 'one'), typed: 'one'}, link(7)), 7);
        expect(now).toMatchObject({typed: '', query: '', reading: 'first', stale: false});
        expect(shownCourses(now)).toEqual([7]);
        expect(now.open[7].status).toBe('loading');
        // It keeps its place when the list has it.
        const there = led(list([1, 7], 2), 7);
        expect(shownCourses(there)).toEqual([1, 7]);
        expect(there.reading).toBeNull();
    });

    it('goes into its place when something is looked for', () => {
        expect(searched(joined(list([1], 1), link(7)), 'x').fresh).toEqual([]);
        expect(searched(joined(list([1], 1, 'x'), link(7)), '').fresh).toEqual([7]);
    });
});

describe('a course that is linked no more', () => {
    it('leaves with what was open in it, and is counted no more', () => {
        const now = parted(opened(), 1, false);
        expect(shownCourses(now)).toEqual([2]);
        expect(now.open).toEqual({});
        expect(now).toMatchObject({total: 1, whole: 1});
    });

    it('stays when somebody else removed it, until the next reading', () => {
        const now = parted(opened(), 1, true);
        expect(shownCourses(now)).toEqual([1, 2]);
        expect(isLinked(now, 1)).toBe(false);
        expect(now.open).toEqual({});
        expect(countsOf(now)).toEqual({shown: 1, total: 1, left: 0});
        const again = reread(now, {courses: [link(2)], total: 1, canlink: true, done: true}, older);
        expect(shownCourses(again)).toEqual([2]);
        expect(again.links[1]).toBeUndefined();
    });

    it('is known by the whole list being read without it, and by no part of the list', () => {
        const before = joined(list([1, 2], 9), link(7));
        const page = (total: number, done: boolean) => ({courses: [link(1), link(7)], total, canlink: true, done});
        expect(isLinked(reread(before, page(2, true), older), 2)).toBe(false);
        expect(isLinked(reread(before, page(60, false), older), 2)).toBe(true);
        expect(isLinked(reread({...before, query: 'x'}, page(2, true), older), 2)).toBe(true);
        // One linked here is in the list whatever the page holds.
        expect(isLinked(paged(asked(before, 'first'), {...page(3, true), courses: [link(1)]}, older), 7)).toBe(true);
    });

    it('takes what was open of it along, when the list is read without it and when it is linked again', () => {
        const page = {courses: [link(2)], total: 1, canlink: true, done: true};
        expect(paged(asked(opened(), 'first'), page, older).open).toEqual({});
        expect(paged(asked(opened(), 'first'), {...page, courses: [link(1), link(2)]}, older).open[1]).toBeDefined();
        // A part of the list says nothing of it.
        expect(paged(asked(opened(), 'first'), {...page, done: false}, older).open[1]).toBeDefined();
        const before = {...parted(opened(), 1, true), open: opened().open};
        expect(joined(before, link(1)).open).toEqual({});
        expect(joined(opened(), link(1)).open[1]).toBeDefined();
    });

    it('has its row again, in its place, once it is linked again', () => {
        const now = joined(parted(list([1, 2], 2), 1, true), link(1, {outcome: 2}));
        expect(shownCourses(now)).toEqual([1, 2]);
        expect(isLinked(now, 1)).toBe(true);
        expect(countsOf(now)).toEqual({shown: 2, total: 2, left: 0});
    });
});

describe('what is open', () => {
    it('is read again and stays open', () => {
        const again = reread(asked(opened(), 'again'), {
            courses: [link(2), link(1, {count: 1})], total: 2, canlink: true, done: true,
        }, older);
        expect(again.open[1]).toMatchObject({status: 'ready', linked: [{id: 9}]});
        // One that is not linked any more is not.
        expect(reread(opened(), {courses: [link(2)], total: 1, canlink: true, done: true}, older).open).toEqual({});
    });

    it('counts the activities its row tells of', () => {
        expect(opened().links[1].count).toBe(1);
        const two = activityJoined(opened(), 1, 8, 1);
        expect(two.links[1].count).toBe(2);
        expect(two.open[1]).toMatchObject({linked: [{id: 9}, {id: 8, name: 'Quiz', outcome: 1}], available: []});
        expect(activityParted(two, 1, 9, false).links[1].count).toBe(1);
        const gone = activityParted(two, 1, 9, true);
        expect(gone.links[1].count).toBe(1);
        expect(gone.open[1].linked).toHaveLength(2);
    });

    it('has the number of its activities told by its row alone once it is closed: none while it is not known', () => {
        const closed = toggled(opened(), 1);
        expect(closed.links[1].count).toBe(1);
        expect(activityJoined(closed, 1, 8, 1).links[1].count).toBeNull();
        expect(activityParted(closed, 1, 9, false).links[1].count).toBeNull();
        const answer = {linked: [], available: [], canmanage: true};
        const read = withActivities(activityParted(closed, 1, 9, false), 1, answer, older);
        expect([read.links[1].count, read.open]).toEqual([0, {}]);
        expect(withActivities(closed, 1, null, older).links[1].count).toBe(1);
    });

    it('says nothing of the completion of an activity it was not told of', () => {
        const [, quiz] = activityJoined(opened(), 1, 8, 3).open[1].linked;
        expect(neverHappens(quiz, 3)).toBe(false);
        expect(neverHappens(opened().open[1].linked[0], 3)).toBe(true);
    });

    it('keeps what it had when it could not be read again', () => {
        const kept = withActivities(opened(), 1, null, older);
        expect(kept.open[1]).toMatchObject({status: 'ready', old: true, linked: [{id: 9}]});
        // Asked for again, it says so no more, and shows what it had until the answer.
        expect(reopened(kept, 1).open[1]).toMatchObject({status: 'ready', old: false, linked: [{id: 9}]});
        expect(withActivities(toggled(list([1], 1), 1), 1, null, older).open[1].status).toBe('failed');
        // Closed meanwhile, it stays closed.
        expect(withActivities(list([1], 1), 1, null, older).open).toEqual({});
    });
});

describe('what can never happen', () => {
    it('is an outcome that does something, where nothing completes the course', () => {
        expect(neverHappens({completes: false}, 1)).toBe(true);
        expect(neverHappens({completes: false}, NOTHING)).toBe(false);
        expect(neverHappens({completes: true}, 1)).toBe(false);
    });
});

describe('the activities offered', () => {
    const available = Array.from({length: OFFERED + 5}, (unused, at) => ({id: at, name: `Forum ${at}`, type: 'Forum'}));

    it('are a page of them, with how many more there are', () => {
        expect(offered(available, '')).toMatchObject({shown: {length: OFFERED}, more: 5});
        expect(offered(available, 'forum 2').more).toBe(0);
    });

    it('are found with their accents folded', () => {
        expect(offered([{id: 1, name: 'Avaliação', type: ''}], ' AVALIACAO ').shown).toHaveLength(1);
        expect(offered([{id: 1, name: 'Avaliação', type: ''}], 'quiz').shown).toHaveLength(0);
    });
});

describe('what follows a row that left', () => {
    it.each<[string, number[], number, number[], number | null]>([
        ['the next', [1, 2, 3], 2, [1, 3], 3], ['the one before, after the last', [1, 2, 3], 3, [1, 2], 2],
        ['the next that is still there', [1, 2, 3, 4], 2, [1, 4], 4], ['none', [2], 2, [], null],
    ])('after a removal the focus is %s', (name, before, id, now, expected) => {
        expect(followerOf(before, id, now)).toBe(expected);
    });
});

describe('what the server gives', () => {
    it('leads to no other site', () => {
        const row = {
            courseid: 1, fullname: 'A', shortname: 'a', visible: 0, ruleoutcome: 2, modulecount: null, hascompletion: 1,
            canmanage: 0, courseurl: 'https://elsewhere.example/x', completionurl: `${ORIGIN}/c`,
        };
        expect(courseLink(row, ORIGIN))
            .toMatchObject({url: '', completionurl: `${ORIGIN}/c`, hidden: true, canmanage: false, count: null});
    });

    it('is asked for in pages the service gives whole', () => {
        expect(PAGE).toBeLessThanOrEqual(100);
    });
});
