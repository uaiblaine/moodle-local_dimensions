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
 * Tests for the words of a deletion, what core refuses and why, and the ways out of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    blockedReasons, commitWords, doneWords, helpsToHide, involvedOf, involvedOfStructure, isSameDeletion, lossWords, refusalOf,
    seeUseOf,
} from '../../src/hubv2/deletion';
import type {Involved} from '../../src/hubv2/deletion';
import type {Labels} from '../../src/hubv2/strings';
import type {DeleteCheck} from '../../src/hubv2/types';

const labels: Labels = {
    'hubv2_delete': 'DELETE',
    'hubv2_delete_blocked_badges': 'BADGE.',
    'hubv2_delete_blocked_changed': 'CHANGED.',
    'hubv2_delete_blocked_closing_links': 'LINKS.',
    'hubv2_delete_blocked_closing_users': 'RECORDS.',
    'hubv2_delete_blocked_courses': 'COURSES {$a}.',
    'hubv2_delete_blocked_courses_one': 'COURSE 1.',
    'hubv2_delete_blocked_courses_some': 'COURSES SOME.',
    'hubv2_delete_blocked_intro': 'IT:',
    'hubv2_delete_blocked_intro_tree': 'IT OR ONE OF {$a}:',
    'hubv2_delete_blocked_intro_tree_one': 'IT OR THE ONE:',
    'hubv2_delete_blocked_plans': 'PLANS {$a}.',
    'hubv2_delete_blocked_plans_one': 'PLAN 1.',
    'hubv2_delete_blocked_plans_some': 'PLANS SOME.',
    'hubv2_delete_blocked_templates': 'TEMPLATES {$a}.',
    'hubv2_delete_blocked_templates_one': 'TEMPLATE 1.',
    'hubv2_delete_blocked_templates_some': 'TEMPLATES SOME.',
    'hubv2_delete_blocked_users': 'USERS {$a}.',
    'hubv2_delete_blocked_users_one': 'USER 1.',
    'hubv2_delete_blocked_users_some': 'USERS SOME.',
    'hubv2_delete_commit': 'DELETE {$a}',
    'hubv2_delete_confirm_leaf': 'LEAF.',
    'hubv2_delete_confirm_tree': 'MANY {$a}.',
    'hubv2_delete_confirm_tree_one': 'ONE.',
    'hubv2_delete_done': '{$a} GONE.',
    'hubv2_delete_done_tree': '{$a->name} AND {$a->count} GONE.',
    'hubv2_delete_done_tree_one': '{$a} AND ONE GONE.',
    'hubv2_fw_delete': 'DELETE STRUCTURE',
    'hubv2_fw_delete_blocked': 'IN USE.',
    'hubv2_fw_delete_empty': 'EMPTY.',
    'hubv2_fw_delete_with': 'WITH {$a}.',
    'hubv2_fw_delete_with_one': 'WITH ONE.',
};

const check = (over: Partial<DeleteCheck> = {}): DeleteCheck => ({
    candelete: true, descendants: 0, parenthasrule: false, exact: true, templates: 0, plans: 0, courses: 0, users: 0, badges: false,
    blockedcompetencies: 0, ...over,
});
const kept = (over: Partial<DeleteCheck> = {}): Involved => involvedOf(check({candelete: false, ...over}));
const EVERY = {templates: 2, plans: 3, courses: 4, users: 5, badges: true};

describe('what is lost', () => {
    it('is worded for none, one and several, of a competency and of a structure', () => {
        const words = (['competency', 'structure'] as const)
            .map((kind) => [0, 1, 3].map((below) => lossWords(labels, kind, below)));
        expect(words).toEqual([['LEAF.', 'ONE.', 'MANY 3.'], ['EMPTY.', 'WITH ONE.', 'WITH 3.']]);
    });

    it('is counted in the button with the one named, and named alone when it goes alone', () => {
        expect([0, 1, 3].map((below) => commitWords(labels, 'competency', below))).toEqual(['DELETE', 'DELETE 2', 'DELETE 4']);
        expect(commitWords(labels, 'structure', 3)).toBe('DELETE STRUCTURE');
        expect([0, 1, 3].map((below) => doneWords(labels, 'A & <b>', below)))
            .toEqual(['A & <b> GONE.', 'A & <b> AND ONE GONE.', 'A & <b> AND 3 GONE.']);
    });
});

describe('what a deletion involves', () => {
    it('is another once another number goes, a rule is erased or core refuses it, and not for any other change', () => {
        const asked = involvedOf(check({descendants: 3}));
        const others = [{descendants: 4}, {descendants: 3, parenthasrule: true}, {descendants: 3, candelete: false},
            {descendants: 3, exact: false}].map((over) => isSameDeletion(asked, involvedOf(check(over))));
        expect(others).toEqual([false, false, false, true]);
        const structure = (competencycount: number): Involved => involvedOfStructure({candelete: true, competencycount});
        expect([isSameDeletion(structure(3), structure(3)), isSameDeletion(structure(3), structure(4))]).toEqual([true, false]);
    });
});

