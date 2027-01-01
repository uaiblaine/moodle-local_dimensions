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
 * Tests for the panel: what it shows and in which order, for a manager, for a reader and with nothing selected.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import {IDLE, indexInsights} from '../../src/hubv2/insights';
import Panel from '../../src/hubv2/Panel';
import type {PanelActions, PanelProps} from '../../src/hubv2/Panel';
import {lookupIn, simulate} from '../../src/hubv2/simulation';
import type {Labels} from '../../src/hubv2/strings';
import type {Framework, Insights, StructureNode, UsageAccess} from '../../src/hubv2/types';
import {startUsage} from '../../src/hubv2/usage';
import type {UsageCell, UsageState} from '../../src/hubv2/usage';
import {shipped} from './shipped';
import {OUTCOME, every, planted, points, scaleOf} from './simplant';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({readUsage: jest.fn()}));

/** The strings, each its own key with its placeholders, but for those a test reads whole. */
const WORDS: Record<string, string> = {
    'hubv2_usage_courses': 'Courses', 'hubv2_usage_courses_one': 'Course',
    'hubv2_usage_activities': 'Activities', 'hubv2_usage_activities_one': 'Activity',
    'hubv2_usage_templates': 'Plan templates', 'hubv2_usage_templates_one': 'Plan template',
    'hubv2_usage_ormore': 'or more', 'hubv2_usage_opens': 'opens in a window',
    'hubv2_usage_title': 'Where “{$a}” is used', 'hubv2_related_in': 'in {$a}', 'hubv2_loadmore': 'Load {$a} more',
    'hubv2_usage_readnext': 'Read the next {$a} courses', 'hubv2_usage_readnext_one': 'Read the next course',
    'hubv2_usage_nothingyet': 'Nothing in the first {$a->read} of {$a->total} courses.',
    'hubv2_usage_nomatch': 'Nothing matches “{$a}”.', 'hubv2_usage_shown': 'Showing {$a->shown} of {$a->total}',
    'hubv2_usage_read': 'Read {$a->read} of {$a->total} courses.', 'hubv2_scale_values': '{$a->name}, {$a->count} values',
    'hubv2_searchresults': '{$a} results', 'hubv2_searchresults_one': '1 result',
};
const labels = new Proxy(WORDS, {get: (words, key) => words[String(key)] ?? String(key)}) as unknown as Labels;

const SOME: UsageAccess = {courses: 'some', activities: 'some', templates: 'some'};
const framework: Framework = {
    id: 9, shortname: 'Teaching', idnumber: 'T', description: '', competencycount: 3, canmanage: true, visible: true,
    contextname: 'System', scale: {name: 'Default', values: [
        {id: 1, name: 'No', isdefault: true, proficient: false}, {id: 2, name: 'Yes', isdefault: false, proficient: true},
    ]}, taxonomies: ['Domain', 'Competency'], taxonomyfallback: 'Competency',
};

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

/**
 * A kind that was read.
 *
 * @param {number} total Its number.
 * @param {boolean} partial Whether more may follow.
 * @returns {object} The cell, with up to five rows.
 */
const read = (total: number, partial: boolean = false): UsageCell => ({status: 'ready', list: {
    total,
    partial,
    rows: Array.from({length: Math.min(total, 5)}, (unused, at) => ({
        id: at + 1, name: `Use ${at + 1}`, code: `U${at + 1}`, course: 'Course', url: 'https://site.test/x', visible: at === 0,
    })),
}});

/**
 * The usage of a selection.
 *
 * @param {object} cells What was read of each kind.
 * @param {object} access The viewer's words.
 * @returns {object} The usage.
 */
const usage = (cells: UsageState['cells'], access: UsageAccess = SOME): UsageState =>
    ({...startUsage(access), competencyid: 1, cells});

