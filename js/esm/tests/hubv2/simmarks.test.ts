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
 * Tests for what a card, a row and the legend show while a rule is simulated, in the words that are shipped.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {MARK_CLASSES, marksRule, rowMark} from '../../src/hubv2/lenses';
import type {ItemMark} from '../../src/hubv2/lenses';
import {flowsUp, signOf, simEntries, simLooks, simMarks} from '../../src/hubv2/simmarks';
import {lookupIn, simulate} from '../../src/hubv2/simulation';
import type {Simulation} from '../../src/hubv2/simulation';
import {ROOT} from '../../src/hubv2/tree';
import type {ScaleValue, StructureNode} from '../../src/hubv2/types';
import {shipped} from './shipped';
import {HOUSE, OUTCOME, every, planted, points, scaleOf} from './simplant';

type Rules = Record<number, Partial<StructureNode>>;
const en = shipped('en');
const ALL = [1, 2, 3, 11, 12, 13];
const FIVE = points(5, [[11, 3, 1], [12, 2, 0], [13, 3, 0]]);

/**
 * What follows from some marks, and what each competency of planted() shows.
 *
 * @param {object} rules The rules.
 * @param {Array} marks The marks.
 * @param {Array} scale The structure's scale.
 * @returns {object} The simulation, and the marks by competency.
 */
const shown = (rules: Rules, marks: number[], scale: ScaleValue[] = scaleOf()): {sim: Simulation, of: (id: number) => ItemMark} => {
    const tree = planted(rules);
    const sim = simulate(marks, lookupIn(tree, null, scale));
    const all = simMarks({labels: en, nameOf: (id) => tree.nodes[id]?.shortname ?? '',
        parentOf: (id) => tree.nodes[id]?.parentid || null}, sim, ALL);
    return {sim, of: (id) => all.get(id) as ItemMark};
};

describe('the line of a card', () => {
    it.each<[string, Partial<StructureNode>, number[], ScaleValue[], string, string]>([
        ['waits for children', every(), [11], scaleOf(), '1 of 3 children', '1/3'],
        ['waits for points', FIVE, [11], scaleOf(), '3 of 5 points so far', '3/5 pt'],
        ['lacks a required child', FIVE, [12, 13], scaleOf(), 'Required one missing · 5 of 5 points', '5/5 pt'],
        ['completes', FIVE, [11, 12], scaleOf(), 'Completes · 5 of 5 points', '5/5 pt'],
        ['asks for a review', every(OUTCOME.recommend), [11, 12, 13], scaleOf(), 'Asks for a review · 3 of 3 children', '3/3'],
        ['leaves an evidence', every(OUTCOME.evidence), [11, 12, 13], scaleOf(), 'Only adds evidence · 3 of 3 children', '3/3'],
        ['gives a value that is not proficient', every(), [11, 12, 13], scaleOf('In progress', false),
            'Gives “In progress” · 3 of 3 children', '3/3'],
        ['does nothing', every(OUTCOME.none), [11], scaleOf(), 'Does nothing · 1 of 3 children', '1/3'],
        ['can never fire', points(9, [[11, 1, 0], [12, 1, 0]]), [11], scaleOf(), 'Can never fire · 1 of 9 points', '1/9 pt'],
        ['cannot be told of', HOUSE, [11], scaleOf(), 'Cannot be simulated', ''],
        ['is over one the person marked', every(), [2, 11], scaleOf(), 'Marked by you · rule: 1 of 3 children', '1/3'],
    ])('says first what is not to be cut, and a row keeps the numbers: %s', (what, rule, marks, scale, line, kept) => {
        const {of} = shown({'2': rule}, marks, scale);
        expect([of(2).line, rowMark(of(2).meta).kept]).toEqual([line, kept]);
        expect(marksRule(of(2))).toBe(true);
    });

    it('has after that what it gives its parent, and that alone where it has no rule', () => {
        const {of} = shown({'1': points(3, [[2, 2, 0], [3, 1, 1]]), '2': every()}, [11]);
        expect([of(2).line, of(2).full, of(3).line]).toEqual(
            ['1 of 3 children · gives 2', '1 of 3 children · 2 points', '1 point · required']);
        expect([of(11).line, marksRule(of(11))]).toEqual(['Counts for the rule', false]);
        // One that no rule counts has the line it has at rest.
        expect([of(1).line, shown({}, [3]).of(3).line]).toEqual(['0 of 3 points so far', '']);
    });
});

