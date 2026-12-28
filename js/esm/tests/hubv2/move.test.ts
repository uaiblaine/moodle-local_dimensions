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
 * Tests for the words of a move: the rules that would be erased, and how it ended.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {outcomeWords, ruleNotes, rulesLost, standOf} from '../../src/hubv2/move';
import type {Flight, MoveAsk, MoveOutcome} from '../../src/hubv2/moves';
import type {NodeAnswer} from '../../src/hubv2/repository';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import type {Placed} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_moverule_newparent': 'NEW {$a} LOSES ITS RULE.',
    'hubv2_moverule_oldparent': 'OLD {$a} LOSES ITS RULE.',
    'hubv2_moved_to': '{$a->name} TO {$a->parent} {$a->position}/{$a->total}',
    'hubv2_moved_totop': '{$a->name} TO TOP {$a->position}/{$a->total}',
    'hubv2_moved_within': '{$a->name} NOW {$a->position}/{$a->total}',
    'hubv2_moved_back': '{$a->name} BACK IN {$a->parent} {$a->position}/{$a->total}',
    'hubv2_movedshort_to': 'TO {$a->parent}, {$a->position}',
    'hubv2_movedshort_totop': 'TO TOP {$a->position}',
    'hubv2_movedshort_within': 'NOW {$a->position}',
    'hubv2_movedshort_back': 'BACK {$a->parent} {$a->position}',
    'hubv2_move_partly': '{$a->name} STOPPED IN {$a->parent} {$a->position}/{$a->total}.',
    'hubv2_move_partlytop': '{$a->name} STOPPED AT TOP {$a->position}/{$a->total}.',
    'hubv2_move_reason': 'WHY: {$a}',
    'hubv2_move_gone': '{$a} GONE, NOTHING CHANGED', 'hubv2_move_goneafter': '{$a} GONE AFTER',
    'hubv2_move_unknown': '{$a} UNKNOWN', 'hubv2_move_elsewhere': '{$a} ELSEWHERE', 'hubv2_move_lost': '{$a} LOST',
    'hubv2_bulk_move_refused': '{$a->name} NOT MOVED: {$a->reason}', 'hubv2_move_not': '{$a} WHERE IT WAS',
    'hubv2_editor_created': '{$a} ADDED', 'hubv2_editor_placeunknown': 'PLACE UNREAD',
} as unknown as Labels;

/**
 * What the server answers of a parent.
 *
 * @param {number} id The parent.
 * @param {string|null} ruletype Its rule.
 * @returns {object} The answer.
 */
const answer = (id: number, ruletype: string | null): NodeAnswer =>
    ({found: true, node: {id, shortname: `C${id}`, ruletype} as unknown as StructureNode});

const ask: MoveAsk = {
    id: 5, from: 1, place: {parent: 2, position: 0, after: null, before: null}, agreed: [], hint: 0, drawn: {from: 0, to: 0},
};

/**
 * Where a competency stands.
 *
 * @param {number} parent The parent.
 * @param {number} index The index.
 * @param {number} total How many there are.
 * @returns {object} The stand.
 */
const at = (parent: number, index: number, total: number) => ({parent, index, total, after: null, before: null});

const placed = {
    node: {id: 5, parentid: 2} as unknown as StructureNode, pathids: [2], parents: [],
    branches: [
        {parent: 1, page: {items: [{id: 9}], total: 1}},
        {parent: 2, page: {items: [{id: 8}, {id: 5}], total: 7}},
    ],
} as unknown as Placed;

/**
 * The words of an outcome.
 *
 * @param {object} outcome The outcome.
 * @param {object} move The move, the plain one when left out.
 * @param {boolean} wrote Whether anything had been sent.
 * @returns {object|null} The words.
 */
const words = (outcome: unknown, move: MoveAsk = ask, wrote: boolean = true) =>
    outcomeWords(labels, move, outcome as MoveOutcome, wrote, (id) => `C${id}`);

describe('the rules a move erases', () => {
    it('are those of the parents that have one, the ones left first, as plain text', () => {
        const rules = rulesLost([answer(1, 'points'), answer(3, null)], answer(2, 'all'));
        expect(rules).toEqual([{id: 1, shortname: 'C1', side: 'old'}, {id: 2, shortname: 'C2', side: 'new'}]);
        expect(ruleNotes(labels, rules)).toEqual(['OLD C1 LOSES ITS RULE.', 'NEW C2 LOSES ITS RULE.']);
        expect(ruleNotes(labels, [{id: 1, shortname: 'A&<b>', side: 'old'}])).toEqual(['OLD A&<b> LOSES ITS RULE.']);
    });

    it('are none at the top level, without a rule, or of a parent that is gone', () => {
        expect(rulesLost([answer(1, null)], null)).toEqual([]);
        expect(rulesLost([{found: false}], {found: false})).toEqual([]);
    });
});