describe('why core keeps it', () => {
    it('is one reason per kind of use, counted, or without a number for who may not know it', () => {
        expect(blockedReasons(labels, check(EVERY)))
            .toEqual(['TEMPLATES 2.', 'PLANS 3.', 'COURSES 4.', 'USERS 5.', 'BADGE.']);
        expect(blockedReasons(labels, check({templates: 1, plans: 1, courses: 1, users: 1})))
            .toEqual(['TEMPLATE 1.', 'PLAN 1.', 'COURSE 1.', 'USER 1.']);
        expect(blockedReasons(labels, check({...EVERY, exact: false})))
            .toEqual(['TEMPLATES SOME.', 'PLANS SOME.', 'COURSES SOME.', 'USERS SOME.', 'BADGE.']);
        expect(blockedReasons(labels, check())).toEqual([]);
    });

    it('says what is counted, and what to do about a link and about a record', () => {
        const refusal = (over: Partial<DeleteCheck>) => refusalOf(labels, 'competency', kept(over));
        expect(refusal({courses: 2})).toEqual({lead: 'IT:', reasons: ['COURSES 2.'], advice: ['LINKS.']});
        expect(refusal({users: 1, descendants: 1})).toEqual({lead: 'IT OR THE ONE:', reasons: ['USER 1.'], advice: ['RECORDS.']});
        expect(refusal({badges: true, users: 2, descendants: 4}))
            .toEqual({lead: 'IT OR ONE OF 4:', reasons: ['USERS 2.', 'BADGE.'], advice: ['LINKS.', 'RECORDS.']});
    });

    it('is that something changed when core refused what the check allows, or has no reason for', () => {
        const changed = {lead: 'CHANGED.', reasons: [], advice: []};
        expect([involvedOf(check()), kept(), null].map((involved) => refusalOf(labels, 'competency', involved)))
            .toEqual([changed, changed, changed]);
        expect(refusalOf(labels, 'structure', involvedOfStructure({candelete: true, competencycount: 2}))).toEqual(changed);
        expect(refusalOf(labels, 'structure', involvedOfStructure({candelete: false, competencycount: 2})).lead).toBe('IN USE.');
    });
});

describe('the ways out of a refusal', () => {
    const structure = (candelete: boolean): Involved => involvedOfStructure({candelete, competencycount: 2});

    it.each<[string, Parameters<typeof helpsToHide>, boolean]>([
        ['a competency with links alone', ['competency', kept({courses: 2, plans: 1}), true], false],
        ['one that people have records of', ['competency', kept({users: 1}), true], true],
        ['the same in a hidden structure', ['competency', kept({users: 1}), false], false],
        ['one that core would delete', ['competency', involvedOf(check({users: 1})), true], false],
        ['one nothing is known of', ['competency', null, true], false],
        ['a structure in use', ['structure', structure(false), true], true],
        ['a hidden structure in use', ['structure', structure(false), false], false],
        ['a structure core would delete', ['structure', structure(true), true], false],
    ])('hiding the structure is offered only where it helps: %s', (name, asked, offered) => {
        expect(helpsToHide(...asked)).toBe(offered);
    });

    it('where it is used is shown by the window for one alone, on a kind that has something and the viewer is told of', () => {
        const all = ['courses', 'activities', 'templates'] as const;
        expect(seeUseOf(kept({courses: 1, templates: 1}), [...all], 'plans')).toEqual({by: 'window', kind: 'courses'});
        expect(seeUseOf(kept({templates: 1}), [...all], 'plans')).toEqual({by: 'window', kind: 'templates'});
        // The window lists neither plans, nor people, nor badges; and says nothing to who has no access to the kind.
        expect(seeUseOf(kept({plans: 1, users: 1, badges: true}), [...all], 'plans')).toBeNull();
        expect(seeUseOf(kept({courses: 1}), ['templates'], 'courses')).toBeNull();
    });

    it('and by the lens for a branch, on what it counts already when that is a reason', () => {
        const branch = kept({descendants: 2, courses: 1, plans: 1});
        expect(seeUseOf(branch, [], 'plans')).toEqual({by: 'lens', measure: 'plans'});
        expect(seeUseOf(branch, [], 'modules')).toEqual({by: 'lens', measure: 'courses'});
        expect(seeUseOf(kept({descendants: 2, users: 1}), [], 'courses')).toBeNull();
        expect([seeUseOf(involvedOf(check({courses: 1})), ['courses'], 'courses'), seeUseOf(null, ['courses'], 'courses')])
            .toEqual([null, null]);
    });
});
