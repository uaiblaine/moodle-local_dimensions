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
 * Tests for the checker's findings: their order, the parts and what each shows, the walk of F8 and where it stands once they are
 * read again, the action that fixes each kind, and their words.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ACTIONS} from '../../src/hubv2/commands';
import {
    CHECK_CODES, FRESH_CHECK, absentCodes, codeMeaning, codeTitle, findingCounts, findingFacts, findingParts, fixFor, openParts,
    orderFindings, resume, shownBranches, spanOf, standOn, stepFinding, togglePart, widen,
} from '../../src/hubv2/findings';
import type {CheckView} from '../../src/hubv2/findings';
import type {Labels} from '../../src/hubv2/strings';
import type {InsightCheck} from '../../src/hubv2/types';

/**
 * A finding.
 *
 * @param {string} code Its kind.
 * @param {number} competencyid Its competency.
 * @param {object} params Its facts.
 * @param {number} branchid Its branch.
 * @returns {object} The finding.
 */
const check = (code: string, competencyid: number, params: Record<string, string> = {}, branchid: number = 1): InsightCheck =>
    ({code, competencyid, params: Object.entries(params).map(([name, value]) => ({name, value})), branchid});

/** The answer's order: the tree's, codes in the server's loop order. */
const ANSWER: InsightCheck[] = [
    check('description_empty', 3),
    check('unused', 3),
    check('rule_cannot_fire', 5, {required: '6', available: '4', missing: '0'}),
    check('idnumber_empty', 5),
    check('colour_contrast', 8, {ratio: '3.9', bgcolor: '#ffcc00', textcolor: '#ffffff'}),
    check('rule_single_child', 9),
    check('future_code', 10),
];

const LABELS: Labels = {
    'hubv2_check_rule_cannot_fire': 'Rule that can never fire',
    'hubv2_check_unused_desc': 'Nothing uses it.',
    'hubv2_check_points': '{$a->available} of {$a->required} points',
    'hubv2_check_missing': 'A required one is gone',
    'hubv2_check_missing_many': '{$a} required ones are gone',
    'core_langconfig:decsep': ',',
};

/**
 * As many findings of a kind as asked for, the first ones in one branch and the rest in another.
 *
 * @param {string} code The kind.
 * @param {number} count How many.
 * @param {number} first How many are in the first branch.
 * @returns {Array} The findings.
 */
const many = (code: string, count: number, first: number = count): InsightCheck[] =>
    Array.from({length: count}, (_, index) => check(code, index + 1, {}, index < first ? 1 : 2));

describe('the findings\' order', () => {
    it('groups by code in the list\'s order, keeps the answer\'s order within a code, and puts unknown codes last', () => {
        expect(orderFindings(ANSWER).map((item) => `${item.code}:${item.competencyid}`)).toEqual([
            'rule_cannot_fire:5', 'rule_single_child:9', 'unused:3', 'idnumber_empty:5', 'description_empty:3',
            'colour_contrast:8', 'future_code:10',
        ]);
        // The answer itself is left as it came.
        expect(ANSWER[0].code).toBe('description_empty');
    });

    it('names the codes looked for and found nowhere; unused only when usage was counted exactly', () => {
        expect(absentCodes(ANSWER, true)).toEqual(['rule_without_children']);
        expect(absentCodes([], true)).toEqual([...CHECK_CODES]);
        expect(absentCodes([], false)).not.toContain('unused');
    });

    it('counts the findings of each item', () => {
        expect([...findingCounts([...ANSWER, check('idnumber_empty', 0)]).entries()])
            .toEqual([[3, 2], [5, 2], [8, 1], [9, 1], [10, 1], [0, 1]]);
    });
});

