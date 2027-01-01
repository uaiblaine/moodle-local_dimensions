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
 * Tests for what a rule says, what is wrong with one as it is typed, and what is sent of it. The points are the table
 * tests/fixtures/core_rule_cases.json, which core_rule_facts_test.php runs against core.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {
    NO_RULE, OUTCOME, POINTS, carryDraft, changesRule, configOf, erases, faults, isEdited, isSameChildren, isSameRule, isStillOf,
    numberOf, openDraft, readRule, ruleOf, sumOf, unlisted,
} from '../../src/hubv2/rulefacts';
import type {Draft, Field, RuleConfig} from '../../src/hubv2/rulefacts';
import {ALL, pointsRule} from './fakerule';

/** A case of the table. */
type Case = {
    name: string, needed: number | string, children: Record<string, [number | string, number]>, core: boolean,
    window?: Record<string, string>, leftout?: string[],
};

/** What of a rule is chosen, what was changed, what is stored by then, the rule it has, and the fields told: taken, and over. */
type Chosen = [string, Partial<Draft>, RuleConfig, string, [Field[], Field[]]];

const CASES: Case[] = JSON.parse(readFileSync(join(__dirname, '../../../../tests/fixtures/core_rule_cases.json'), 'utf8'));
const IDS: Record<string, number> = {A: 1, B: 2, C: 3, P: 9, X: 8};
const CHILDREN = [{id: 1, shortname: 'A'}, {id: 2, shortname: 'B'}, {id: 3, shortname: 'C'}];
const FIVE = pointsRule(5, [[1, 3, 1], [2, 2, 0], [3, 2, 0]]);
const EVERY: RuleConfig = {ruletype: ALL, ruleoutcome: OUTCOME.evidence, ruleconfig: null};
const HOUSE: RuleConfig = {ruletype: 'local_house\\competency_rule_house', ruleoutcome: 1, ruleconfig: '{"x":1}'};

/**
 * A draft over the three children.
 *
 * @param {object} over What it holds otherwise.
 * @returns {object} The draft.
 */
const draft = (over: Partial<Draft> = {}): Draft => ({...openDraft(FIVE, CHILDREN), ...over});

describe('the points of a rule', () => {
    const typed = CASES.filter((one) => one.window);

    it.each(typed.map((one): [string, Case] => [one.name, one]))('are judged as core judges them: %s', (name, one) => {
        const given = draft({
            needed: String(one.needed),
            points: Object.fromEntries(Object.entries(one.children).map(([letter, [points]]) => [IDS[letter], String(points)])),
            required: Object.fromEntries(Object.entries(one.children).map(([letter, [, required]]) =>
                [IDS[letter], required === 1])),
        });
        const {needed, points} = faults(given);
        const said = Object.fromEntries([
            ...(needed ? [['needed', needed]] : []),
            ...points.map((id) => [Object.keys(IDS).find((letter) => IDS[letter] === id), 'points']),
        ]);
        expect(said).toEqual(one.window);
        expect(Object.keys(said).length === 0).toBe(one.core);
        if (one.core) {
            expect(JSON.parse(configOf(given, CHILDREN, NO_RULE).ruleconfig ?? '')).toEqual({
                base: {points: one.needed},
                competencies: Object.entries(one.children).map(([letter, [points, required]]) =>
                    ({id: IDS[letter], points, required})),
            });
        }
    });

    it('are of every child, also of one the stored list leaves out, which core takes', () => {
        const [left] = CASES.filter((one) => one.leftout?.length === 1 && one.core);
        const stored = pointsRule(Number(left.needed), Object.entries(left.children).map(([letter, [points, required]]) =>
            [IDS[letter], Number(points), required]));
        expect(unlisted(stored, CHILDREN)).toEqual([IDS[left.leftout?.[0] ?? '']]);
        const {competencies} = JSON.parse(configOf(openDraft(stored, CHILDREN), CHILDREN, stored).ruleconfig ?? '');
        expect(competencies).toEqual([{id: 1, points: 3, required: 1}, {id: 2, points: 2, required: 0},
            {id: 3, points: 0, required: 0}]);
        // The control: a rule that lists them all, and one without points, have none left out.
        expect([unlisted(FIVE, CHILDREN), unlisted(EVERY, CHILDREN)]).toEqual([[], []]);
    });

    it('are whole numbers as they are typed, and only an empty field is none', () => {
        expect(['', '  ', '0', '07', ' 3 ', '12'].map(numberOf)).toEqual([0, 0, 0, 7, 3, 12]);
        expect(['2-', '-1', '1,5', '1.5', '1e3', '0x1', 'two', '١'].map(numberOf)).toEqual(Array(8).fill(null));
        expect(sumOf(draft({points: {'1': '', '2': ' 4', '3': '2'}, needed: ''}))).toEqual({gives: 6, needed: 0});
        expect([sumOf(draft({needed: '2-'})), sumOf(draft({points: {'1': '1,5'}}))]).toEqual([null, null]);
    });

    it('are of no concern to a rule without points', () => {
        expect(faults(draft({rule: ALL, needed: '2-', points: {'1': 'x'}}))).toEqual({needed: null, points: []});
    });
});

