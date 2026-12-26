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
 * What the structures' list holds, and where its next page starts.
 *
 * @module     local_dimensions/tests/structurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {answers, begin, change, grow, left, nextFrom, rowCount, shownIn, unlistedMatches} from '../../src/hubv2/structurelist';
import type {StructureList, StructureQuery} from '../../src/hubv2/structurelist';
import type {StructureItem, StructurePage} from '../../src/hubv2/types';

const item = (id: number, visible: boolean = true): StructureItem =>
    ({id, shortname: `S${id}`, idnumber: '', competencycount: 0, visible, canmanage: true});
const ASKED: StructureQuery = {text: '', withhidden: false, currentid: 1};

/**
 * The page a server with these structures answers: the visible ones, the one shown, and the hidden ones when asked for.
 *
 * @param {Array} all The structures.
 * @param {object} asked The question.
 * @param {number} from How many to pass over.
 * @param {number} count How many to give.
 * @returns {object} The page.
 */
const serve = (all: StructureItem[], asked: StructureQuery, from: number, count: number): StructurePage => {
    const listed = all.filter((one) => one.visible || asked.withhidden || one.id === asked.currentid);
    const hidden = all.filter((one) => !one.visible).length;
    return {items: listed.slice(from, from + count), total: listed.length, hidden, hiddenmatching: hidden};
};

const many = (count: number): StructureItem[] => Array.from({length: count}, (unused, index) => item(index + 1));
const ids = (list: StructureList | null): number[] | undefined => list?.items.map((one) => one.id);

describe('the next page', () => {
    it('starts after the rows the server would still list: one hidden here is passed over by neither', () => {
        const server = many(52);
        let list = begin(ASKED, serve(server, ASKED, 0, 50));
        expect([nextFrom(list), left(list), rowCount(list)]).toEqual([50, 2, 52]);
        server[9] = item(10, false);
        list = change(list, 10, false);
        expect([nextFrom(list), left(list), rowCount(list)]).toEqual([49, 2, 52]);
        const longer = grow(list, serve(server, ASKED, nextFrom(list), 50));
        // The 51st is there, and so is the hidden one, in its place.
        expect(ids(longer)).toEqual(many(52).map((one) => one.id));
        expect(longer?.items[9].visible).toBe(false);
        expect(left(longer as StructureList)).toBe(0);
    });

    it('passes over a hidden one where hidden ones are listed, and over the one shown whatever it is', () => {
        const all = {...ASKED, withhidden: true};
        expect(nextFrom(change(begin(all, serve(many(60), all, 0, 50)), 10, false))).toBe(50);
        expect(nextFrom(change(begin(ASKED, serve(many(60), ASKED, 0, 50)), 1, false))).toBe(50);
    });

    it('is not joined to a list that somebody else changed meanwhile', () => {
        const server = many(60);
        const list = begin(ASKED, serve(server, ASKED, 0, 50));
        // One taken away: the page would pass over what was the 51st.
        expect(grow(list, serve(server.slice(1), ASKED, 50, 50))).toBeNull();
        // One added before the rest and one taken away: the total is the same, and a row comes twice.
        expect(grow(list, serve([item(99), ...server.slice(0, 59)], ASKED, 50, 50))).toBeNull();
        expect(ids(grow(list, serve(server, ASKED, 50, 50)))).toHaveLength(60);
    });
});

describe('a structure hidden or shown', () => {
    const list = begin(ASKED, serve([item(1), item(2), item(3, false)], ASKED, 0, 50));

    it('changes its own row and the numbers, and nothing when it says so already', () => {
        const hidden = change(list, 2, false);
        expect(hidden.items.map((one) => one.visible)).toEqual([true, false]);
        expect([hidden.total, hidden.hidden, hidden.hiddenmatching]).toEqual([1, 2, 2]);
        expect(change(hidden, 2, true)).toEqual(list);
        expect(change(list, 2, true)).toBe(list);
        expect(change(list, 77, false)).toBe(list);
    });
});

describe('hidden ones that match and are not listed', () => {
    const asked = {...ASKED, text: 'old'};
    const page = {items: [item(1, false), item(2)], total: 2, hidden: 4, hiddenmatching: 3};

    it('are counted without those among the rows, and only while a text is looked for', () => {
        expect(unlistedMatches(begin(asked, page))).toBe(2);
        expect(unlistedMatches(change(begin(asked, page), 2, false))).toBe(2);
        expect(unlistedMatches(begin({...asked, withhidden: true}, page))).toBe(0);
        expect(unlistedMatches(begin({...asked, text: ''}, page))).toBe(0);
    });
});

describe('an answer', () => {
    it('is of its own question alone', () => {
        const list = begin(ASKED, {items: [], total: 0, hidden: 0, hiddenmatching: 0});
        expect(answers(list, {...ASKED})).toBe(true);
        expect([null, begin({...ASKED, text: 'a'}, list), begin({...ASKED, withhidden: true}, list),
            begin({...ASKED, currentid: 2}, list)].map((other) => answers(other, ASKED))).toEqual([false, false, false, false]);
    });

    it('says what the structure shown is now, that it is gone, or nothing when a text left it out', () => {
        const page = {items: [item(1, false)], total: 1, hidden: 1, hiddenmatching: 1};
        expect(shownIn(ASKED, page)).toBe(page.items[0]);
        expect(shownIn({...ASKED, currentid: 5}, page)).toBe('gone');
        expect(shownIn({...ASKED, currentid: 5, text: 'a'}, page)).toBeNull();
    });
});