describe('the parts of the list', () => {
    const findings = [...many('unused', 120, 60), ...many('idnumber_empty', 3), check('future_code', 1)];
    const parts = findingParts(findings);
    const [unused, idnumber] = parts;

    it('are the kinds present, each with where it begins, how many it has, and how many in each branch', () => {
        expect(parts.map(({code, start, count}) => [code, start, count]))
            .toEqual([['unused', 0, 120], ['idnumber_empty', 120, 3], ['future_code', 123, 1]]);
        expect([...unused.branches]).toEqual([[1, 60], [2, 60]]);
    });

    it('are folded but for the first, and one unfolded folds no other', () => {
        expect(openParts(FRESH_CHECK, parts)).toEqual(['unused']);
        const both = togglePart(FRESH_CHECK, parts, 'idnumber_empty');
        expect(openParts(both, parts)).toEqual(['unused', 'idnumber_empty']);
        const none = togglePart(togglePart(both, parts, 'unused'), parts, 'idnumber_empty');
        // The first is not opened again by itself.
        expect(openParts(none, parts)).toEqual([]);
    });

    it('show fifty at a time, more after and more before', () => {
        expect(spanOf(FRESH_CHECK, unused)).toEqual({from: 0, to: 50});
        expect(spanOf(FRESH_CHECK, idnumber)).toEqual({from: 0, to: 3});
        const third = standOn(FRESH_CHECK, parts, 110);
        expect(spanOf(third, unused)).toEqual({from: 100, to: 120});
        expect(spanOf(widen(third, unused, 'before'), unused)).toEqual({from: 50, to: 120});
        expect(spanOf(widen(FRESH_CHECK, unused, 'after'), unused)).toEqual({from: 0, to: 100});
    });

    it('go on showing the last of a kind that has fewer now', () => {
        const [fewer] = findingParts(many('unused', 60));
        expect(spanOf(standOn(FRESH_CHECK, parts, 110), fewer)).toEqual({from: 50, to: 60});
    });

    it('say how many a branch has, whatever is shown of it', () => {
        const groups = shownBranches(findings, unused, {from: 50, to: 100});
        expect(groups.map(({branchid, total, rows}) => [branchid, total, rows.length, rows[0].at]))
            .toEqual([[1, 60, 10, 50], [2, 60, 40, 60]]);
        expect(shownBranches(findings, idnumber, {from: 0, to: 3})[0].rows.map(({at}) => at)).toEqual([120, 121, 122]);
    });
});

describe('the walk of F8', () => {
    const on = (at: number): {at: number, on: boolean} => ({at, on: true});

    it('goes forward and back, wrapping at both ends', () => {
        expect(stepFinding(3, on(0), true)).toBe(1);
        expect(stepFinding(3, on(2), true)).toBe(0);
        expect(stepFinding(3, on(0), false)).toBe(2);
        expect(stepFinding(3, on(1), false)).toBe(0);
        expect(stepFinding(1, on(0), true)).toBe(0);
    });

    it('starts at the first, or the last going back, and goes nowhere without findings', () => {
        expect(stepFinding(4, null, true)).toBe(0);
        expect(stepFinding(4, null, false)).toBe(3);
        expect(stepFinding(0, null, true)).toBeNull();
        expect(stepFinding(0, on(0), false)).toBeNull();
    });

    it('opens the part it enters at the page that holds the finding, and nothing before it', () => {
        const findings = [...many('unused', 7), ...many('description_empty', 4009)];
        const parts = findingParts(findings);
        // Back from the first: the last of them all.
        const view = standOn(standOn(FRESH_CHECK, parts, 0), parts, stepFinding(findings.length, on(0), false) ?? -1);
        expect(view.place).toEqual(on(4015));
        expect(openParts(view, parts)).toEqual(['unused', 'description_empty']);
        expect(spanOf(view, parts[1])).toEqual({from: 4000, to: 4009});
    });

    it('leaves what a part shows as it is while the finding is in it', () => {
        const parts = findingParts(many('unused', 200));
        const wide = widen(FRESH_CHECK, parts[0], 'after');
        expect(spanOf(standOn(wide, parts, 70), parts[0])).toEqual({from: 0, to: 100});
        expect(spanOf(standOn(wide, parts, 100), parts[0])).toEqual({from: 100, to: 150});
        // One folded by hand is opened again by the walk that enters it.
        expect(openParts(standOn(togglePart(wide, parts, 'unused'), parts, 0), parts)).toEqual(['unused']);
    });
});

