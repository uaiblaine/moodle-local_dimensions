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

import {completionOf} from '../../src/hubv2/completion';
import type {Labels} from '../../src/hubv2/strings';
import type {InsightRule, StructureNode} from '../../src/hubv2/types';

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
    children: [], canfire: false,
};

describe('how a competency is completed', () => {
    it('says that there is no rule, and with children that they do not count', () => {
        expect(completionOf(labels, node(), null, [])).toEqual({main: 'No rule', more: [], never: false});
        expect(completionOf(labels, node({haschildren: true}), null, []).more)
            .toEqual(['Completing its children does not complete it.']);
    });

    it('names what each rule asks, and each outcome', () => {
        const all = node({ruletype: 'core_competency\\competency_rule_all'});
        expect([0, 1, 2, 3].map((ruleoutcome) => completionOf(labels, {...all, ruleoutcome}, null, []).more[0]))
            .toEqual(['Nothing.', 'Evidence.', 'Completes.', 'Asks.']);
        expect(completionOf(labels, all, null, []).main).toBe('Complete every child competency');
        const points = completionOf(labels, node({ruletype: POINTS, ruleoutcome: 2, ruleconfig: config}), null, []);
        expect(points.main).toBe('Reach 5 points in its children');
        expect(points.more).toEqual(['Its children give up to 7 points.', '1 child is required.', 'Completes.']);
        const other = node({ruletype: 'local_x\\competency_rule_other', rulelabel: 'Another rule'});
        expect(completionOf(labels, other, null, [])).toEqual({main: 'Another rule', more: ['Nothing.'], never: false});
    });

    it('does not say that a rule completes it when the value it gives is not proficient', () => {
        const scale = [{id: 1, name: 'Not yet', isdefault: true, proficient: false}, {id: 2, name: 'Done', isdefault: false,
            proficient: true}];
        const all = {ruletype: 'core_competency\\competency_rule_all'};
        const said = [1, 2, 3].map((ruleoutcome) => completionOf(labels, node({...all, ruleoutcome}), null, scale).more[0]);
        expect(said).toEqual(['Evidence.', 'Not yet completes nothing.', 'Asks.']);
        const rule: InsightRule = {...known, type: 'all', outcome: 'complete', canfire: true};
        expect(completionOf(labels, node({...all, ruleoutcome: 2}), rule, scale).more).toEqual(['Not yet completes nothing.']);
        // The control: the same scale with a default value that is.
        const good = scale.map((value) => ({...value, isdefault: value.proficient}));
        expect(completionOf(labels, node({...all, ruleoutcome: 2}), rule, good).more).toEqual(['Completes.']);
    });

    it('takes the framework\'s insights over the configuration, which does not know of a child that is gone', () => {
        const said = completionOf(labels, node({ruletype: POINTS, ruleoutcome: 2, ruleconfig: config}), known, []);
        expect(said.more[0]).toBe('Its children give up to 4 points.');
        expect(said.never).toBe(true);
        // The control: nothing says never while the insights are not read.
        expect(completionOf(labels, node({ruletype: POINTS, ruleconfig: config}), null, []).never).toBe(false);
    });

    it.each(['', 'not json', '[]', '{"base":null,"competencies":{}}', '{"base":{"points":"x"},"competencies":[null,3]}'])(
        'survives a configuration that does not read: %s',
        (ruleconfig) => {
            const said = completionOf(labels, node({ruletype: POINTS, ruleoutcome: 1, ruleconfig}), null, []);
            expect(said.main).toBe('Reach 0 points in its children');
            expect(said.more).toEqual(['Its children give up to 0 points.', 'Evidence.']);
        }
    );
});