const actions = Object.fromEntries(['run', 'reveal', 'locate', 'hide', 'fold', 'list', 'window', 'check', 'lens', 'retryUsage',
    'retryRelated', 'retryInsights', 'retrySections']
    .map((name) => [name, jest.fn()])) as unknown as Record<keyof PanelActions, jest.Mock>;

const nameRef = createRef<HTMLHeadingElement>();
const summaryRef = createRef<HTMLHeadingElement>();

/**
 * The panel with a competency nobody uses.
 *
 * @param {object} props What differs.
 * @returns {object} The panel.
 */
const panel = (props: Partial<PanelProps> = {}): React.JSX.Element => (
    <Panel labels={labels} framework={framework} node={node()} path={[]} list={null} folds={[]}
        usage={usage({courses: read(0), activities: read(0), templates: read(0)})} related={{status: 'ready', items: []}}
        insights={IDLE} lenson={false} actions={actions as unknown as PanelActions} canhide
        asrows={false} astable={false} nameRef={nameRef} hideRef={createRef()} summaryRef={summaryRef} {...props} />
);

/**
 * The titles of the panel's sections, in order.
 *
 * @returns {Array} The titles.
 */
const titles = (): string[] => screen.getAllByRole('heading', {level: 4}).map((heading) => heading.textContent ?? '');

beforeEach(() => jest.clearAllMocks());