describe('how a move is told', () => {
    it('says the place that was read, short for the eye and whole for the ear', () => {
        expect(words({kind: 'moved', at: at(2, 1, 5)})).toEqual({text: 'TO C2, 2', said: 'C5 TO C2 2/5', failed: false, tail: '2'});
        expect(words({kind: 'moved', at: at(0, 3, 4)})).toEqual({text: 'TO TOP 4', said: 'C5 TO TOP 4/4', failed: false, tail: ''});
        expect(words({kind: 'moved', at: at(1, 0, 4)}, {...ask, place: {...ask.place, parent: 1}}))
            .toEqual({text: 'NOW 1', said: 'C5 NOW 1/4', failed: false, tail: ''});
    });

    it('names who moved too, in parts, for whoever is on another one by then', () => {
        const told = (move: MoveAsk, stands: object) => outcomeWords(labels, move, {kind: 'moved', at: stands} as MoveOutcome, true,
            (id) => `C${id}`, true);
        expect(told(ask, at(2, 1, 5))).toEqual({text: 'C5 TO C2 2/5', said: 'C5 TO C2 2/5', failed: false, whole: true, parts: [
            {text: 'C5', name: true}, {text: ' TO ', name: false}, {text: 'C2', name: true}, {text: ' 2/5', name: false}]});
        expect(told(ask, at(0, 3, 4))?.parts).toEqual([{text: 'C5', name: true}, {text: ' TO TOP 4/4', name: false}]);
        // The same of what an Undo gave back, and of one that was back already.
        const back = {...ask, back: {id: 5, was: at(2, 0, 1), at: at(1, 0, 1)}};
        expect(told(back, at(2, 0, 3))?.parts?.[0]).toEqual({text: 'C5', name: true});
    });

    it('keeps the position apart from the name before it, and has none where the language puts it first', () => {
        const back = {...ask, back: {id: 5, was: at(2, 0, 1), at: at(1, 0, 1)}};
        expect(words({kind: 'moved', at: at(2, 0, 3)}, back)).toMatchObject({text: 'BACK C2 1', tail: '1'});
        const other = {...labels, 'hubv2_movedshort_to': '{$a->position} IN {$a->parent}'} as Labels;
        expect(outcomeWords(other, ask, {kind: 'moved', at: at(2, 1, 5)} as MoveOutcome, true, (id) => `C${id}`))
            .toMatchObject({text: '2 IN C2', tail: ''});
    });

    it('ends no sentence in the place of a reason there is not', () => {
        expect(words({kind: 'not', reason: '', placed: null})?.said).toBe('C5 WHERE IT WAS');
    });

    it('says first that a competency just created exists, by the name that was typed', () => {
        const created = {...ask, id: 77, created: 'New'};
        expect(words({kind: 'moved', at: at(2, 0, 3)}, created)).toEqual({text: 'New ADDED', said: 'New ADDED', failed: false});
        expect(words({kind: 'not', reason: '', placed: {...placed, node: {id: 5, parentid: 2}}}, created))
            .toEqual({text: 'New ADDED New STOPPED IN C2 2/7.', said: 'New ADDED New STOPPED IN C2 2/7.', failed: true});
        expect(words({kind: 'unknown', flight: {}, reason: ''}, created)?.said).toBe('New ADDED PLACE UNREAD');
    });

    it('says of an Undo that it is back', () => {
        const back = {...ask, back: {id: 5, was: at(2, 0, 1), at: at(1, 0, 1)}};
        expect(words({kind: 'moved', at: at(2, 0, 3)}, back)?.said).toBe('C5 BACK IN C2 1/3');
        // Somebody put it back already: that is said too, from what was read.
        expect(words({kind: 'same', placed}, back)?.said).toBe('C5 BACK IN C2 2/7');
    });

    it('says where one that did not arrive is, with the reason when there is one, and stays', () => {
        expect(words({kind: 'partly', at: at(2, 4, 5), reason: 'no.'}))
            .toEqual({text: 'C5 STOPPED IN C2 5/5. WHY: no.', said: 'C5 STOPPED IN C2 5/5. WHY: no.', failed: true});
        expect(words({kind: 'partly', at: at(0, 4, 5), reason: ''})?.said).toBe('C5 STOPPED AT TOP 5/5.');
        expect(words({kind: 'not', reason: 'no.', placed: null})?.said).toBe('"C5" NOT MOVED: no.');
        expect(words({kind: 'unknown', flight: {} as Flight, reason: ''})?.said).toBe('C5 UNKNOWN');
    });

    it('names what is missing, and says that nothing was changed only when nothing was', () => {
        expect(words({kind: 'gone', what: 'competency', remove: []}, ask, false)?.said).toBe('C5 GONE, NOTHING CHANGED');
        expect(words({kind: 'gone', what: 'parent', remove: []}, ask, false)?.said).toBe('C2 GONE, NOTHING CHANGED');
        expect(words({kind: 'gone', what: 'competency', remove: []}, ask, true)?.said).toBe('C5 GONE AFTER');
    });

    it('says nothing of a question, of a page that was left, or of a place it was in already', () => {
        expect(words({kind: 'ask', rules: []})).toBeNull();
        expect(words({kind: 'cancelled', flight: null})).toBeNull();
        expect(words({kind: 'same', placed})).toBeNull();
    });

    it('finds the place in the branch of the parent it has', () => {
        expect(standOf(placed)).toEqual({parent: 2, index: 1, total: 7});
        expect(standOf({...placed, branches: placed.branches.slice(0, 1)})).toBeNull();
    });
});
