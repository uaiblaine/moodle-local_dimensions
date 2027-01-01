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
 * Tests for what each act does to the marks of a simulation, and for how it and the mode that links two give place to each other.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {pressStep} from '../../src/hubv2/linkmode';
import type {LinkFacts, LinkMode, PressAct, PressMode} from '../../src/hubv2/linkmode';
import {simBegun, unmarkedFor} from '../../src/hubv2/simmode';
import type {Simulating} from '../../src/hubv2/simmode';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT} from '../../src/hubv2/tree';

/** The rules complete 9 once 1 is marked, and nobody else. */
const FACTS: LinkFacts = {may: true, moving: () => false, related: () => false, parentOf: () => ROOT, inside: () => false,
    completed: (id, marks) => id === 9 && marks.includes(1)};
const READER: LinkFacts = {...FACTS, may: false};
const ON: Simulating = {kind: 'simulate', marks: [1, 2], last: {id: 2, on: true}};
const RELATING: LinkMode = {kind: 'relate', first: 1};

/**
 * The marks after some acts.
 *
 * @param {Array} acts The acts.
 * @param {object} facts What the mode asks.
 * @returns {Array|null} The marks, null once it is over.
 */
const after = (acts: PressAct[], facts: LinkFacts = FACTS): readonly number[] | null => {
    const mode = acts.reduce((now: PressMode, act) => pressStep(now, act, facts).mode, null);
    return mode?.kind === 'simulate' ? mode.marks : null;
};

describe('a press', () => {
    it('marks any competency, and takes the mark off again', () => {
        const acts: PressAct[] = [{act: 'simulate', marks: []}, {act: 'press', id: 1}, {act: 'press', id: 2}];
        expect(after(acts)).toEqual([1, 2]);
        expect(after([...acts, {act: 'press', id: 1}])).toEqual([2]);
        expect(pressStep(ON, {act: 'press', id: 3}, FACTS)).toEqual(
            {mode: {...ON, marks: [1, 2, 3], last: {id: 3, on: true}}, does: {does: 'marked', mark: {id: 3, on: true}}});
        expect(pressStep(ON, {act: 'press', id: 1}, FACTS).does).toEqual({does: 'marked', mark: {id: 1, on: false}});
    });

    it('is another one each time, also of the same competency', () => {
        const first = pressStep(ON, {act: 'press', id: 3}, FACTS).mode as Simulating;
        const second = pressStep(first, {act: 'press', id: 3}, FACTS).mode;
        const third = pressStep(second, {act: 'press', id: 3}, FACTS).mode as Simulating;
        expect(third.last).toEqual(first.last);
        expect(third.last).not.toBe(first.last);
    });

    it('marks nobody its rule completes at that moment, and says why; one that is marked is another matter', () => {
        expect(pressStep(ON, {act: 'press', id: 9}, FACTS)).toEqual({mode: ON, does: {does: 'unmarked', why: 'already', id: 9}});
        // The controls: once what completes it is not marked any more, and with its own mark there.
        expect(after([{act: 'simulate', marks: [2]}, {act: 'press', id: 9}])).toEqual([2, 9]);
        expect(after([{act: 'simulate', marks: [1, 9]}, {act: 'press', id: 9}])).toEqual([1]);
    });

    it('marks no structure', () => {
        expect(pressStep(ON, {act: 'press', id: ROOT}, FACTS)).toEqual(
            {mode: ON, does: {does: 'unmarked', why: 'structure', id: ROOT}});
        const labels = {'hubv2_sim_structure': 'NO', 'hubv2_sim_already': 'DONE'} as unknown as Labels;
        expect([unmarkedFor(labels, 'structure', 'S'), unmarkedFor(labels, 'already', 'C')]).toEqual(['NO', 'DONE']);
    });
});

describe('the mode', () => {
    it('is a reader\'s too, who relates nobody and is not thrown out of it by trying', () => {
        expect(after([{act: 'simulate', marks: []}, {act: 'press', id: 1}], READER)).toEqual([1]);
        expect(pressStep(ON, {act: 'begin', kind: 'relate', first: null}, READER)).toEqual({mode: ON, does: null});
        expect(pressStep(null, {act: 'begin', kind: 'relate', first: null}, READER)).toEqual({mode: null, does: null});
        // The control: who manages the structure goes from the one to the other.
        expect(pressStep(ON, {act: 'begin', kind: 'relate', first: null}, FACTS)).toEqual(
            {mode: {kind: 'relate', first: null}, does: {does: 'begun', first: null}});
    });

    it('takes the place of the one that links two, with the marks there were', () => {
        expect(pressStep(RELATING, {act: 'simulate', marks: [4]}, FACTS)).toEqual(simBegun([4]));
        expect(pressStep(ON, {act: 'simulate', marks: [4]}, FACTS)).toEqual({mode: ON, does: null});
    });

    it('ends by an Escape whatever is marked, and by its end', () => {
        (['back', 'end'] as const).forEach((act) =>
            expect(pressStep(ON, {act}, FACTS)).toEqual({mode: null, does: {does: 'simulated'}}));
    });

    it('has nothing of what links two', () => {
        const acts: PressAct[] = [{act: 'kind', kind: 'parent'}, {act: 'another'}, {act: 'draw', id: 1}, {act: 'drop', id: 2},
            {act: 'giveup'}, {act: 'search'}, {act: 'hit', id: 1}, {act: 'closed'}, {act: 'placed', id: 1}, {act: 'pick', id: 1},
            {act: 'undone', pair: [1, 2]}, {act: 'left'}];
        acts.forEach((act) => expect([act, pressStep(ON, act, FACTS)]).toEqual([act, {mode: ON, does: null}]));
        expect(pressStep(RELATING, {act: 'clear'}, FACTS)).toEqual({mode: RELATING, does: null});
    });
});

describe('the marks', () => {
    it('are all taken off at once, and nothing is told where there are none', () => {
        const none = {...ON, marks: [], last: null};
        expect(pressStep(ON, {act: 'clear'}, FACTS)).toEqual({mode: none, does: {does: 'cleared'}});
        expect(pressStep(none, {act: 'clear'}, FACTS)).toEqual({mode: none, does: null});
    });

    it('go with their competency, and with the last of them that anything was pressed', () => {
        expect(pressStep(ON, {act: 'gone', ids: [2, 7]}, FACTS).mode).toEqual({...ON, marks: [1]});
        expect(pressStep(ON, {act: 'gone', ids: [1, 2]}, FACTS).mode).toEqual({...ON, marks: [], last: null});
        expect(pressStep(ON, {act: 'gone', ids: [1]}, FACTS).mode).toEqual({...ON, marks: [2]});
        expect(pressStep(ON, {act: 'gone', ids: [7]}, FACTS).mode).toBe(ON);
    });
});
