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
 * Tests for what a simulation says, in both languages the plugin ships: what is drawn, with the result first and the names apart,
 * and what is heard, which goes up the whole chain.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {follow, lookupIn, simulate} from '../../src/hubv2/simulation';
import {briefOf, drawnOf, heardOf, hintWords, itsWords, keptWords, plain, plainAll, resultOf} from '../../src/hubv2/simwords';
import type {Result} from '../../src/hubv2/simwords';
import type {Standing} from '../../src/hubv2/simulation';
import type {ScaleValue, StructureNode} from '../../src/hubv2/types';
import {shipped} from './shipped';
import {HOUSE, OUTCOME, every, planted, points, scaleOf} from './simplant';

const [en, pt] = [shipped('en'), shipped('pt_br')];

/**
 * What the last of some presses led to.
 *
 * @param {object} rules The rules of planted().
 * @param {Array} marks The marks, the last one pressed last.
 * @param {number} off One whose mark was taken off instead, after them.
 * @param {Array} scale The structure's scale.
 * @returns {object} The result, and what a competency is called.
 */
const lead = (rules: Record<number, Partial<StructureNode>>, marks: number[], off: number | null = null,
    scale: ScaleValue[] = scaleOf()): {result: Result, nameOf: (id: number) => string} => {
    const tree = planted(rules);
    const at = lookupIn(tree, null, scale);
    const sim = simulate(marks, at);
    const mark = off === null ? {id: marks[marks.length - 1], on: true} : {id: off, on: false};
    return {result: resultOf(mark, sim, follow(sim, mark.id, at)), nameOf: (id) => tree.nodes[id]?.shortname ?? ''};
};
type Given = Parameters<typeof lead>;
const drawn = (...given: Given): string => {
    const {result, nameOf} = lead(...given);
    return plainAll(drawnOf(en, result, nameOf));
};
const heard = (...given: Given): string => {
    const {result, nameOf} = lead(...given);
    return heardOf(en, result, nameOf);
};
const FIVE = points(5, [[11, 3, 1], [12, 2, 0], [13, 3, 0]]);

