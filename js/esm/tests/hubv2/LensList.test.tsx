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
 * Tests for the list of what a lens is about: what each lens lists and in what order, its pages, where it was left, and what
 * takes the focus of a control that goes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsState} from '../../src/hubv2/insights';
import {lensLegend} from '../../src/hubv2/legendview';
import type {LegendView} from '../../src/hubv2/legendview';
import LensList from '../../src/hubv2/LensList';
import type {LensListProps} from '../../src/hubv2/LensList';
import type {Labels} from '../../src/hubv2/strings';
import type {Insights} from '../../src/hubv2/types';

const labels = new Proxy({
    'hubv2_cmd_lensrules': 'Lens: rules', 'hubv2_lens_rulelist': 'Rules ({$a})', 'hubv2_lens_unusedlist': 'Not used ({$a})',
    'hubv2_lens_pairs': 'Related pairs ({$a})', 'hubv2_lens_usageof': '{$a}, children not counted',
    'hubv2_lens_measure_courses': 'Courses', 'hubv2_lens_rule_points': '{$a->required} of {$a->available} points',
    'hubv2_lens_rule_cannotfire': 'Can never fire', 'hubv2_lens_pair': '{$a->a} and {$a->b}',
    'hubv2_lens_unused_partial': 'Open more branches', 'hubv2_showmore': 'Show {$a} more',
    'hubv2_lens_list_close': 'Close the list', 'hubv2_insights_retry': 'Try again',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

const RULE = {type: 'points', label: 'Points', outcome: 'none', required: 6, available: 8, requiredchildren: 0, children: [],
    canfire: true};
const USE = {courses: 1, modules: 0, templates: 0, plans: 0};

/**
 * The insights, read: 1 and 2 are used, 3 and 4 are not.
 *
 * @param {object} extra Fields of the answer to override.
 * @returns {object} The store.
 */
const ready = (extra: Partial<Insights> = {}): InsightsState => ({status: 'ready', index: indexInsights({
    frameworkid: 1, exact: true, usagelevel: 'exact',
    usage: [{...USE, competencyid: 1}, {...USE, competencyid: 2}],
    rules: [{...RULE, competencyid: 1}, {...RULE, competencyid: 2, type: 'all', label: 'All children are complete'},
        {...RULE, competencyid: 3, required: 9, canfire: false}],
    relations: [], pairs: [{a: 1, b: 3}, {a: 1, b: 4}], checks: [], branches: [],
    summary: {competencies: 4, maxdepth: 1, withrule: 3, relations: 2, findings: 0}, ...extra,
})});

const onName = jest.fn();
const onClose = jest.fn();
const need = jest.fn();
const headingRef = createRef<HTMLHeadingElement>();

/**
 * The list.
 *
 * @param {object} extra Props to override.
 * @returns {object} The list.
 */
const list = (extra: Partial<LensListProps> = {}): ReactNode => {
    const {lens = 'rules', state = ready()} = extra;
    return (
        <LensList labels={labels} lens={lens} state={state} measure="courses" loaded={[1, 2, 3, 4]}
            view={lensLegend(labels, lens, state, 'courses') as LegendView} trail={null}
            nameOf={(id) => (id === 99 ? null : `C${id}`)} need={need} onName={onName} onRetry={jest.fn()} onClose={onClose}
            headingRef={headingRef} {...extra} />
    );
};

/**
 * What each entry says.
 *
 * @returns {Array} The words.
 */
const entries = (): (string | null)[] => screen.getAllByRole('listitem').map((item) => item.textContent);

/** Sixty rules, more than one page of them. */
const MANY = ready({rules: Array.from({length: 60}, (unused, at) => ({...RULE, competencyid: at + 1}))});

beforeEach(() => jest.clearAllMocks());

describe('the list of rules', () => {
    it('says what each asks, those that can never fire first, and reads alone', () => {
        render(list());
        expect(screen.getByRole('heading', {level: 4, name: 'Rules (3)'})).toBe(headingRef.current);
        expect(entries()).toEqual(['C3 9 of 8 points Can never fire', 'C1 6 of 8 points', 'C2 All children are complete']);
        // Nothing to press but the names and the way out.
        expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.dataset.name))
            .toEqual(['Close the list', '3', '1', '2']);
        fireEvent.click(screen.getByRole('button', {name: 'Close the list'}));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('asks for the names it shows, and marks the one it waits for', () => {
        render(list({state: ready({rules: [{...RULE, competencyid: 99}]})}));
        expect(need).toHaveBeenCalledWith([99]);
        expect(screen.getByRole('listitem').querySelector('button')).toHaveAttribute('aria-busy', 'true');
    });
});

describe('the list of the unused', () => {
    it('says what is counted, how many there are in all, and that it cannot name them all', () => {
        const {rerender} = render(list({lens: 'usage'}));
        expect(screen.getByRole('heading', {name: 'Not used (2)'})).toBeInTheDocument();
        expect(screen.getByText('Courses, children not counted')).toBeInTheDocument();
        expect(entries()).toEqual(['C3', 'C4']);
        expect(screen.queryByText('Open more branches')).toBeNull();
        rerender(list({lens: 'usage', loaded: [1, 2, 3]}));
        expect(screen.getByRole('heading', {name: 'Not used (2)'})).toBeInTheDocument();
        expect(entries()).toEqual(['C3']);
        expect(screen.getByText('Open more branches')).toBeInTheDocument();
    });
});

describe('the list of related pairs', () => {
    it('tells the two ends of a pair apart, and one competency in two pairs', () => {
        render(list({lens: 'relations'}));
        expect(screen.getAllByRole('listitem').map((item) => item.getAttribute('aria-label'))).toEqual(['C1 and C3', 'C1 and C4']);
        fireEvent.click(within(screen.getByRole('listitem', {name: 'C1 and C4'})).getByRole('button', {name: 'C1'}));
        expect(onName).toHaveBeenCalledWith(1, {shown: 50, name: '1-4-a'});
    });
});

describe('a long list', () => {
    it('is left by a name with its pages, and opens again as it was', () => {
        const {unmount} = render(list({state: MANY}));
        expect(entries()).toHaveLength(50);
        fireEvent.click(screen.getByRole('button', {name: 'Show 10 more'}));
        fireEvent.click(screen.getByRole('button', {name: /^C57 /}));
        expect(onName).toHaveBeenCalledWith(57, {shown: 100, name: '57'});
        unmount();
        render(list({state: MANY, trail: {shown: 100, name: '57'}}));
        expect(entries()).toHaveLength(60);
        expect(screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-current')).map((button) =>
            button.dataset.name)).toEqual(['57']);
    });

    it('hands the focus of "Show more", gone with the last page, to the first name of that page', () => {
        render(list({state: MANY}));
        const more = screen.getByRole('button', {name: 'Show 10 more'});
        more.focus();
        fireEvent.click(more);
        expect(screen.getByRole('button', {name: /^C51 /})).toHaveFocus();
    });
});

describe('an answer read again', () => {
    it('gives the title the focus of a name that is gone with it', () => {
        const {rerender} = render(list());
        screen.getByRole('button', {name: /^C1 /}).focus();
        rerender(list({state: ready({rules: [{...RULE, competencyid: 2}]})}));
        expect(screen.getByRole('heading', {name: 'Rules (1)'})).toHaveFocus();
    });

    it('that fails leaves the list as it was, and says so without telling it beside the legend', () => {
        render(list({state: {...ready(), status: 'failed'}}));
        expect(entries()).toHaveLength(3);
        expect(screen.getByRole('button', {name: 'Try again'})).toBeInTheDocument();
        // The legend tells it, once.
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
    });
});
