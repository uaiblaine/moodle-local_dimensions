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
 * Tests for what follows from the competencies marked as proficient. The cases are the table
 * tests/fixtures/core_simulation_cases.json, which core_simulation_facts_test.php runs through core.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsIndex} from '../../src/hubv2/insights';
import {follow, keepMarks, lookupIn, neverMet, simulate} from '../../src/hubv2/simulation';
import type {Lookup, Simulation} from '../../src/hubv2/simulation';
import {ROOT, createTree, forgetBranch, insertChildren, removeNode, replaceNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {InsightRule, Insights, ScaleValue, StructureNode} from '../../src/hubv2/types';
import {ALL, pointsRule} from './fakerule';

/** A rule of the table: its kind, what it does, and for points how many are needed and what each child gives. */
type Rule = [string, string, number?, Record<string, [number, number]>?];

/** A case of the table. */
type Case = {
    name: string, framework?: string, own?: Record<string, string>, tree: Record<string, string[]>, rules: Record<string, Rule>,
    marks: string[], then: Record<string, string | null>, missing?: Record<string, string[]>, follows: string[], waiting: string[],
    says?: Record<string, string[]>,
};

const CASES: Case[] = JSON.parse(readFileSync(join(__dirname, '../../../../tests/fixtures/core_simulation_cases.json'), 'utf8'));
const LETTERS = ['T', 'G', 'P', 'Q', 'A', 'B', 'C'];
const OUTCOMES = ['none', 'evidence', 'complete', 'recommend'];
const HOUSE = 'local_house\\competency_rule_house';

/**
 * The id of a letter of the table.
 *
 * @param {string} letter The letter.
 * @returns {number} The id.
 */
const idOf = (letter: string): number => LETTERS.indexOf(letter) + 1;

/**
 * The letters of ids, sorted.
 *
 * @param {Iterable} ids The ids.
 * @returns {Array} The letters.
 */
const lettersOf = (ids: Iterable<number>): string[] => [...ids].map((id) => LETTERS[id - 1]).sort();

/**
 * A scale of three values, the last two proficient.
 *
 * @param {string|undefined} kind Whether the default one is not (`weak`).
 * @returns {Array} The values.
 */
const scale = (kind?: string): ScaleValue[] => ['Not yet', 'Competent', 'Excellent'].map((name, at) =>
    ({id: at + 1, name, isdefault: at === (kind === 'weak' ? 0 : 1), proficient: at > 0}));

/**
 * A competency as the server tells it.
 *
 * @param {number} id The id.
 * @param {number} parentid The parent.
 * @param {object} over What it has otherwise.
 * @returns {object} The competency.
 */
const node = (id: number, parentid: number = ROOT, over: Partial<StructureNode> = {}): StructureNode => ({
    id, parentid, shortname: LETTERS[id - 1] ?? `C${id}`, idnumber: `ID${id}`, taxonomy: 'Competency', scale: '', scalevalues: [],
    description: '', coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren: false, childcount: 0,
    canmanage: true, ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '',
    textcolor: '', ...over,
});

/**
 * The insights with some rules.
 *
 * @param {Array} rules The rules.
 * @returns {object} The index.
 */
const insights = (rules: InsightRule[]): InsightsIndex => indexInsights({
    frameworkid: 1, exact: true, usagelevel: 'none', usage: [], rules, relations: [], pairs: [], checks: [], branches: [],
    summary: {competencies: 7, maxdepth: 3, withrule: rules.length, relations: 0, findings: 0},
} as Insights);

/**
 * A structure read whole.
 *
 * @param {Array} nodes Its competencies, a parent before its children.
 * @returns {object} The tree.
 */
const treeOf = (nodes: StructureNode[]): Tree => {
    const under = Map.groupBy(nodes, ({parentid}) => parentid);
    const roots = under.get(ROOT) ?? [];
    return [...under].filter(([parent]) => parent !== ROOT)
        .reduce((tree, [parent, items]) => insertChildren(tree, parent, {items, total: items.length}),
            createTree({items: roots, total: roots.length}));
};

/**
 * A case's structure as the workspace has it, its rules told by the competencies themselves or by the insights.
 *
 * @param {object} one The case.
 * @param {boolean} byinsights Whether the insights tell them, the competencies having none.
 * @returns {Function} Looks a competency up.
 */
const plant = (one: Case, byinsights: boolean): Lookup => {
    const parents = new Map(Object.entries(one.tree).flatMap(([parent, children]) => children.map((child) => [child, parent])));
    const letters = LETTERS.filter((letter) => parents.has(letter) || one.tree[letter]);
    const told: InsightRule[] = [];
    const nodes = letters.map((letter) => {
        const childcount = one.tree[letter]?.length ?? 0;
        const over: Partial<StructureNode> = {childcount, haschildren: childcount > 0,
            scalevalues: one.own?.[letter] ? scale(one.own[letter]) : []};
        const [kind, outcome, required = 0, listed = {}] = one.rules[letter] ?? [];
        if (kind && outcome) {
            const children = Object.entries(listed).map(([child, [points, isrequired]]) =>
                ({id: idOf(child), points, required: isrequired === 1}));
            told.push({
                competencyid: idOf(letter), type: kind === 'other' ? 'competency_rule_house' : kind, label: '', outcome, required,
                available: children.reduce((sum, child) => sum + child.points, 0),
                requiredchildren: children.filter((child) => child.required).length, children,
                canfire: kind !== 'all' || childcount > 0,
            });
            if (!byinsights) {
                const ruleoutcome = OUTCOMES.indexOf(outcome);
                Object.assign(over, kind === 'points'
                    ? pointsRule(required, children.map((child) => [child.id, child.points, Number(child.required)]), ruleoutcome)
                    : {ruletype: kind === 'all' ? ALL : HOUSE, ruleoutcome, ruleconfig: null});
            }
        }
        return node(idOf(letter), parents.has(letter) ? idOf(parents.get(letter) ?? '') : ROOT, over);
    });
    return lookupIn(treeOf(nodes), byinsights ? insights(told) : null, scale(one.framework));
};

/**
 * The way up from a competency, as the table writes it.
 *
 * @param {object} sim The simulation.
 * @param {string} from The competency.
 * @param {Function} at Looks a competency up.
 * @returns {Array} The steps.
 */
const told = (sim: Simulation, from: string, at: Lookup): string[] => follow(sim, idOf(from), at)
    .map(({kind, id, marked, standing}) => (kind === 'top' ? kind : [
        LETTERS[(id ?? 0) - 1], ...(marked ? ['marked'] : []), kind === 'rule' ? standing?.state : kind,
        ...(kind === 'rule' && standing?.stops ? ['stops'] : []),
    ].join(' ')));

describe('what follows from the marks', () => {
    const runs = CASES.flatMap((one): [string, Case, boolean][] =>
        [[one.name, one, false], [`${one.name}, by the insights`, one, true]]);

    it.each(runs)('is what core does: %s', (name, one, byinsights) => {
        [one.marks, [...one.marks].reverse()].forEach((marks) => {
            const at = plant(one, byinsights);
            const sim = simulate(marks.map(idOf), at);
            expect(lettersOf(sim.byrule)).toEqual([...one.follows].sort());
            expect(lettersOf(sim.marked)).toEqual([...one.marks].sort());
            const standings = Object.keys(one.then).map((letter) => [letter, sim.standingOf(idOf(letter))] as const);
            expect(Object.fromEntries(standings.map(([letter, standing]) => [letter, standing?.state ?? null]))).toEqual(one.then);
            expect(standings.filter(([, standing]) => standing?.state === 'review').map(([letter]) => letter)).toEqual(one.waiting);
            standings.forEach(([letter, standing]) =>
                expect([letter, lettersOf(standing?.missing ?? [])]).toEqual([letter, one.missing?.[letter] ?? []]));
            Object.entries(one.says ?? {}).forEach(([from, steps]) => expect([from, told(sim, from, at)]).toEqual([from, steps]));
        });
    });
});

/**
 * A parent of three children.
 *
 * @param {object} parent What the parent has.
 * @param {number} parentid Its own parent.
 * @returns {Array} The four.
 */
const family = (parent: Partial<StructureNode>, parentid: number = ROOT): StructureNode[] => [
    node(10, parentid, {haschildren: true, childcount: 3, ...parent}), ...[11, 12, 13].map((id) => node(id, 10)),
];

const EVERY = {ruletype: ALL, ruleoutcome: 2, ruleconfig: null};
const FIVE = pointsRule(5, [[11, 3, 1], [12, 2, 0], [13, 2, 0]]);

describe('how far a rule is', () => {
    it('is told by its numbers, and by what is missing of what it requires', () => {
        const all = simulate([11, 13], lookupIn(treeOf(family(EVERY)), null, scale())).standingOf(10);
        expect(all).toEqual({state: 'waits', outcome: 'complete', of: 'children', have: 2, need: 3, missing: [], value: '',
            unknown: null, marked: false, stops: false});
        const at = lookupIn(treeOf(family(FIVE)), null, scale());
        expect(simulate([12, 13], at).standingOf(10)).toMatchObject({of: 'points', have: 4, need: 5, missing: [11]});
        expect(simulate([], at).standingOf(10)).toMatchObject({state: 'waits', have: 0, need: 5, missing: [11]});
        expect(simulate([11, 12, 13], at).standingOf(10)).toMatchObject({state: 'completes', have: 7, need: 5, missing: []});
        expect(simulate([11], at).standingOf(11)).toBeNull();
    });

    it('counts a child that is listed twice by its last entry, also when that gives nothing', () => {
        const twice = (...list: [number, number, number][]) =>
            simulate([11], lookupIn(treeOf(family(pointsRule(3, list))), null, scale())).standingOf(10);
        expect(twice([11, 3, 0], [12, 3, 0], [11, 0, 0])).toMatchObject({state: 'waits', have: 0});
        expect(twice([11, 0, 0], [12, 3, 0], [11, 3, 0])).toMatchObject({state: 'completes', have: 3});
    });

    it('names the value it gives when that is not proficient, and completes nobody on a scale nobody told of', () => {
        const states = [scale('weak'), scale(), []].map((values) =>
            simulate([11, 12, 13], lookupIn(treeOf(family(EVERY)), null, values)).standingOf(10));
        expect(states.map((standing) => [standing?.state, standing?.value, standing?.unknown, standing?.stops])).toEqual([
            ['weak', 'Not yet', null, true], ['completes', '', null, false], ['unjudged', '', 'scale', true],
        ]);
        const weak = lookupIn(treeOf(family(EVERY)), null, scale('weak'));
        // Said before it is met, and not of somebody rated there, whom it gives no value.
        expect([[11], [11, 10]].map((marks) => simulate(marks, weak).standingOf(10)?.value)).toEqual(['Not yet', '']);
    });

    it('is not known of another plugin\'s, but for one that does nothing, nor while nobody told how many children it has', () => {
        const states = [0, 1, 2, 3].map((ruleoutcome) =>
            simulate([11], lookupIn(treeOf(family({ruletype: HOUSE, ruleoutcome})), null, scale())).standingOf(10));
        expect(states.map((standing) => [standing?.state, standing?.outcome, standing?.unknown])).toEqual([
            ['nothing', 'none', null], ['unjudged', 'evidence', 'rule'], ['unjudged', 'complete', 'rule'],
            ['unjudged', 'recommend', 'rule'],
        ]);
        const untold = createTree({items: [node(10, ROOT, {...EVERY, haschildren: true, childcount: undefined})], total: 1});
        expect(simulate([], lookupIn(untold, null, scale())).standingOf(10))
            .toMatchObject({state: 'unjudged', unknown: 'children'});
    });

    it('is never for one that cannot be met, whatever is marked', () => {
        const rule = {type: 'points', competencyid: 10, label: '', outcome: 'complete', required: 5, available: 7,
            requiredchildren: 1,
            children: [{id: 99, points: 0, required: true}, {id: 11, points: 7, required: false}]};
        const [gone, there] = [false, true].map((canfire) =>
            simulate([11, 12, 13, 99], lookupIn(treeOf(family({})), insights([{...rule, canfire}]), scale())));
        expect(gone.standingOf(10)).toMatchObject({state: 'never', have: 7, missing: [99], stops: false});
        expect(there.standingOf(10)).toMatchObject({state: 'waits', have: 7, missing: [99]});
        // A list nobody is in: core falls over it, so nobody is completed by it.
        const none = {...EVERY, ruletype: 'core_competency\\competency_rule_points', ruleconfig: '{"base":{"points":0}}'};
        expect(simulate([11, 12, 13], lookupIn(treeOf(family(none)), null, scale())).standingOf(10)?.state).toBe('never');
    });

    it('counts the children there are, read or not', () => {
        const some = insertChildren(createTree({items: family(EVERY).slice(0, 1), total: 1}), 10,
            {items: [node(11, 10), node(12, 10)], total: 24});
        const sim = simulate([11, 12, 13], lookupIn(some, null, scale()));
        expect(sim.standingOf(10)).toMatchObject({state: 'waits', have: 2, need: 24});
        // The mark on one that is not read is none yet.
        expect([...sim.marked]).toEqual([11, 12]);
    });

    it('is not met by the children of a competency that has lost them all', () => {
        const last = treeOf([node(10, ROOT, {...EVERY, haschildren: true, childcount: 1}), node(11, 10)]);
        const states = [last, removeNode(last, 11)]
            .map((tree) => simulate([11], lookupIn(tree, null, scale())).standingOf(10)?.state);
        expect(states).toEqual(['completes', 'never']);
    });
});

describe('what a child gives', () => {
    it('is told by the rule its parent is judged by, without the insights and against what they said before', () => {
        const old = insights([{competencyid: 10, type: 'points', label: '', outcome: 'complete', required: 1, available: 1,
            requiredchildren: 0, children: [{id: 12, points: 1, required: false}], canfire: true}]);
        const fresh = treeOf(family({...FIVE, readat: 1}));
        [null, old].forEach((index) => {
            const sim = simulate([12], lookupIn(fresh, index, scale()));
            expect([11, 12, 10].map(sim.partOf)).toEqual([{points: 3, required: true}, {points: 2, required: false}, null]);
            expect(sim.standingOf(10)).toMatchObject({state: 'waits', have: 2, need: 5});
        });
        // The control: with nothing read since, what they say counts.
        const sim = simulate([12], lookupIn(treeOf(family(FIVE)), old, scale()));
        expect([11, 12].map(sim.partOf)).toEqual([null, {points: 1, required: false}]);
        expect(sim.standingOf(10)?.state).toBe('completes');
    });

    it('is no points for a rule of all children, and nothing for one that is listed with none and not required', () => {
        expect(simulate([], lookupIn(treeOf(family(EVERY)), null, scale())).partOf(11)).toEqual({points: null, required: false});
        const idle = pointsRule(2, [[11, 2, 0], [12, 0, 0], [13, 0, 1]]);
        expect([11, 12, 13].map(simulate([], lookupIn(treeOf(family(idle)), null, scale())).partOf))
            .toEqual([{points: 2, required: false}, null, {points: 0, required: true}]);
    });
});

describe('the parents touched', () => {
    const parent = (id: number, above: number, childcount: number) => node(id, above, {...EVERY, haschildren: true, childcount});
    const at = lookupIn(treeOf([
        parent(1, ROOT, 2), parent(2, 1, 1), node(3, 1, {haschildren: true, childcount: 1}), parent(4, 2, 1), parent(5, 3, 1),
        node(6, 4), node(7, 5), parent(8, ROOT, 1), node(9, 8),
    ]), null, scale());

    it('stand chain by chain from the lowest up, what two share after both', () => {
        // 3 has no rule: 5 completes it no more than it would a leaf, and is still under 1.
        expect(simulate([6, 7, 9], at).touched).toEqual([4, 2, 5, 1, 8]);
        expect(simulate([9, 7, 6], at).touched).toEqual([8, 5, 4, 2, 1]);
    });

    it('are none that nothing done counts for', () => {
        expect(simulate([7], at).touched).toEqual([5]);
        expect(simulate([1], at).touched).toEqual([]);
        expect(simulate([12, 13], lookupIn(treeOf(family(pointsRule(3, [[11, 3, 0]]))), null, scale())).touched).toEqual([]);
    });
});

describe('the rules that can never be met', () => {
    it('are told of whoever has one, and not of a rule that does nothing or that waits', () => {
        const tree = treeOf([node(1, ROOT, {...pointsRule(9, [[2, 1, 0]]), haschildren: true}), node(2, 1),
            node(3, ROOT, {...pointsRule(9, [[4, 1, 0]], 0), haschildren: true}), node(4, 3),
            node(5, ROOT, {...pointsRule(1, [[6, 1, 0]]), haschildren: true}), node(6, 5)]);
        const at = lookupIn(tree, null, scale());
        expect(neverMet([1, 2, 3, 4, 5, 6, 99], at)).toEqual([1]);
        expect(simulate([2], at).standingOf(1)?.state).toBe('never');
    });
});

describe('the marks kept', () => {
    const tree = treeOf([node(1, ROOT, {haschildren: true}), node(2), node(3, 1, {haschildren: true}), node(4, 3), node(5, 3)]);

    it('go with what is gone and with what stood above them, and with nothing else', () => {
        const marks = [4, 2, 1];
        expect(keepMarks(marks, [3], tree)).toEqual([2, 1]);
        expect(keepMarks(marks, [2], tree)).toEqual([4, 1]);
        expect(keepMarks(marks, [5], tree)).toBe(marks);
    });

    it('outlive a move that forgets their branch, and count again once it is read', () => {
        const moved = replaceNode(forgetBranch(tree, 1), node(1, ROOT, {haschildren: true}));
        const kept = keepMarks([4, 2], [], moved);
        expect(kept).toEqual([4, 2]);
        expect([...simulate(kept, lookupIn(moved, null, scale())).marked]).toEqual([2]);
        expect([...simulate(kept, lookupIn(tree, null, scale())).marked]).toEqual([4, 2]);
        // The control: a tree that has lost them for good, told as it was before.
        expect(keepMarks([4, 2], [1], tree)).toEqual([2]);
        expect(removeNode(tree, 1).nodes[4]).toBeUndefined();
    });
});