describe('the walk once the findings are read again', () => {
    const before = [check('rule_single_child', 9), check('unused', 3), check('unused', 4), check('unused', 7)];

    it('stands on the same finding, wherever it is now', () => {
        expect(resume(before, before.slice(1), {at: 2, on: true})).toEqual({at: 1, on: true});
        // Another kind of the same competency is another finding.
        const other = [before[0], before[1], check('idnumber_empty', 4)];
        expect(resume(before, other, {at: 2, on: true})).toEqual({at: 2, on: false});
    });

    it('stands between the neighbours of one that was mended: on to the one that took its place, back to the one before', () => {
        const after = [before[0], before[1], before[3]];
        const place = resume(before, after, {at: 2, on: true});
        expect(place).toEqual({at: 2, on: false});
        expect(stepFinding(after.length, place, true)).toBe(2);
        expect(stepFinding(after.length, place, false)).toBe(1);
        // Read again meanwhile, it still stands there.
        expect(resume(after, after, place)).toEqual(place);
    });

    it('wraps from the end once the last was mended, and stands nowhere once nothing is left', () => {
        const place = resume(before, before.slice(0, 3), {at: 3, on: true});
        expect(place).toEqual({at: 3, on: false});
        expect(stepFinding(3, place, true)).toBe(0);
        expect(stepFinding(3, place, false)).toBe(2);
        expect(resume(before, [], {at: 1, on: true})).toBeNull();
        expect(resume(before, before, null)).toBeNull();
    });
});

describe('the fix of each kind', () => {
    it('is an action of a competency\'s own menu, for a manager', () => {
        const menu = ACTIONS.filter((spec) => spec.scope === 'node' && !spec.offmenu).map((spec) => spec.id);
        CHECK_CODES.forEach((code) => expect(menu).toContain(fixFor(code, true)));
        expect(fixFor('unused', true)).toBe('links');
        // The rule's own dialogue is offered to no competency without children.
        expect(fixFor('rule_without_children', true)).toBe('addchild');
        expect(fixFor('future_code', true)).toBeNull();
    });

    it('is none for a reader, whatever the kind', () => {
        CHECK_CODES.forEach((code) => expect(fixFor(code, false)).toBeNull());
    });
});

describe('the words of a finding', () => {
    it('are its kind\'s title and meaning, and the code alone for one the client does not know', () => {
        expect(codeTitle(LABELS, 'rule_cannot_fire')).toBe('Rule that can never fire');
        expect(codeMeaning(LABELS, 'unused')).toBe('Nothing uses it.');
        expect([codeTitle(LABELS, 'future_code'), codeMeaning(LABELS, 'future_code')]).toEqual(['future_code', '']);
        // A known code whose string has not reached the page yet falls back to its code too.
        expect(codeTitle({}, 'idnumber_empty')).toBe('idnumber_empty');
    });

    it('add the ratio in the page\'s language, to be read left to right', () => {
        expect(findingFacts(LABELS, ANSWER[4])).toEqual([{words: '3,9:1', number: true}]);
        expect(findingFacts(LABELS, ANSWER[1])).toEqual([]);
    });

    it('add what stops the rule, and nothing that does not', () => {
        const words = (required: string, available: string, missing: string): string[] =>
            findingFacts(LABELS, check('rule_cannot_fire', 5, {required, available, missing})).map((fact) => fact.words);
        expect(words('6', '4', '0')).toEqual(['4 of 6 points']);
        expect(words('6', '8', '1')).toEqual(['A required one is gone']);
        expect(words('6', '4', '2')).toEqual(['4 of 6 points', '2 required ones are gone']);
        // A configuration nobody can read says neither.
        expect(words('0', '0', '0')).toEqual([]);
    });
});
