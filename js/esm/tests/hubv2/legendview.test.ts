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
 * Tests for what the legend of a lens says, before and after its answer, and for what is announced of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {IDLE, indexInsights} from '../../src/hubv2/insights';
import type {InsightsState, Lens, Measure} from '../../src/hubv2/insights';
import {legendSaid, lensLegend, listsNothing} from '../../src/hubv2/legendview';
import type {LegendView} from '../../src/hubv2/legendview';
import type {Drawn} from '../../src/hubv2/mapview';
import type {Labels} from '../../src/hubv2/strings';
import type {Insights} from '../../src/hubv2/types';

const labels = new Proxy({
    'hubv2_lens_usageof': '{$a}, children not counted', 'hubv2_lens_measure_courses': 'Courses',
    'hubv2_lens_measure_modules': 'Activities', 'hubv2_lens_usage': 'Usage', 'hubv2_lens_rules': 'Rules',
    'hubv2_lens_relations': 'Relations', 'hubv2_cmd_lensusage': 'Lens: usage', 'hubv2_cmd_lensrules': 'Lens: rules',
    'hubv2_cmd_lensnone': 'No lens', 'hubv2_lens_bucket_unused': 'Not used', 'hubv2_lens_bucket_low': '1 to 2',
    'hubv2_lens_bucket_mid': '3 to 5', 'hubv2_lens_bucket_high': '6 or more', 'hubv2_lens_bucket_used': 'Used',
    'hubv2_lens_rule_with': 'With a rule', 'hubv2_lens_rule_cannotfire': 'Can never fire',
    'hubv2_lens_rule_without': 'Without a rule', 'hubv2_lens_rulelist': 'Rules ({$a})', 'hubv2_lens_rules_empty': 'No rule here.',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

const RULE = {type: 'points', label: 'Points', outcome: 'none', required: 3, available: 3, requiredchildren: 0, children: [],
    canfire: true};

/**
 * The insights, read.
 *
 * @param {object} extra Fields of the answer to override.
 * @returns {object} The store.
 */
const ready = (extra: Partial<Insights> = {}): InsightsState => ({status: 'ready', index: indexInsights({
    frameworkid: 1, exact: true, usagelevel: 'exact',
    usage: [{competencyid: 1, courses: 1, modules: 0, templates: 0, plans: 0},
        {competencyid: 2, courses: 9, modules: 4, templates: 0, plans: 0}],
    rules: [{...RULE, competencyid: 1}, {...RULE, competencyid: 2, canfire: false}],
    relations: [{competencyid: 1, count: 1}, {competencyid: 3, count: 1}], pairs: [{a: 1, b: 3}], checks: [], branches: [],
    summary: {competencies: 10, maxdepth: 2, withrule: 2, relations: 1, findings: 0}, ...extra,
})});

/**
 * A lens's legend.
 *
 * @param {string} lens The lens.
 * @param {object} state The insights.
 * @param {string} measure The measure.
 * @returns {object} The legend.
 */
const legend = (lens: Lens, state: InsightsState, measure: Measure = 'courses'): LegendView =>
    lensLegend(labels, lens, state, measure) as LegendView;

/**
 * The totals of a legend, by entry.
 *
 * @param {object} view The legend.
 * @returns {Array} The totals.
 */
const counts = (view: LegendView): [string, number | null][] => view.entries.map((entry) => [entry.key, entry.count]);

describe('the legend', () => {
    it('is none without a lens', () => {
        expect(lensLegend(labels, 'none', ready(), 'courses')).toBeNull();
    });

    it('of usage is called after the measure, and says beside it that a parent counts its own alone', () => {
        const view = legend('usage', ready(), 'modules');
        expect([view.title, view.about]).toEqual(['Activities', 'Activities, children not counted']);
        expect(counts(view)).toEqual([['unused', 9], ['low', 0], ['mid', 1], ['high', 0]]);
        expect(view.list).toEqual({label: 'hubv2_lens_list_usage', title: 'hubv2_lens_unusedlist', count: 9});
        expect(view.notice).toBe('');
    });

    it('of usage tells who is told presence alone, and who is told none', () => {
        const presence = legend('usage', ready({usagelevel: 'presence'}));
        expect(counts(presence)).toEqual([['unused', 8], ['used', 2]]);
        expect(presence.notice).toBe('hubv2_lens_usage_presence');
        expect(legend('usage', ready({usagelevel: 'none', usage: []}))).toEqual({title: 'Usage', about: '', entries: [],
            notice: 'hubv2_lens_usage_none', status: 'ready', list: null});
    });

    it('of rules explains the look of what a rule counts, which it has no total of', () => {
        const view = legend('rules', ready());
        expect(counts(view)).toEqual([['fire', 1], ['cannotfire', 1], ['counted', null], ['without', 8]]);
        expect(view.entries[2]).toMatchObject({swatch: 'local-dimensions-hubv2-lens-counted', line: 'solid', row: null});
        expect(view.list).toEqual({label: 'hubv2_lens_list_rules', title: 'Rules (2)', count: 2});
    });

    it('of relations has a sign for a line that leads elsewhere, only while one does, and counts none of them', () => {
        const [plain, away] = [false, true].map((on) => lensLegend(labels, 'relations', ready(), 'courses', on));
        const lines = (view: typeof plain) => view?.entries.filter(({line}) => line)
            .map(({key, line, count}) => [key, line, count]);
        expect(lines(plain)).toEqual([['pairs', 'dashed', 1]]);
        expect(lines(away)).toEqual([['pairs', 'dashed', 1], ['away', 'dotted', null]]);
        // The tree has no lines, and what is announced only counts.
        expect(away?.entries.find(({key}) => key === 'away')?.row).toBeNull();
        expect(legendSaid(labels, 'relations', away)).toBe(legendSaid(labels, 'relations', plain));
    });

    it('of relations has the dashed line between two', () => {
        const view = legend('relations', ready());
        expect(counts(view)).toEqual([['related', 2], ['pairs', 1], ['unrelated', 8]]);
        expect(view.entries[1]).toMatchObject({swatch: '', line: 'dashed', row: null});
        expect(view.list?.count).toBe(1);
    });

    it('has nothing to list where there is nothing', () => {
        expect(legend('rules', ready({rules: []}))).toMatchObject({entries: [], notice: 'No rule here.', list: null});
        expect(legend('relations', ready({pairs: [], relations: []}))).toMatchObject({entries: [], list: null,
            notice: 'hubv2_lens_pairs_empty'});
        const all = [{competencyid: 1, courses: 1, modules: 0, templates: 0, plans: 0}];
        const {summary} = (ready().index as NonNullable<InsightsState['index']>).answer;
        expect(legend('usage', ready({usage: all, summary: {...summary, competencies: 1}})).list).toBeNull();
    });

    it('says that nothing is left to list only once there is an answer', () => {
        const none = ready({rules: []});
        expect(listsNothing(none.index, legend('rules', none))).toBe(true);
        expect(listsNothing(ready().index, legend('rules', ready()))).toBe(false);
        expect(listsNothing(null, legend('rules', IDLE))).toBe(false);
        // No lens has no list.
        expect(listsNothing(ready().index, null)).toBe(true);
    });

    it('waits for its answer, and keeps the last one while a newer is read or fails', () => {
        expect(legend('rules', IDLE)).toMatchObject({title: 'Rules', status: 'reading', entries: [], list: null});
        expect(legend('usage', {status: 'loading', index: null}).title).toBe('Courses');
        expect(legend('rules', {status: 'failed', index: null})).toMatchObject({status: 'failed', entries: []});
        const {index} = ready();
        expect(legend('rules', {status: 'loading', index})).toMatchObject({status: 'ready', entries: {length: 4}});
        expect(legend('rules', {status: 'failed', index})).toMatchObject({status: 'failed', entries: {length: 4}});
    });
});

describe('what is announced', () => {
    it('is the lens, what it counts and each total, and no entry without one', () => {
        expect(legendSaid(labels, 'usage', legend('usage', ready())))
            .toBe('Lens: usage. Courses, children not counted. Not used: 8, 1 to 2: 1, 3 to 5: 0, 6 or more: 1');
        expect(legendSaid(labels, 'rules', legend('rules', ready())))
            .toBe('Lens: rules. With a rule: 1, Can never fire: 1, Without a rule: 8');
        expect(legendSaid(labels, 'rules', legend('rules', ready({rules: []})))).toBe('Lens: rules. No rule here.');
        expect(legendSaid(labels, 'none', null)).toBe('No lens');
    });
});

it('says of a board that the current one\'s lines alone are drawn, and has no line of the hierarchy to explain', () => {
    const on = (lens: 'relations' | 'rules', drawn: Drawn): LegendView =>
        lensLegend(labels, lens, ready(), 'courses', false, drawn) as LegendView;
    const ways: Drawn[] = ['columns', 'board', 'network'];
    expect(ways.map((drawn) => on('relations', drawn).notice)).toEqual(['', labels.hubv2_board_lines, '']);
    expect(ways.map((drawn) => on('rules', drawn).entries.find(({key}) => key === 'counted')?.line)).toEqual(['solid', null, null]);
    expect(on('relations', 'board').entries).toEqual(on('relations', 'columns').entries);
});