describe('a stored rule', () => {
    it('is read as far as it can be', () => {
        expect(readRule(FIVE)).toEqual({type: 'points', outcome: 2, needed: 5, listed: [
            {id: 1, points: 3, required: true}, {id: 2, points: 2, required: false}, {id: 3, points: 2, required: false},
        ]});
        expect([readRule(EVERY).type, readRule(HOUSE).type, readRule(NO_RULE).type]).toEqual(['all', 'competency_rule_house', '']);
        // Another plugin's class may have the name of one of core's.
        const [all, points] = ['all', 'points'].map((name) =>
            readRule({...FIVE, ruletype: `local_house\\competency_rule_${name}`}));
        expect([all.type, points.type, points.listed]).toEqual(['competency_rule_all', 'competency_rule_points', []]);
        ['{', 'null', '5', '{"competencies": 5}', '{"base": 1, "competencies": [null, 4]}', ''].forEach((ruleconfig) =>
            expect(readRule({ruletype: POINTS, ruleoutcome: 2, ruleconfig})).toEqual({type: 'points', outcome: 2, needed: 0,
                listed: []}));
        expect(ruleOf({ruletype: '', ruleoutcome: 3, ruleconfig: ''})).toEqual(NO_RULE);
    });

    it('is the same as another that does the same, however it is written', () => {
        const numbers = {ruletype: POINTS, ruleoutcome: 2, ruleconfig: '{"competencies":[{"id":"2","points":"2","required":false},'
            + '{"id":3,"points":2,"required":0},{"id":1,"points":3,"required":true}],"base":{"points":"5"}}'};
        expect(isSameRule(FIVE, numbers)).toBe(true);
        expect(isSameRule(FIVE, pointsRule(5, [[1, 3, 1], [2, 2, 0], [3, 2, 0], [4, 0, 0]]))).toBe(true);
        expect([
            pointsRule(4, [[1, 3, 1], [2, 2, 0], [3, 2, 0]]), pointsRule(5, [[1, 3, 0], [2, 2, 0], [3, 2, 0]]),
            pointsRule(5, [[1, 2, 1], [2, 2, 0], [3, 3, 0]]), pointsRule(5, [[1, 3, 1], [2, 2, 0], [3, 2, 0], [4, 0, 1]]),
            {...FIVE, ruleoutcome: 1}, EVERY, NO_RULE,
        ].map((other) => isSameRule(FIVE, other))).toEqual(Array(7).fill(false));
        expect([isSameRule(HOUSE, {...HOUSE}), isSameRule(HOUSE, {...HOUSE, ruleconfig: '{"x":2}'})]).toEqual([true, false]);
    });

    it('says what it said while its children are the same, and without a configuration whatever they are', () => {
        const others = CHILDREN.slice(1);
        expect([FIVE, HOUSE, EVERY, NO_RULE, {...EVERY, ruleconfig: ''}].map((rule) =>
            [isStillOf(rule, CHILDREN, [...CHILDREN].reverse()), isStillOf(rule, CHILDREN, others)]))
            .toEqual([[true, false], [true, false], [true, true], [true, true], [true, true]]);
    });

    it('has the same children in whatever order', () => {
        expect(isSameChildren(CHILDREN, [...CHILDREN].reverse())).toBe(true);
        expect([CHILDREN.slice(1), [...CHILDREN, {id: 4, shortname: 'D'}], [...CHILDREN.slice(1), {id: 4, shortname: 'A'}]]
            .map((other) => isSameChildren(CHILDREN, other))).toEqual([false, false, false]);
    });
});

