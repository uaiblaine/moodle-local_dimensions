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
 * Tests for the courses that can still be linked: the pages of a list that shortens as one links from it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {NO_CHOICES, PAGE, asked, countsOf, courseChoice, paged, turned, unread} from '../../src/hubv2/linkables';
import type {Linkables} from '../../src/hubv2/linkables';

/** A course. */
const course = (id: number) => ({id, name: `Course ${id}`, code: `C${id}`, url: ''});

/** None is linked. */
const none = (): boolean => false;

/** The list with its first page, of so many. */
const list = (count: number, total: number): Linkables => paged(asked(NO_CHOICES, 'first'), {
    items: Array.from({length: count}, (unused, at) => course(at + 1)), total, done: count < PAGE,
});

it('leads to no other site', () => {
    const row = {id: 1, fullname: 'A', shortname: 'a', courseurl: 'https://here.example/course/view.php?id=1'};
    expect(courseChoice(row, 'https://here.example')).toEqual({id: 1, name: 'A', code: 'a', url: row.courseurl});
    expect(courseChoice(row, 'https://elsewhere.example').url).toBe('');
});

it('shows what was found and how many more', () => {
    expect(countsOf(list(PAGE, 214), none)).toEqual({shown: PAGE, total: 214, left: 214 - PAGE});
    expect(countsOf(list(3, 3), none)).toEqual({shown: 3, total: 3, left: 0});
});

it('counts the ones linked from it among those found, and leaves as many to read as before', () => {
    const linked = new Set([2, 3]);
    const now = [2, 3].reduce((before, id) => turned(before, id, true), list(PAGE, 60));
    // The server counts two less by now, which are on screen.
    expect(now.total).toBe(58);
    expect(countsOf(now, (id) => linked.has(id))).toEqual({shown: PAGE, total: 60, left: 60 - PAGE});
});

it('has every course once when the next page brings one that is here', () => {
    const next = paged(asked(list(PAGE, 27), 'more'), {items: [course(PAGE), course(26), course(27)], total: 27, done: true});
    expect(next.rows.map(({id}) => id)).toEqual(Array.from({length: 27}, (unused, at) => at + 1));
});

it('is known to be old once one that is not on screen was unlinked, and offers no page of it by a guess', () => {
    const now = turned(list(3, 3), 99, false);
    expect(now.stale).toBe(true);
    expect(countsOf(now, none)).toEqual({shown: 3, total: 3, left: 0});
    // The control: one on screen is counted, and brings nothing more.
    const back = turned(turned(list(3, 3), 2, true), 2, false);
    expect(back.stale).toBe(false);
    expect(countsOf(back, none)).toEqual({shown: 3, total: 3, left: 0});
});

it('takes the number alone while there is more to read, and the course itself when it had them all', () => {
    const page = {items: [course(99)], total: 215, done: true};
    const more = paged(asked(turned(list(PAGE, 214), 99, false), 'again'), page);
    expect(more).toMatchObject({rows: {length: PAGE}, reading: null, stale: false});
    expect(countsOf(more, none)).toEqual({shown: PAGE, total: 215, left: 215 - PAGE});
    const all = paged(asked(turned(list(3, 3), 99, false), 'again'), {...page, total: 4});
    expect(all.rows.map(({id}) => id)).toEqual([1, 2, 3, 99]);
    expect(countsOf(all, none)).toEqual({shown: 4, total: 4, left: 0});
});

it('counts nothing before it was read, and keeps its rows when a page cannot be', () => {
    expect(turned(NO_CHOICES, 1, true)).toBe(NO_CHOICES);
    const failed = unread(asked(list(PAGE, 60), 'more'));
    expect(failed).toMatchObject({failed: 'more', reading: null, rows: {length: PAGE}});
    expect(asked(failed, 'first')).toMatchObject({rows: [], failed: null, total: null});
});
