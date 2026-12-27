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
 * Tests for how the panel says a competency is completed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {completionOf, ruleAt} from '../../src/hubv2/completion';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsIndex} from '../../src/hubv2/insights';
import type {Labels} from '../../src/hubv2/strings';
import type {InsightRule, Insights, ScaleValue, StructureNode} from '../../src/hubv2/types';

const labels: Labels = Object.fromEntries([
    ['managecompetencies_norule', 'No rule'],
    ['hubv2_done_norule', 'Completing its children does not complete it.'],
    ['hubv2_done_all', 'Complete every child competency'],
    ['hubv2_done_points', 'Reach {$a} points in its children'],
    ['hubv2_done_points_one', 'Reach 1 point in its children'],
    ['hubv2_done_available', 'Its children give up to {$a} points.'],
    ['hubv2_done_available_one', 'Its children give up to 1 point.'],
    ['hubv2_done_required', '{$a} children are required.'],
    ['hubv2_done_required_one', '1 child is required.'],
    ['hubv2_done_nothing', 'Nothing.'],
    ['hubv2_done_evidence', 'Evidence.'],
    ['hubv2_done_complete', 'Completes.'],
    ['hubv2_done_recommend', 'Asks.'],
    ['hubv2_rule_notproficient', '{$a} completes nothing.'],
]);

/**
 * A competency.
 *
 * @param {object} fields What differs from a plain one.
 * @returns {object} The node.
 */
const node = (fields: Partial<StructureNode> = {}): StructureNode => ({
    id: 1, parentid: 0, shortname: 'Selecting', idnumber: 'C-1', taxonomy: 'Competency', scale: 'Default', scalevalues: [],
    description: '', coursecount: 0, activitycount: null, templatecount: 0, depth: 0, indent: 0, haschildren: false,
    canmanage: true, ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '',
    bgcolor: '', textcolor: '', ...fields,
});

const POINTS = 'core_competency\\competency_rule_points';
const config = JSON.stringify({base: {points: 5}, competencies: [
    {id: 2, points: 4, required: 1}, {id: 3, points: 3, required: 0},
]});
const known: InsightRule = {
    competencyid: 1, type: 'points', label: 'Points', outcome: 'complete', required: 5, available: 4, requiredchildren: 1,
    children: [{id: 2, points: 4, required: true}], canfire: false,
};

/**
 * The framework's insights with some rules.
 *
 * @param {Array} rules The rules.
 * @param {number|undefined} readat Their place in the order of the readings.
 * @returns {object} The index.
 */
const insights = (rules: InsightRule[], readat?: number): InsightsIndex => indexInsights({
    frameworkid: 1, readat, exact: true, usagelevel: 'none', usage: [], rules, relations: [], pairs: [], checks: [], branches: [],
    summary: {competencies: 3, maxdepth: 2, withrule: rules.length, relations: 0, findings: 0},
} as Insights);

/**
 * What the panel says of a competency.
 *
 * @param {object} one The competency.
 * @param {object|null} rule What the insights say of its rule, null while they are not read.
 * @param {Array} values The values of its scale.
 * @returns {object} What it says.
 */
const said = (one: StructureNode, rule: InsightRule | null, values: ScaleValue[]) =>
    completionOf(labels, one, ruleAt(one, rule && insights([rule])), values);