describe('the sign and the look', () => {
    it('are of what is marked, of what its rule completes, of where the chain stops, and of who can be marked', () => {
        const {sim, of} = shown({'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13]);
        const told = [11, 2, 1].map((id) => [of(id).meta?.sign, signOf(sim, id), of(id).className]);
        expect(told).toEqual([['marked', 'marked', MARK_CLASSES.done], ['byrule', 'byrule', MARK_CLASSES.done],
            ['stops', 'stops', MARK_CLASSES.stops]]);
        const waits = shown({'1': every(), '2': FIVE}, [12, 13]);
        expect([2, 1, 3, 11].map((id) => [waits.of(id).meta?.sign, waits.of(id).className])).toEqual([
            ['lacks', MARK_CLASSES.ruled], ['open', MARK_CLASSES.ruled], ['open', MARK_CLASSES.counted],
            ['open', MARK_CLASSES.counted]]);
        // Anybody can be marked, whom no rule counts too; and one whose rule can never fire keeps the lens's warning.
        expect([shown({}, []).of(3).meta?.sign, shown({}, []).of(3).className]).toEqual(['open', MARK_CLASSES.quiet]);
        expect(shown({'2': points(9, [[11, 1, 0]])}, [11]).of(2).className).toBe(MARK_CLASSES.cannotfire);
    });

    it('tell no stop where nothing is done yet, though the rule does nothing whatever comes', () => {
        const rules = {'2': every(OUTCOME.none)};
        const told = (marks: number[]): (string | undefined)[] => {
            const {sim, of} = shown(rules, marks);
            return [of(2).meta?.sign, signOf(sim, 2), of(2).className];
        };
        expect([told([]), told([11])]).toEqual([['open', 'open', MARK_CLASSES.ruled], ['stops', 'stops', MARK_CLASSES.stops]]);
    });

    it('tell no stop at one the person marked, where the chain goes on', () => {
        const {of, sim} = shown({'1': every(), '2': every(OUTCOME.recommend)}, [2, 11, 12, 13]);
        expect([of(2).meta?.sign, signOf(sim, 2), of(2).className]).toEqual(['marked', 'marked', MARK_CLASSES.done]);
    });
});

describe('an item\'s name', () => {
    it('has the state first, then the numbers, then what it gives', () => {
        const rules = {'1': points(2, [[2, 2, 0], [3, 1, 1]]), '2': every(OUTCOME.recommend)};
        const {of} = shown(rules, [11, 12, 13]);
        expect(of(2).said).toBe('the chain stops here, Asks for a review, 3 of 3 children, 2 points in the rule of G');
        expect(of(11).said).toBe('Marked, counts for the rule of P');
        expect(of(3).said).toBe('1 point · required in the rule of G');
        expect(shown(rules, [2, 11]).of(2).said).toBe('Marked, rule: 1 of 3 children, 2 points in the rule of G');
        expect(shown({'2': every()}, [11, 12, 13]).of(2).said).toBe('Completed by its rule, 3 of 3 children');
    });
});

describe('the lines and the legend', () => {
    it('lead on from what is done to a parent whose rule counts it, and from nobody else', () => {
        const {sim} = shown({'1': points(1, [[3, 1, 0]]), '2': every()}, [3, 11, 12, 13]);
        expect(ALL.map((id) => flowsUp(sim, id))).toEqual([false, false, true, true, true, true]);
        // Done all the same: its parent's rule leaves it out.
        expect(sim.isDone(2)).toBe(true);
        expect(flowsUp(shown({'2': every()}, [11]).sim, 12)).toBe(false);
    });

    it('count what is marked, what a rule completes and where the chain stops, and what warns while there is any', () => {
        const counts = (rules: Rules, marks: number[], never: number = 0) => simEntries(en, shown(rules, marks).sim, never)
            .map(({sign, label, count, swatch}) => [sign, label, count, swatch]);
        expect(counts({'1': every(OUTCOME.recommend), '2': every()}, [3, 11, 12, 13])).toEqual([
            ['marked', 'Marked as proficient', 4, ''], ['byrule', 'Completed by their rule', 1, ''],
            ['stops', 'The chain stops there', 1, '']]);
        expect(counts({'2': every(OUTCOME.none)}, []).map(([, , count]) => count)).toEqual([0, 0, 0]);
        expect(counts({'2': FIVE}, [12, 13], 2).slice(3)).toEqual([['lacks', 'Required one missing', 1, ''],
            [undefined, 'Can never fire', 2, MARK_CLASSES.cannotfire]]);
        // Whoever is marked over it lacks nobody, and the card says so.
        expect(counts({'2': FIVE}, [2, 12, 13])).toHaveLength(3);
    });
});

describe('what a press does', () => {
    it('is told of each item, by one object for all that look the same', () => {
        const look = simLooks(en, shown({'2': every()}, [11, 12, 13]).sim);
        expect([11, 2, 3, ROOT].map((id) => [look(id).look, look(id).words, look(id).part])).toEqual([
            ['told', 'Press to take the mark off', undefined], ['told', 'Its rule completes it already', undefined],
            ['open', 'Press to mark as proficient', undefined], ['refused', 'Only competencies can be marked', undefined]]);
        expect(look(11)).toBe(look(12));
    });
});