describe('a draft', () => {
    it('of a competency without a rule starts with completing it, and gives no points', () => {
        expect(openDraft(NO_RULE, CHILDREN)).toEqual({rule: '', outcome: OUTCOME.complete, needed: '1',
            points: {'1': '0', '2': '0', '3': '0'}, required: {'1': false, '2': false, '3': false}, other: null});
        expect(openDraft(EVERY, CHILDREN).outcome).toBe(OUTCOME.evidence);
        expect([openDraft(FIVE, CHILDREN), openDraft(EVERY, CHILDREN), openDraft(HOUSE, CHILDREN, 'House')].map(({other}) => other))
            .toEqual([null, null, {type: HOUSE.ruletype, name: 'House', config: HOUSE.ruleconfig}]);
    });

    it('sends the fields of the rule chosen and nothing of another', () => {
        expect(configOf(draft({rule: ''}), CHILDREN, FIVE)).toEqual({ruletype: null, ruleoutcome: 0, ruleconfig: null});
        expect(configOf(draft({rule: ALL, outcome: 3}), CHILDREN, FIVE)).toEqual({ruletype: ALL, ruleoutcome: 3, ruleconfig: null});
        expect(configOf(draft({outcome: 3}), CHILDREN, FIVE)).toEqual({...FIVE, ruleoutcome: 3});
        // Another plugin's rule keeps what it has, also once core emptied it, and nothing of it goes with another.
        const house = {...openDraft(HOUSE, CHILDREN), outcome: 3};
        expect(configOf(house, CHILDREN, HOUSE)).toEqual({...HOUSE, ruleoutcome: 3});
        expect(configOf(house, CHILDREN, {...HOUSE, ruleconfig: '{"x":2}'}).ruleconfig).toBe('{"x":2}');
        expect(configOf(house, CHILDREN, NO_RULE)).toEqual({...HOUSE, ruleoutcome: 3});
        expect(configOf({...house, rule: ALL}, CHILDREN, HOUSE).ruleconfig).toBeNull();
    });

    it('carries what was typed over a rule that core emptied, gives a new child no points, and names those that went', () => {
        const typed = draft({needed: '9', points: {'1': '7', '2': '2-', '3': '2'}});
        const children = [{id: 3, shortname: 'C'}, {id: 1, shortname: 'A'}, {id: 4, shortname: 'D'}];
        const stored = openDraft(NO_RULE, children);
        expect(carryDraft(draft(), typed, CHILDREN, {stored, children})).toEqual({
            draft: {...typed, points: {'1': '7', '3': '2', '4': '0'}, required: {'1': true, '3': false, '4': false}}, came: [4],
            went: [CHILDREN[1]], taken: [], over: [],
        });
    });

    it('takes what is stored in every field that was not changed, and names what it took and what stands against it', () => {
        const stored = openDraft(pointsRule(3, [[1, 1, 0], [2, 2, 1], [3, 2, 0]], 3), CHILDREN);
        // '03' is what it opened with, written otherwise.
        const typed = draft({needed: '6', points: {'1': '03', '2': '4', '3': '2'}});
        expect(carryDraft(draft(), typed, CHILDREN, {stored, children: CHILDREN})).toEqual({
            draft: {...stored, needed: '6', points: {'1': '1', '2': '4', '3': '2'}}, came: [], went: [],
            taken: [{of: 'outcome'}, {of: 'points', child: 1}, {of: 'required', child: 1}, {of: 'required', child: 2}],
            over: [{of: 'needed'}],
        });
        // The same text for both is nobody's loss.
        expect(carryDraft(draft(), draft({needed: '3'}), CHILDREN, {stored, children: CHILDREN}).over).toEqual([]);
    });

    it.each<Chosen>([
        ['untouched: the one stored', {outcome: 1}, EVERY, ALL, [[{of: 'rule'}], []]],
        ['of what was typed: the points', {needed: '4'}, EVERY, POINTS, [[{of: 'outcome'}], [{of: 'rule'}]]],
        ['chosen, over one that is another by now', {rule: ''}, EVERY, '', [[], [{of: 'rule'}]]],
        ['chosen, over the one there was', {rule: ALL}, pointsRule(3, [[1, 3, 1]]), ALL, [[], []]],
        ['of what was changed, over one that was taken away', {outcome: 1}, NO_RULE, POINTS, [[], [{of: 'rule'}]]],
    ])('has for its rule the one %s', (name, over, now, rule, told) => {
        const carried = carryDraft(draft(), draft(over), CHILDREN, {stored: openDraft(now, CHILDREN), children: CHILDREN});
        expect([carried.draft.rule, [carried.taken, carried.over]]).toEqual([rule, told]);
    });

    it('has no rule but the one stored once no child is left', () => {
        [NO_RULE, FIVE].forEach((rule) => {
            const carried = carryDraft(draft(), draft({needed: '4'}), CHILDREN, {stored: openDraft(rule, []), children: []});
            expect(carried.draft.rule).toBe(rule.ruletype ?? '');
        });
        expect(carryDraft(draft(), draft({rule: ''}), CHILDREN, {stored: openDraft(FIVE, []), children: []}).draft.rule).toBe('');
    });

    it('has something to save when it would store another rule, and when something is wrong with it', () => {
        expect(changesRule(draft(), CHILDREN, FIVE)).toBe(false);
        expect(changesRule(openDraft(NO_RULE, CHILDREN), CHILDREN, NO_RULE)).toBe(false);
        [draft({outcome: 1}), draft({needed: '6'}), draft({needed: 'x'}), draft({points: {'1': '3', '2': '2', '3': '3'}}),
            draft({rule: ''}), draft({required: {'1': false, '2': false, '3': false}})].forEach((other) =>
            expect(changesRule(other, CHILDREN, FIVE)).toBe(true));
        // A child that is there no more still stands in the list that is stored.
        expect(changesRule(openDraft(FIVE, CHILDREN.slice(0, 2)), CHILDREN.slice(0, 2), FIVE)).toBe(true);
        // An outcome of none under a rule, which a file can bring, is kept while nothing is changed.
        const idle = {...FIVE, ruleoutcome: OUTCOME.none};
        expect(changesRule(openDraft(idle, CHILDREN), CHILDREN, idle)).toBe(false);
    });

    it('would be lost once something of it was typed, whatever rule is chosen by then', () => {
        const opened = openDraft(NO_RULE, CHILDREN);
        expect(isEdited(opened, {...opened, points: {'1': '', '2': '00', '3': '0'}})).toBe(false);
        // What was chosen for a rule that is not chosen any more is nothing somebody would miss.
        expect(isEdited(opened, {...opened, outcome: 1})).toBe(false);
        [{rule: ALL}, {needed: '2'}, {points: {'1': '2', '2': '0', '3': '0'}}, {points: {'1': '2-', '2': '0', '3': '0'}},
            {required: {'1': true, '2': false, '3': false}}].forEach((over) =>
            expect(isEdited(opened, {...opened, ...over})).toBe(true));
        expect(isEdited(openDraft(EVERY, CHILDREN), {...openDraft(EVERY, CHILDREN), outcome: 2})).toBe(true);
    });

    it('says what saving takes away', () => {
        expect([erases(draft({rule: ''}), FIVE), erases(draft({rule: ALL}), FIVE), erases(draft({needed: '6'}), FIVE)])
            .toEqual(['rule', 'points', null]);
        expect([erases(draft({rule: ''}), EVERY), erases(draft(), EVERY), erases(draft(), NO_RULE), erases(draft(), HOUSE)])
            .toEqual(['rule', null, null, 'rule']);
    });
});