describe('how a competency is completed', () => {
    it('says that there is no rule, and with children that they do not count', () => {
        expect(said(node(), null, [])).toEqual({main: 'No rule', more: [], never: false});
        expect(said(node({haschildren: true}), null, []).more)
            .toEqual(['Completing its children does not complete it.']);
    });

    it('names what each rule asks, and each outcome', () => {
        const all = node({ruletype: 'core_competency\\competency_rule_all'});
        expect([0, 1, 2, 3].map((ruleoutcome) => said({...all, ruleoutcome}, null, []).more[0]))
            .toEqual(['Nothing.', 'Evidence.', 'Completes.', 'Asks.']);
        expect(said(all, null, []).main).toBe('Complete every child competency');
        const points = said(node({ruletype: POINTS, ruleoutcome: 2, ruleconfig: config}), null, []);
        expect(points.main).toBe('Reach 5 points in its children');
        expect(points.more).toEqual(['Its children give up to 7 points.', '1 child is required.', 'Completes.']);
        const other = node({ruletype: 'local_x\\competency_rule_other', rulelabel: 'Another rule'});
        expect(said(other, null, [])).toEqual({main: 'Another rule', more: ['Nothing.'], never: false});
    });

    it('does not say that a rule completes it when the value it gives is not proficient', () => {
        const scale = [{id: 1, name: 'Not yet', isdefault: true, proficient: false}, {id: 2, name: 'Done', isdefault: false,
            proficient: true}];
        const all = {ruletype: 'core_competency\\competency_rule_all'};
        const words = [1, 2, 3].map((ruleoutcome) => said(node({...all, ruleoutcome}), null, scale).more[0]);
        expect(words).toEqual(['Evidence.', 'Not yet completes nothing.', 'Asks.']);
        const rule: InsightRule = {...known, type: 'all', outcome: 'complete', canfire: true};
        expect(said(node({...all, ruleoutcome: 2}), rule, scale).more).toEqual(['Not yet completes nothing.']);
        // The control: the same scale with a default value that is.
        const good = scale.map((value) => ({...value, isdefault: value.proficient}));
        expect(said(node({...all, ruleoutcome: 2}), rule, good).more).toEqual(['Completes.']);
    });

    it('takes the framework\'s insights over the configuration, which does not know of a child that is gone', () => {
        const words = said(node({ruletype: POINTS, ruleoutcome: 2, ruleconfig: config}), known, []);
        expect(words.more[0]).toBe('Its children give up to 4 points.');
        expect(words.never).toBe(true);
        // The control: nothing says never while the insights are not read.
        expect(said(node({ruletype: POINTS, ruleconfig: config}), null, []).never).toBe(false);
    });

    it.each(['', 'not json', '[]', '{"base":null,"competencies":{}}', '{"base":{"points":"x"},"competencies":[null,3]}'])(
        'survives a configuration that does not read: %s',
        (ruleconfig) => {
            const words = said(node({ruletype: POINTS, ruleoutcome: 1, ruleconfig}), null, []);
            expect(words.main).toBe('Reach 0 points in its children');
            expect(words.more).toEqual(['Its children give up to 0 points.', 'Evidence.']);
        }
    );
});

describe('the rule a competency has', () => {
    const own = node({ruletype: 'core_competency\\competency_rule_all', ruleoutcome: 2, rulelabel: 'All', haschildren: true});
    const asks: InsightRule = {...known, type: 'all', label: 'All', outcome: 'recommend', required: 0, available: 0, children: [],
        canfire: true};

    it('is none once the insights know of none, and its own while they are not read', () => {
        expect(ruleAt(own, null)).toEqual({type: 'all', label: 'All', outcome: 'complete', needed: 0, available: 0, listed: [],
            never: false});
        expect(ruleAt(own, insights([], 1))).toBeNull();
        expect(ruleAt(node(), insights([asks], 1))?.outcome).toBe('recommend');
        expect(ruleAt(node(), null)).toBeNull();
    });

    it('is the one of the reading that was asked for last', () => {
        const at = (mine: number, theirs: number) => ruleAt({...own, readat: mine}, insights([asks], theirs))?.outcome;
        expect([at(1, 2), at(3, 2), at(3, 4)]).toEqual(['recommend', 'complete', 'recommend']);
        // Emptied since, by whoever added a child.
        expect(ruleAt({...own, ...{ruletype: null, ruleoutcome: 0}, readat: 3}, insights([asks], 2))).toBeNull();
    });

    it('can never be met with fewer points than it asks, with no child listed, and of all children without one', () => {
        const never = (ruleconfig: string | null, over: Partial<StructureNode> = {}) =>
            ruleAt(node({ruletype: POINTS, ruleoutcome: 2, ruleconfig, haschildren: true, ...over}), null)?.never;
        const listing = (needed: number) =>
            JSON.stringify({base: {points: needed}, competencies: [{id: 2, points: 4, required: 0}]});
        expect([never(listing(5)), never(listing(4)), never('{"base":{"points":0}}')]).toEqual([true, false, true]);
        const all = {ruletype: 'core_competency\\competency_rule_all'};
        expect([never(null, {...all, haschildren: false}), never(null, all)]).toEqual([true, false]);
    });

    it('does nothing for an outcome core does not have', () => {
        expect([7, 1].map((ruleoutcome) => ruleAt({...own, ruleoutcome}, null)?.outcome)).toEqual(['none', 'evidence']);
        expect(ruleAt(node(), insights([{...asks, outcome: 'explode'}]))?.outcome).toBe('none');
    });
});