describe('what is drawn', () => {
    it('is how far the rule above is, while that waits', () => {
        expect(drawn({'2': every()}, [11])).toBe('“P”: 1 of 3 children so far.');
        expect(drawn({'2': FIVE}, [11])).toBe('“P”: 3 of 5 points so far.');
        expect(drawn({'2': every()}, [12], 11)).toBe('“P”: 1 of 3 children so far.');
        expect(drawn({'1': points(1, [[3, 1, 0]], OUTCOME.evidence), '2': every()}, [3])).toBe(
            'Stops at “G”: its rule only adds evidence (1 of 1 point).');
    });

    it('names the required child that is all there is to wait for, or says how many', () => {
        expect(drawn({'2': FIVE}, [12, 13])).toBe('“P”: 5 of 5 points, but “A” is required.');
        expect(drawn({'2': points(2, [[11, 1, 1], [12, 1, 1], [13, 2, 0]])}, [13])).toBe(
            '“P”: 2 of 2 points, but 2 required children are missing.');
        const {result} = lead({'2': FIVE}, [12, 13]);
        expect(plainAll(drawnOf(en, result, (id) => (id === 2 ? 'P' : '')))).toBe(
            '“P”: 5 of 5 points, but a required child is missing.');
    });

    it('has what is completed first, and then what waits above it', () => {
        expect(drawn({'1': every(), '2': every()}, [11, 12, 13])).toBe(
            'Completes “P” (3 of 3 children). “G”: 1 of 2 children so far.');
        expect(drawn({'1': every(), '2': every()}, [3, 11, 12, 13])).toBe('Completes “G” and 1 more below it.');
        expect(drawn({'2': every()}, [11, 12, 13])).toBe('Completes “P” (3 of 3 children). “G” has no rule: nothing follows.');
        expect(drawn({'1': points(1, [[3, 1, 0]]), '2': every()}, [11, 12, 13])).toBe(
            'Completes “P” (3 of 3 children). The rule of “G” does not count “P”.');
    });

    it.each<[string, Partial<StructureNode>, ScaleValue[], string]>([
        ['a review', every(OUTCOME.recommend), scaleOf(), 'asks for a review (3 of 3 children)'],
        ['an evidence', every(OUTCOME.evidence), scaleOf(), 'only adds evidence (3 of 3 children)'],
        ['nothing', every(OUTCOME.none), scaleOf(), 'is set to do nothing'],
        ['a value that is not proficient, by its name', every(), scaleOf('In progress', false),
            'gives “In progress”, which is not proficient (3 of 3 children)'],
        ['another plugin\'s rule', HOUSE, scaleOf(), 'is of another plugin, and what it gives is not known here'],
        ['a scale nobody told of', every(), [], 'gives a value that is not known here'],
    ])('has where the chain stops first, and why: %s', (why, rule, scale, does) => {
        expect(drawn({'1': every(), '2': rule}, [11, 12, 13], null, scale)).toBe(`Stops at “P”: its rule ${does}.`);
    });

    it('has the stop before what is completed below it', () => {
        expect(drawn({'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13])).toBe(
            'Stops at “G”: its rule asks for a review (2 of 2 children). Completes “P” (3 of 3 children).');
    });

    it('says that a rule can never be met', () => {
        expect(drawn({'2': points(9, [[11, 1, 0], [12, 1, 0]])}, [11])).toBe('The rule of “P” can never be met (1 of 9 points).');
    });

    it('never says that a chain stops at somebody who is marked, nor that their rule completes them, and ends there', () => {
        [every(), every(OUTCOME.recommend), every(OUTCOME.evidence), every(OUTCOME.none), HOUSE].forEach((rule) => {
            const words = [drawn({'1': every(), '2': rule}, [2, 11, 12, 13]), heard({'1': every(), '2': rule}, [2, 11, 12, 13])];
            words.forEach((said) => {
                expect(said).toContain('“P” is marked already; its rule ');
                expect(said).not.toMatch(/Stops at|completes it|Completes/);
            });
            expect(words[0]).not.toContain('“G”');
            expect(words[1]).toContain('“G”: 1 of 2 children so far.');
        });
        expect(drawn({'1': every()}, [2, 11])).toBe('“P” is marked already.');
        expect(drawn({'1': every(), '2': every()}, [2, 11])).toBe('“P” is marked already; its rule has 1 of 3 children.');
    });

    it('tells of the rule of whoever is marked over it, which the mark hides', () => {
        expect(drawn({'1': every(), '2': FIVE}, [11, 2])).toBe(
            '“G”: 1 of 2 children so far. “P” itself: its rule has 3 of 5 points.');
        expect(drawn({'1': every(), '2': FIVE}, [12, 13, 2])).toContain('its rule has 5 of 5 points, but “A” is required.');
        expect(drawn({'1': every()}, [1])).toBe(
            '“G” is at the top level: nothing follows. “G” itself: its rule has 0 of 2 children.');
        expect(drawn({'1': every(), '2': every()}, [11, 12, 13], 2)).toContain(
            '“P” itself: its rule completes it (3 of 3 children).');
    });

    it('has every name as a part of its own, markup and all', () => {
        const {result} = lead({'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13]);
        const words = drawnOf(en, result, (id) => `<b>${id}</b> {$a->does}`);
        // Its quotes told apart, which a place that cuts it leaves out; the text has them. And each sentence apart.
        expect(words.map((sentence) => sentence.filter(({name}) => name).map(({text, quotes}) => [text, quotes]))).toEqual(
            [[['<b>1</b> {$a->does}', ['“', '”']]], [['<b>2</b> {$a->does}', ['“', '”']]]]);
        expect(plainAll(words)).toContain('Completes “<b>2</b> {$a->does}” (3');
        expect(words.flat().filter(({name}) => !name).map(({text}) => text).join('|')).not.toMatch(/<b>|\{\$a|[“”]/);
    });
});

describe('what is drawn where there is little room', () => {
    const brief = (...given: Given): string => {
        const {result, nameOf} = lead(...given);
        return plain(briefOf(en, result, nameOf));
    };

    it.each<[string, Given, string]>([
        ['a stop, over what is completed below it', [{'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13]],
            'Asks for a review (2 of 2 children) · “G”'],
        ['what is completed, over what waits above it', [{'1': every(), '2': every()}, [11, 12, 13]],
            'Completes (3 of 3 children) · “P”'],
        ['how far it is', [{'2': every()}, [11]], '1 of 3 children so far · “P”'],
        ['that a required one is missing', [{'2': FIVE}, [12, 13]], 'Required one missing (5 of 5 points) · “P”'],
        ['a rule that does nothing', [{'2': every(OUTCOME.none)}, [11]], 'Does nothing · “P”'],
        ['one who was marked before over a rule that is not met', [{'2': every()}, [2, 11]], '1 of 3 children so far · “P”'],
        ['one who is marked without a rule', [{}, [2, 11]], 'Marked by you · “P”'],
        ['one without a rule', [{}, [11]], 'No rule: nothing follows · “P”'],
        ['one whose rule does not count it', [{'1': points(1, [[3, 1, 0]])}, [2]], 'Not counted by the rule · “G”'],
        ['the top level', [{}, [1]], 'Top level: nothing follows · “G”'],
    ])('is the result first and whose it is last: %s', (what, given, words) => {
        expect(brief(...given)).toBe(words);
    });

    it('has what stands before the name go with it, where a place has no room for that', () => {
        const {result, nameOf} = lead({'2': every()}, [11]);
        expect(briefOf(en, result, nameOf)).toEqual([{text: '1 of 3 children so far', name: false},
            {text: 'P', name: true, quotes: ['“', '”'], before: ' · '}]);
    });
});

describe('what is heard', () => {
    it('begins with the mark, and has every parent the chain reaches', () => {
        expect(heard({'1': every(), '2': every()}, [3, 11, 12, 13])).toBe(
            '“C” is marked. Completes “P” (3 of 3 children). Completes “G” (2 of 2 children).');
        expect(heard({'1': every(), '2': every()}, [12], 11)).toBe('“A” is no longer marked. “P”: 1 of 3 children so far.');
        expect(heard({}, [1])).toBe('“G” is marked. “G” is at the top level: nothing follows.');
        expect(heard({}, [11])).toBe('“A” is marked. “P” has no rule: nothing follows.');
        expect(heard({'1': every(OUTCOME.recommend), '2': every()}, [2])).toBe(
            '“P” is marked. “P” itself: its rule has 0 of 3 children. “G”: 1 of 2 children so far.');
    });
});

describe('what is said before anything is pressed', () => {
    it('is what to do, by the keys or not, and whose children to mark', () => {
        expect([null, 'P'].flatMap((name) => [false, true].map((keys) => plain(hintWords(en, name, keys))))).toEqual([
            'Press the competencies to mark as proficient', 'The arrows choose and Enter marks as proficient. Esc leaves.',
            'Press the children of “P” to mark them as proficient',
            'Choose a child of “P” with the arrows; Enter marks it. Esc leaves.',
        ]);
    });

    it('is how many marks are back, and how many of a branch that is not read', () => {
        expect([[3, 3], [1, 1], [3, 2], [2, 0]].map(([all, there]) => plain(keptWords(en, all, there)))).toEqual([
            '3 marks are back.', '1 mark is back.', '2 marks are back. 1 mark counts once its branch is opened.',
            '2 marks count once their branch is opened.',
        ]);
    });
});

describe('in Portuguese', () => {
    it('no placeholder is left, and a chain ends rather than "para"', () => {
        const cases: Given[] = [[{'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13]],
        [{'1': every(), '2': FIVE}, [12, 13]],
            [{'1': every(), '2': HOUSE}, [11]], [{'1': every(), '2': every()}, [2, 11], 12], [{}, [1]], [{}, [11]],
            [{'2': points(9, [[11, 1, 0]])}, [11]], [{'1': points(1, [[3, 1, 0]]), '2': every()}, [11, 12, 13]]];
        const all = cases.flatMap((given) => {
            const {result, nameOf} = lead(...given);
            return [plainAll(drawnOf(pt, result, nameOf)), heardOf(pt, result, nameOf), plain(briefOf(pt, result, nameOf))];
        });
        expect(all.filter((words) => /\{\$a|undefined| para ali| {2}/.test(words) || words === '')).toEqual([]);
        expect(all[0]).toBe('Termina em “G”: a regra dela pede uma revisão (2 de 2 filhas). Conclui “P” (3 de 3 filhas).');
    });

    it('has every string of a simulation in both languages, with the same placeholders', () => {
        const keys = Object.keys(en).filter((key) => key.startsWith('hubv2_sim'));
        const held = (words: string): string[] => (words.match(/\{\$a(->\w+)?\}/g) ?? []).sort();
        expect(keys.length).toBeGreaterThan(40);
        keys.forEach((key) => expect([key, held(pt[key])]).toEqual([key, held(en[key])]));
    });
});


describe('what is said of one rule beside its competency', () => {
    const its = (rule: Partial<StructureNode>, marks: number[], labels = en, name = (id: number): string => `C${id}`): string => {
        const sim = simulate(marks, lookupIn(planted({'2': rule}), null, scaleOf()));
        return plain(itsWords(labels, sim.standingOf(2) as Standing, name));
    };

    it('names the required ones that are missing where nothing else does, once each', () => {
        expect(its(FIVE, [12])).toBe('Its rule has 2 of 5 points. Still required: “C11”.');
        expect(its(FIVE, [12, 13])).toBe('Its rule has 5 of 5 points, but “C11” is required.');
        expect(its(points(2, [[11, 1, 1], [12, 1, 1], [13, 2, 0]]), [13])).toBe(
            'Its rule has 2 of 2 points, but 2 required children are missing. Still required: “C11”, “C12”.');
        // Not some of them as if they were all.
        expect(its(points(2, [[11, 1, 1], [12, 1, 1], [13, 2, 0]]), [13], en, (id) => (id === 11 ? 'A' : '')))
            .not.toContain('Still');
        expect(its(FIVE, [12], pt)).toBe('A regra dela tem 2 de 5 pontos. Ainda falta o que é obrigatório: “C11”.');
    });

    it('says of another plugin\'s rule that does not complete that it completes nothing, met or not', () => {
        expect(its({...HOUSE, ruleoutcome: OUTCOME.recommend}, [11])).toBe(
            'Its rule is of another plugin: whether it is met is not known here, and it completes nothing.');
        expect(its(HOUSE, [11])).toBe('Its rule is of another plugin, and what it gives is not known here.');
    });
});
