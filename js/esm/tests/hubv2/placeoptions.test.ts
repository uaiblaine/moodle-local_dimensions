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
 * Tests for the positions "Move to…" offers.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {END, LIST_MAX, heldNumber, neighbourPage, numberedPlace, placeOptions, positionControl} from '../../src/hubv2/placeoptions';
import type {Sibling} from '../../src/hubv2/placeoptions';

/**
 * Some siblings, 100 the first.
 *
 * @param {number} count How many.
 * @returns {Array} The siblings.
 */
const some = (count: number): Sibling[] => Array.from({length: count}, (none, index) => ({id: 100 + index, name: `S${index}`}));

describe('the list of places', () => {
    it('names each place by the sibling it follows, one more than there are siblings', () => {
        expect(placeOptions(7, some(2))).toEqual([
            {number: 1, follows: null, place: {parent: 7, position: 0, after: null, before: 100}},
            {number: 2, follows: 'S0', place: {parent: 7, position: 1, after: 100, before: 101}},
            {number: 3, follows: 'S1', place: {parent: 7, position: 2, after: 101, before: null}},
        ]);
        expect(placeOptions(0, [])).toEqual([
            {number: 1, follows: null, place: {parent: 0, position: 0, after: null, before: null}},
        ]);
    });
});

describe('the control', () => {
    it('opens on the place the competency has, which it leaves out of the list', () => {
        const control = positionControl(7, {items: some(3), total: 3}, [101], [1]);
        expect(control).toMatchObject({kind: 'list', chosen: 2});
        expect((control as {options: {follows: string | null}[]}).options.map(({follows}) => follows)).toEqual([null, 'S0', 'S2']);
    });

    it('opens on the end under another parent', () => {
        expect(positionControl(7, {items: some(3), total: 3}, [9], [])).toMatchObject({kind: 'list', chosen: 4});
        expect(positionControl(7, {items: [], total: 0}, [9], [])).toMatchObject({kind: 'list', chosen: 1});
    });

    it('is a list up to a hundred siblings and a number above', () => {
        expect(positionControl(7, {items: some(LIST_MAX), total: 100}, [9], []).kind).toBe('list');
        expect(positionControl(7, {items: some(25), total: 101}, [9], [])).toEqual({kind: 'number', max: 102, chosen: 102});
        expect(positionControl(7, {items: some(25), total: 300}, [102], [2])).toEqual({kind: 'number', max: 300, chosen: 3});
    });

    it('asks for the rows a list still needs, the hundred and first when the competency is one of them', () => {
        expect(positionControl(7, {items: some(25), total: 60}, [9], [])).toEqual(
            {kind: 'reading', page: {parent: 7, from: 25, count: 35}});
        expect(positionControl(7, {items: some(100), total: 101}, [103], [3])).toEqual(
            {kind: 'reading', page: {parent: 7, from: 100, count: 1}});
        const whole = positionControl(7, {items: some(101), total: 101}, [103], [3]);
        expect(whole.kind === 'list' && whole.options).toHaveLength(101);
    });

    it('opens on the end for several, a choice of its own, and leaves every one of them out of the places', () => {
        const control = positionControl(7, {items: some(5), total: 5}, [101, 9, 103], [1, 3]);
        expect(control).toMatchObject({kind: 'list', chosen: END});
        const {options} = control as {options: {follows: string | null, place: object}[]};
        expect(options.map(({follows, place}) => [follows, place]))
            .toEqual([
                [null, {parent: 7, position: 0, after: null, before: 100}],
                ['S0', {parent: 7, position: 1, after: 100, before: 102}],
                ['S2', {parent: 7, position: 2, after: 102, before: 104}],
                ['S4', {parent: 7, position: 3, after: 104, before: null}],
            ]);
        // A hundred siblings besides them are still a list, though the branch has more rows than an answer holds.
        expect(positionControl(7, {items: some(100), total: 102}, [100, 101], [0, 1])).toEqual(
            {kind: 'reading', page: {parent: 7, from: 100, count: 2}});
        expect(positionControl(7, {items: some(100), total: 103}, [100, 101], [0, 1])).toEqual(
            {kind: 'number', max: 102, chosen: 102});
    });

    it('is the end alone when the siblings cannot be read', () => {
        expect(positionControl(7, null, [9], [])).toEqual(
            {kind: 'end', place: {parent: 7, position: 'last', after: null, before: null}});
    });
});

describe('the number', () => {
    it.each<[string, number | null, boolean]>([
        ['12', 12, false], [' 12 ', 12, false], ['1', 1, false], ['300', 300, false], ['301', 300, true],
        ['0', 1, true], ['-4', 1, true], ['99999999999999999999', 300, true],
        ['', null, false], ['2.5', null, false], ['12a', null, false],
    ])('%j is held to 1 to 300', (typed, number, corrected) => {
        expect(heldNumber(typed, 300)).toEqual({number, corrected});
    });

    it('is a place between the two it was read between, the competency left out', () => {
        const items = some(300);
        const page = neighbourPage(7, 40, []);
        expect(page).toEqual({parent: 7, from: 27, count: 26});
        const read = {from: page.from, items: items.slice(page.from, page.from + page.count)};
        expect(numberedPlace(7, 40, 301, read, [9], [])).toEqual(
            {place: {parent: 7, position: 39, after: 138, before: 139}, follows: 'S38'});
        // It is itself the thirty-first: what stands after it is one place earlier without it.
        expect(numberedPlace(7, 40, 300, read, [130], [30])).toEqual(
            {place: {parent: 7, position: 39, after: 139, before: 140}, follows: 'S39'});
        expect(numberedPlace(7, 31, 300, read, [130], [30])).toEqual(
            {place: {parent: 7, position: 30, after: 129, before: 131}, follows: 'S29'});
    });

    it('counts without any of several, wherever they stand', () => {
        const items = some(300);
        // Three of them stand before the place, which three rows more than its number are read for.
        const own = [2, 3, 10, 200];
        const ids = own.map((index) => 100 + index);
        const page = neighbourPage(7, 40, own);
        expect(page.from).toBe(39 + 3 - 12);
        expect(numberedPlace(7, 40, 297, {from: page.from, items: items.slice(page.from, page.from + 26)}, ids, own)).toEqual(
            {place: {parent: 7, position: 39, after: 141, before: 142}, follows: 'S41'});
    });

    it('has its ends, and goes alone when the neighbours could not be read', () => {
        const items = some(300);
        expect(numberedPlace(7, 1, 301, {from: 0, items: items.slice(0, 26)}, [9], [])).toEqual(
            {place: {parent: 7, position: 0, after: null, before: 100}, follows: null});
        const page = neighbourPage(7, 301, []);
        expect(numberedPlace(7, 301, 301, {from: page.from, items: items.slice(page.from)}, [9], [])).toEqual(
            {place: {parent: 7, position: 300, after: 399, before: null}, follows: 'S299'});
        expect(numberedPlace(7, 40, 301, null, [9], [])).toEqual(
            {place: {parent: 7, position: 39, after: null, before: null}, follows: undefined});
        expect(numberedPlace(7, 301, 301, null, [9], []).place.position).toBe('last');
    });
});