describe('the checker, or a lens\'s list', () => {
    it('fills the panel: no number of the selected competency is drawn', () => {
        const {container, rerender} = render(panel({filled: {label: 'Rules (4)', content: <p>Findings</p>},
            back: {words: 'hubv2_lens_list_back', count: 4, onBack: jest.fn()}}));
        expect(screen.getByRole('complementary', {name: 'Rules (4)'})).toBeInTheDocument();
        expect(screen.queryByRole('button', {name: /hubv2_lens_list_back/})).toBeNull();
        expect(screen.getByText('Findings')).toBeInTheDocument();
        expect(container.querySelector('[data-region="usage"]')).toBeNull();
        rerender(panel());
        expect(container.querySelector('[data-region="usage"]')).not.toBeNull();
    });

    it('has a way back over the competency it led to, with how many it is about, and none otherwise', () => {
        const onBack = jest.fn();
        const {rerender} = render(panel({back: {words: 'hubv2_lens_list_back', count: 4, onBack}}));
        const button = screen.getByRole('button', {name: 'hubv2_lens_list_back 4'});
        // Over the name, so that it is met first.
        expect(button.compareDocumentPosition(screen.getByRole('heading', {level: 3}))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        fireEvent.click(button);
        expect(onBack).toHaveBeenCalledTimes(1);
        rerender(panel());
        expect(screen.queryByRole('button', {name: /hubv2_lens_list_back/})).toBeNull();
    });
});

describe('a competency, for a manager', () => {
    it('comes in the decided order, the rest folded', () => {
        render(panel({
            node: node({description: '<p>What is expected.</p>', bgcolor: '#1b7a4b'}),
            path: ['Resources', 'Digital › more'],
            related: {status: 'ready', items: [{id: 4, shortname: 'Access', idnumber: '', path: 'Learners', pathids: [3]}]},
            sections: {competencyid: 1, ask: 1, status: 'loaded', sections: [{
                key: 'validity', component: 'x', title: 'Validity policy', note: '', linklabel: '', linkurl: '',
                rows: [{label: 'Class', value: 'Technical', tone: ''}, {label: 'Grace days', value: '15', tone: ''}],
            }]},
        }));
        expect(screen.getByRole('heading', {level: 3})).toHaveTextContent('Selecting');
        expect(titles()).toEqual(['hubv2_done', 'hubv2_description', 'hubv2_lens_related', 'hubv2_scale Default, 2 values',
            'hubv2_appearance #1b7a4b', 'Validity policy Technical']);
        const text = document.querySelector('aside')?.textContent ?? '';
        const order = ['Resources › Digital › more', 'Courses', 'hubv2_done', 'What is expected.', 'Access in Learners'];
        expect(order.map((words) => text.indexOf(words)).every((at, index, all) => at > (all[index - 1] ?? -1))).toBe(true);
        expect(screen.queryByText('Grace days')).toBeNull();
        expect(screen.getByRole('complementary')).toHaveAttribute('aria-label', 'Selecting');
    });

    it('draws nothing that is empty, and says that no appearance is set without a press', () => {
        render(panel());
        expect(titles()).toEqual(['hubv2_done', 'hubv2_scale Default, 2 values', 'hubv2_appearance hubv2_nocolour']);
        expect(screen.queryByRole('button', {name: /hubv2_appearance/})).toBeNull();
        expect(screen.getByText('hubv2_rootlevel')).toBeInTheDocument();
    });

    it('unfolds a section on its own button, and keeps what other code finds a companion\'s section by', () => {
        const sections: PanelProps['sections'] = {competencyid: 1, ask: 1, status: 'loaded', sections: [{
            key: 'validity', component: 'x', title: 'Validity policy', note: '', linklabel: '', linkurl: '',
            rows: [{label: 'Grace days', value: '15', tone: ''}],
        }]};
        const {rerender} = render(panel({sections}));
        fireEvent.click(screen.getByRole('button', {name: 'Validity policy 15', expanded: false}));
        expect(actions.fold).toHaveBeenCalledWith('companion:validity');
        rerender(panel({sections, folds: ['companion:validity']}));
        const section = document.querySelector<HTMLElement>('[data-region="companion-section"][data-key="validity"]');
        expect(section).not.toBeNull();
        expect(within(section as HTMLElement).getByRole('button', {expanded: true})).toBeInTheDocument();
        expect(within(section as HTMLElement).getByText('Grace days')).toBeInTheDocument();
    });

    it('says how it is completed by the newest reading of its rule, whatever became of the insights since', () => {
        const all = {ruletype: 'core_competency\\competency_rule_all', ruleoutcome: 2, haschildren: true};
        const index = indexInsights({
            frameworkid: 9, readat: 2, exact: true, usagelevel: 'exact', usage: [], rules: [], relations: [], pairs: [], checks: [],
            branches: [], summary: {competencies: 3, maxdepth: 2, withrule: 0, relations: 0, findings: 0},
        });
        const {rerender} = render(panel({node: node(all)}));
        expect(screen.getByText('hubv2_done_all')).toBeInTheDocument();
        (['ready', 'loading', 'failed'] as const).forEach((status) => {
            // Somebody emptied it before the insights were read.
            rerender(panel({node: node({...all, readat: 1}), insights: {status, index}}));
            expect(screen.queryByText('hubv2_done_all')).toBeNull();
            // Somebody set it since.
            rerender(panel({node: node({...all, readat: 3}), insights: {status, index}}));
            expect(screen.getByText('hubv2_done_all')).toBeInTheDocument();
        });
    });

    it('leads from how one with a rule is completed to simulating it, whoever reads it', () => {
        const all = {ruletype: 'core_competency\\competency_rule_all', ruleoutcome: 2, haschildren: true, canmanage: false};
        const onSimulate = jest.fn();
        const {rerender} = render(panel({node: node(all), onSimulate}));
        const button = screen.getByRole('button', {name: 'hubv2_sim'});
        expect(button.closest('[data-region="completion"]')).not.toBeNull();
        fireEvent.click(button);
        expect(onSimulate).toHaveBeenCalledTimes(1);
        // Not while it is on, nor for one without a rule.
        [{node: node(all), onSimulate: null}, {node: node({haschildren: true}), onSimulate}].forEach((props) => {
            rerender(panel(props));
            expect(screen.queryByRole('button', {name: 'hubv2_sim'})).toBeNull();
        });
    });

    it('tells right under that what a simulation makes of it, by its own rule, and where the chain stops what gets past it', () => {
        const words = shipped('en');
        const of = (marks: number[], rules: Record<number, Partial<StructureNode>>, id: number): (string | null)[] => {
            const tree = planted(rules);
            const sim = simulate(marks, lookupIn(tree, null, scaleOf()));
            const {container, unmount} = render(panel({labels: words, node: node(tree.nodes[id]),
                simulated: {sim, nameOf: (one) => tree.nodes[one]?.shortname ?? ''}}));
            const section = container.querySelector('[data-region="simulation"]') as HTMLElement;
            expect(section.previousElementSibling).toHaveAttribute('data-region', 'completion');
            const told = [section.querySelector('[data-sign]')?.getAttribute('data-sign') ?? null,
                ...[...section.querySelectorAll('p')].map((line) => line.textContent)];
            unmount();
            return told;
        };
        const five = points(5, [[11, 3, 1], [12, 2, 0], [13, 3, 0]]);
        expect(of([11, 12], {'2': five}, 2)).toEqual(['byrule', 'Completed by its rule', 'Its rule completes it (5 of 5 points).']);
        expect(of([2, 11], {'2': every()}, 2)).toEqual(['marked', 'Marked as proficient', 'Its rule has 1 of 3 children.']);
        expect(of([11], {'2': every()}, 12)).toEqual(['open', 'Not proficient']);
        expect(of([12, 13], {'2': five}, 2)).toEqual(
            ['lacks', 'Not proficient', 'Its rule has 5 of 5 points, but “A” is required.']);
        expect(of([11, 12, 13], {'2': every(OUTCOME.recommend)}, 2)).toEqual(['stops', 'Not proficient',
            'Its rule asks for a review (3 of 3 children).',
            'The chain stops here. Mark it to see what follows once a person rates it proficient.']);
        render(panel());
        expect(document.querySelector('[data-region="simulation"]')).toBeNull();
    });

    it('lists the values of its own scale, and the framework\'s when it uses that one', () => {
        const own = [{id: 1, name: 'Steady', isdefault: false, proficient: true}];
        const {rerender} = render(panel({node: node({scale: 'Steps', scalevalues: own}), folds: ['scale']}));
        expect(screen.getByText('Steady')).toBeInTheDocument();
        rerender(panel({folds: ['scale']}));
        expect(screen.getByText('Yes')).toBeInTheDocument();
        // A server that does not say which values: the name alone, and nothing to open.
        rerender(panel({node: node({scale: 'Steps', scalevalues: undefined}), folds: ['scale']}));
        expect(titles()).toContain('hubv2_scale Steps');
        expect(screen.queryByRole('button', {name: /hubv2_scale/})).toBeNull();
    });

    it('has the panel\'s own two buttons and no action on the item', () => {
        const {rerender} = render(panel());
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_panel_locate'}));
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_panel_hide'}));
        expect([actions.locate, actions.hide].map((action) => action.mock.calls.length)).toEqual([1, 1]);
        ['hubv2_edit', 'hubv2_delete', 'managecompetencies_addchild'].forEach((name) =>
            expect(screen.queryByRole('button', {name})).toBeNull());
        rerender(panel({canhide: false}));
        expect(screen.queryByRole('button', {name: 'hubv2_panel_hide'})).toBeNull();
    });
});

describe('the numbers', () => {
    it('are text at zero, open a list up to five, and a window above or when they are a floor', () => {
        const {rerender} = render(panel({usage: usage({courses: read(0), activities: read(1), templates: read(5)})}));
        expect(screen.queryByRole('button', {name: /Courses/})).toBeNull();
        expect(document.querySelector('[data-region="usage"]')).toHaveTextContent('0 Courses');
        fireEvent.click(screen.getByRole('button', {name: '1 Activity', expanded: false}));
        expect(actions.list).toHaveBeenLastCalledWith('activities');
        expect(screen.getByRole('button', {name: '5 Plan templates', expanded: false})).toBeInTheDocument();
        rerender(panel({usage: usage({courses: read(6), activities: read(2, true), templates: read(0)})}));
        const courses = screen.getByRole('button', {name: '6 Courses , opens in a window'});
        expect(courses).toHaveAttribute('aria-haspopup', 'dialog');
        fireEvent.click(courses);
        expect(actions.window).toHaveBeenLastCalledWith('courses');
        fireEvent.click(screen.getByRole('button', {name: /^2\+? or more Activities/}));
        expect(actions.window).toHaveBeenLastCalledWith('activities');
    });

    it('open one list at a time, close it with a second press, and keep it for the next competency that has few', () => {
        const some = usage({courses: read(2), activities: read(3), templates: read(6)});
        const {rerender} = render(panel({usage: some, list: 'courses'}));
        expect(screen.getAllByRole('button', {expanded: true}).map((button) => button.textContent)).toEqual(['2 Courses']);
        expect(document.querySelectorAll('[data-region="usage-list"] li')).toHaveLength(2);
        expect(screen.getByRole('link', {name: 'Use 1 core:opensinnewwindow'})).toHaveAttribute('target', '_blank');
        fireEvent.click(screen.getByRole('button', {name: '2 Courses'}));
        expect(actions.list).toHaveBeenLastCalledWith(null);
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_usage_seewindow'}));
        expect(actions.window).toHaveBeenLastCalledWith('courses');
        // The next one has nine of them: nothing opens by itself, and the choice stays for the one after.
        rerender(panel({usage: usage({courses: read(9), activities: read(3), templates: read(0)}), list: 'courses'}));
        expect(document.querySelector('[data-region="usage-list"]')).toBeNull();
        rerender(panel({usage: usage({courses: read(4), activities: read(3), templates: read(0)}), list: 'courses'}));
        expect(document.querySelectorAll('[data-region="usage-list"] li')).toHaveLength(4);
    });

    it('show the tree\'s courses before the answer, their list grey, and a grey box for the others', () => {
        const waiting: UsageCell = {status: 'loading', list: null};
        const state = usage({courses: waiting, activities: waiting, templates: waiting});
        render(panel({node: node({coursecount: 3}), usage: state, list: 'courses'}));
        expect(screen.getByRole('button', {name: '3 Courses', expanded: true})).toBeInTheDocument();
        expect(document.querySelectorAll('.local-dimensions-hubv2-number[aria-busy]')).toHaveLength(2);
        expect(document.querySelector('[data-region="usage-list"] [aria-busy]')).toHaveTextContent('hubv2_usage_loading');
    });

    it('take columns where the panel is wide', () => {
        const two = usage({courses: read(2), activities: read(0), templates: read(2)});
        render(panel({usage: two, list: 'templates', astable: true}));
        const table = screen.getByRole('table', {name: 'Plan templates'});
        expect(within(table).getAllByRole('columnheader').map((head) => head.textContent))
            .toEqual(['hubv2_usage_col_template', 'central_usage_col_status']);
        expect(within(table).getAllByRole('cell').map((cell) => cell.textContent))
            .toEqual(['Use 1 core:opensinnewwindow', 'tool_lp:visible', 'Use 2 core:opensinnewwindow', 'tool_lp:hidden']);
    });

    it('say in one status what could not be read, and read it again', () => {
        render(panel({usage: usage({courses: read(1), activities: {status: 'failed', list: null}, templates: read(1)})}));
        expect(screen.getByRole('status')).toHaveTextContent('hubv2_usage_failed');
        fireEvent.click(within(screen.getByRole('status')).getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(actions.retryUsage).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('button', {name: '1 Course'})).toBeInTheDocument();
    });

    it('hand the focus on when the list that had it closes', () => {
        const {rerender} = render(panel({usage: usage({courses: read(1), activities: read(0), templates: read(0)}),
            list: 'courses'}));
        screen.getByRole('link').focus();
        rerender(panel({usage: usage({courses: read(7), activities: read(0), templates: read(0)}), list: 'courses'}));
        expect(screen.getByRole('button', {name: /7 Courses/})).toHaveFocus();
        // No number left to press.
        rerender(panel({usage: usage({courses: read(0), activities: read(0), templates: read(0)}), list: 'courses'}));
        expect(screen.getByRole('heading', {level: 3})).toHaveFocus();
    });

    it('hand the focus of the button that tries again to the panel\'s name, and never take one that left', () => {
        const failed = usage({courses: read(1), activities: {status: 'failed', list: null}, templates: read(1)});
        const trying = usage({courses: read(1), activities: {status: 'loading', list: null}, templates: read(1)});
        const {rerender} = render(panel({usage: failed}));
        screen.getByRole('button', {name: 'hubv2_insights_retry'}).focus();
        rerender(panel({usage: trying}));
        expect(screen.getByRole('heading', {level: 3})).toHaveFocus();
        rerender(panel({usage: failed}));
        const again = screen.getByRole('button', {name: 'hubv2_insights_retry'});
        again.focus();
        again.blur();
        rerender(panel({usage: trying}));
        expect(document.body).toHaveFocus();
    });
});

describe('what the viewer may not see', () => {
    it('is one sentence in the numbers\' place for a reader: no box, no zero, no empty row', () => {
        render(panel({
            node: node({canmanage: false, coursecount: 4}),
            usage: usage({}, {courses: 'none', activities: 'none', templates: 'none'}),
        }));
        const section = document.querySelector('[data-region="usage"]');
        expect(section).toHaveTextContent('hubv2_usagehubv2_usage_noaccess');
        expect(section?.querySelectorAll('button, .local-dimensions-hubv2-number')).toHaveLength(0);
        expect(titles()).toEqual(['hubv2_usage', 'hubv2_done', 'hubv2_scale Default, 2 values']);
        expect(screen.getByRole('button', {name: 'hubv2_panel_hide'})).toBeInTheDocument();
    });

    it('is named beside what they may, with a line that never says how much', () => {
        render(panel({usage: usage({templates: read(2)}, {courses: 'none', activities: 'none', templates: 'some'})}));
        const section = document.querySelector('[data-region="usage"]') as HTMLElement;
        expect(section.querySelectorAll('.local-dimensions-hubv2-number')).toHaveLength(1);
        expect(within(section).getByText('hubv2_usage_noaccess_courses')).toBeInTheDocument();
        expect(within(section).getByText('hubv2_usage_scoped')).toBeInTheDocument();
        expect(section).not.toHaveTextContent('Courses');
    });

    it('goes unsaid when nothing can be left out', () => {
        const all: UsageAccess = {courses: 'all', activities: 'all', templates: 'all'};
        render(panel({usage: usage({courses: read(1), activities: read(1), templates: read(1)}, all)}));
        expect(screen.queryByText('hubv2_usage_scoped')).toBeNull();
    });
});

describe('the relations', () => {
    it('are not drawn while they are read, and say when they could not be', () => {
        const {rerender} = render(panel({related: {status: 'loading', items: []}}));
        expect(document.querySelector('[data-region="related"]')).toBeNull();
        rerender(panel({related: {status: 'failed', items: []}}));
        fireEvent.click(screen.getByRole('button', {name: 'hubv2_insights_retry'}));
        expect(actions.retryRelated).toHaveBeenCalledTimes(1);
    });

    it('take the focus of the button that tries again, or give it to the panel\'s name when there are none', () => {
        const items = [{id: 4, shortname: 'Access', idnumber: '', path: 'Learners', pathids: [3]}];
        const {rerender} = render(panel({related: {status: 'failed', items: []}}));
        screen.getByRole('button', {name: 'hubv2_insights_retry'}).focus();
        rerender(panel({related: {status: 'ready', items}}));
        expect(screen.getByRole('heading', {name: 'hubv2_lens_related'})).toHaveFocus();
        rerender(panel({related: {status: 'failed', items: []}}));
        screen.getByRole('button', {name: 'hubv2_insights_retry'}).focus();
        rerender(panel({related: {status: 'ready', items: []}}));
        expect(screen.getByRole('heading', {level: 3})).toHaveFocus();
    });
});

describe('the framework, with nothing selected', () => {
    /**
     * The insights with a summary.
     *
     * @param {object} summary The numbers.
     * @returns {object} The insights, read.
     */
    const insights = (summary: Partial<Insights['summary']>): PanelProps['insights'] => ({status: 'ready', index: indexInsights({
        frameworkid: 9, exact: true, usagelevel: 'exact', usage: [], rules: [], relations: [], pairs: [], checks: [], branches: [],
        summary: {competencies: 3, maxdepth: 2, withrule: 0, relations: 0, findings: 0, ...summary},
    })});

    it('leads from each number to where it is told, and draws no zero', () => {
        render(panel({node: null, insights: insights({findings: 1, relations: 5})}));
        const [findings, relations, ...others] = within(screen.getByRole('list')).getAllByRole('button');
        expect(others).toEqual([]);
        expect(findings).toHaveTextContent('1 hubv2_goto_findings_one');
        fireEvent.click(findings);
        fireEvent.click(relations);
        expect(actions.check).toHaveBeenCalledTimes(1);
        expect(actions.lens).toHaveBeenCalledWith('relations');
    });

    it('says when there is nothing yet, and reads again what failed, as a status', () => {
        const {rerender} = render(panel({node: null, insights: insights({})}));
        expect(screen.getByText('hubv2_goto_none')).toBeInTheDocument();
        rerender(panel({node: null, insights: {status: 'failed', index: null}}));
        expect(screen.queryByRole('alert')).toBeNull();
        // One line and a link, as the panel's other failures: nobody asked for this reading.
        const status = screen.getByRole('status');
        const again = within(status).getByRole('button');
        expect(status).toHaveClass('local-dimensions-hubv2-failed', {exact: true});
        expect(again).toHaveClass('btn-link');
        again.focus();
        fireEvent.click(again);
        expect(actions.retryInsights).toHaveBeenCalledTimes(1);
        rerender(panel({node: null, insights: {status: 'loading', index: null}}));
        expect(screen.getByRole('heading', {name: 'hubv2_summary_title'})).toHaveFocus();
    });

    it('says what it is, and folds its levels and its scale', () => {
        render(panel({node: null, framework: {...framework, description: '<p>Reviewed.</p>'}, folds: ['levels']}));
        expect(document.querySelector('[data-region="framework-visibility"]')).toHaveTextContent(/^tool_lp:visible$/);
        expect(screen.getByText('Reviewed.')).toBeInTheDocument();
        expect(titles()).toEqual(['hubv2_description', 'hubv2_summary_title', 'hubv2_summary_levels Domain, Competency',
            'hubv2_scale Default, 2 values']);
        expect(screen.queryByRole('button', {name: 'hubv2_panel_locate'})).toBeNull();
    });
});

describe('what is said of a reading that failed', () => {
    it('is left to the legend while a lens is on, and is a status without one', () => {
        const failed = {node: null, insights: {status: 'failed' as const, index: null}};
        const {rerender} = render(panel({...failed, lenson: true}));
        expect(screen.getByText('hubv2_insights_failed')).toBeInTheDocument();
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
        rerender(panel(failed));
        expect(screen.getByRole('status')).toHaveTextContent('hubv2_insights_failed');
    });

    it('has the companion sections asked for again, the focus going to the name with the button', () => {
        const lost: PanelProps['sections'] = {competencyid: 1, ask: 1, status: 'failed', sections: []};
        const {rerender} = render(panel({sections: lost}));
        const again = within(screen.getByRole('status')).getByRole('button', {name: 'hubv2_insights_retry'});
        again.focus();
        fireEvent.click(again);
        expect(actions.retrySections).toHaveBeenCalledTimes(1);
        rerender(panel({sections: {...lost, ask: 2, status: 'loading'}}));
        expect(nameRef.current).toHaveFocus();
    });
});
