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
 * Tests for what is kept of a move, when it is offered and when the offer ends.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Stand} from '../../src/hubv2/movesteps';
import {isRelation, offerAfter, placeBack, standsStill, takesUndoKey} from '../../src/hubv2/undo';
import type {FocusPlace, OfferEvent, RelationUndo, UndoRecord} from '../../src/hubv2/undo';

const WAS: Stand = {parent: 1, index: 1, after: 11, before: 13, total: 4};
const RECORD: UndoRecord = {id: 12, was: WAS, at: {parent: 2, index: 0, after: null, before: 21, total: 3}};
const OTHER: UndoRecord = {...RECORD, id: 13};

/**
 * Siblings read whole.
 *
 * @param {Array} ids The ids, in order.
 * @returns {object} The siblings.
 */
const whole = (ids: number[]) => ({at: {...ids}, total: ids.length});

describe('where it stands', () => {
    it.each<[string, Partial<Stand>, boolean]>([
        ['the same', {}, true],
        ['the one after it went', {before: 14}, true],
        ['somebody came before it', {after: 99, index: 2}, true],
        ['both neighbours are others', {after: 14, before: null}, false],
        ['another parent, with the same neighbours', {parent: 2}, false],
    ])('%s', (name, change, still) => {
        expect(standsStill(WAS, {...WAS, ...change})).toBe(still);
    });

    it('counts an end as a neighbour', () => {
        const first: Stand = {parent: 1, index: 0, after: null, before: 13, total: 4};
        expect(standsStill(first, {...first, before: 14})).toBe(true);
        expect(standsStill(first, {...first, after: 14, before: 15})).toBe(false);
    });
});

describe('the place it goes back to', () => {
    it.each<[string, Partial<Stand>, number[], number]>([
        ['between the two that still stand together', {}, [99, 11, 13, 14], 2],
        ['beside the first when the second is gone', {}, [14, 11, 98], 2],
        ['beside the second when the first is gone', {}, [98, 99, 13], 2],
        ['the old number when both are gone', {}, [97, 98, 99], 1],
        ['the old number when the first was moved to the far end', {}, [13, 14, 11], 1],
        ['the old number when somebody stands between them', {}, [98, 11, 99, 13], 1],
        ['the start, where it was first', {index: 0, after: null}, [13, 14], 0],
        ['the start, with the one it preceded gone', {index: 0, after: null}, [14, 15], 0],
        ['the end, where it was last', {index: 3, before: null, after: 14}, [11, 13, 14], 3],
        ['the end, with the one it followed gone', {index: 3, before: null, after: 14}, [11, 13], 2],
        ['no further than there is', {index: 9, after: 97, before: 98}, [11, 13], 2],
        ['an empty parent', {index: 0, after: null, before: null}, [], 0],
    ])('is %s', (name, change, others, place) => {
        expect(placeBack({...WAS, ...change}, whole(others))).toBe(place);
    });

    it('is not known while a neighbour may be among those not read', () => {
        expect(placeBack(WAS, {at: {'0': 11}, total: 5})).toBeNull();
        expect(placeBack(WAS, {at: {'3': 11, '4': 13}, total: 9})).toBe(4);
    });
});

describe('the offer', () => {
    it('is the last move\'s, and none after one that cannot be undone', () => {
        expect(offerAfter(null, {kind: 'moved', undo: RECORD})).toBe(RECORD);
        expect(offerAfter(RECORD, {kind: 'moved', undo: OTHER})).toBe(OTHER);
        expect(offerAfter(RECORD, {kind: 'moved', undo: null})).toBeNull();
    });

    it('is of the last thing done, a move or a relation, and tells the two apart', () => {
        const relation: RelationUndo = {a: 1, b: 2, made: true};
        expect(offerAfter(RECORD, {kind: 'moved', undo: relation})).toBe(relation);
        expect(offerAfter(relation, {kind: 'moved', undo: RECORD})).toBe(RECORD);
        expect(offerAfter(relation, {kind: 'wrote'})).toBeNull();
        expect([isRelation(relation), isRelation(RECORD)]).toEqual([true, false]);
        expect(takesUndoKey(relation, 'map', false)).toBe(true);
    });

    it.each<[OfferEvent]>([[{kind: 'wrote'}], [{kind: 'redrawn'}], [{kind: 'refused', undoing: true}]])('ends with %j', (event) => {
        expect(offerAfter(RECORD, event)).toBeNull();
    });

    it('stays while nothing was written: another move refused, or a question nobody answered', () => {
        expect(offerAfter(RECORD, {kind: 'refused', undoing: false})).toBe(RECORD);
        expect(offerAfter(RECORD, {kind: 'asked'})).toBe(RECORD);
        expect(offerAfter(null, {kind: 'asked'})).toBeNull();
    });

    it.each<[FocusPlace, boolean]>([['tree', true], ['map', true], ['list', true], ['toast', true], ['nothing', true],
        ['field', false], ['elsewhere', false]])('takes the key with the focus in or on: %s', (focus, taken) => {
        expect(takesUndoKey(RECORD, focus, false)).toBe(taken);
        expect(takesUndoKey(RECORD, focus, true)).toBe(false);
        expect(takesUndoKey(null, focus, false)).toBe(false);
    });
});
