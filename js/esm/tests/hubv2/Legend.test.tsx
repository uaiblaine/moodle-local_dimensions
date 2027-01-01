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
 * Tests for the legend as it is drawn: its name and description, its signs on the map and in the tree, its list button, its
 * fold, and the focus of a control that goes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import Legend, {TreeLegend} from '../../src/hubv2/Legend';
import type {LegendPlace, LegendProps} from '../../src/hubv2/Legend';
import type {LegendView} from '../../src/hubv2/legendview';
import type {Labels} from '../../src/hubv2/strings';

const labels = new Proxy({}, {get: (words, key) => String(key)}) as unknown as Labels;
const lensRef = createRef<HTMLButtonElement>();
const onList = jest.fn();
const MAP: LegendPlace = {place: 'map', fold: null};
const TREE: LegendPlace = {place: 'tree', fold: null};

const VIEW: LegendView = {
    title: 'Rules', about: '', notice: '', status: 'ready', list: {label: 'List the rules', title: 'Rules (2)', count: 2},
    entries: [
        {key: 'fire', swatch: 'ruled', reach: 3, line: null, label: 'With a rule', count: 1,
            row: {icon: 'fa-diagram-project', dashed: false}},
        {key: 'counted', swatch: 'counted', reach: 0, line: 'solid', label: 'Counts for a rule', count: null, row: null},
        {key: 'unused', swatch: 'unused', reach: 0, line: null, label: 'Not used', count: 8, row: {icon: '', dashed: true}},
        {key: 'low', swatch: 'low', reach: 1, line: null, label: '1 to 2', count: 0, row: {icon: '', dashed: false}},
    ],
};

/**
 * The legend beside the lens's button.
 *
 * @param {object} view Its fields to override.
 * @param {object} place Where it stands.
 * @param {object} extra Props to override.
 * @returns {object} Both.
 */
const legend = (view: Partial<LegendView> = {}, place: LegendPlace = MAP, extra: Partial<LegendProps> = {}): ReactNode => (
    <>
        <button type="button" ref={lensRef}>Lens</button>
        <Legend labels={labels} view={{...VIEW, ...view}} onList={onList} onRetry={jest.fn()} lensRef={lensRef} {...extra}
            {...place} />
    </>
);

/**
 * The entries' words and signs.
 *
 * @returns {Array} Each entry: its words, and the classes of what stands before them.
 */
const entries = (): [string | null, string[]][] => screen.getAllByRole('listitem').map((item) => [item.textContent,
    [...item.querySelectorAll('[aria-hidden] , [aria-hidden] *')].map((sign) => sign.className)]);

describe('the legend', () => {
    it('is a named group, described by what its title leaves out', () => {
        const {rerender} = render(legend({title: 'Courses', about: 'Courses, children not counted'}));
        const group = screen.getByRole('group', {name: 'hubv2_lens_legend'});
        expect(group).toHaveAccessibleDescription('Courses, children not counted');
        expect(within(group).getByText('Courses')).toBeInTheDocument();
        rerender(legend());
        expect(group).not.toHaveAttribute('aria-describedby');
        expect(group).not.toHaveAttribute('aria-live');
    });

    it('shows the cards\' looks on the map, with the line beside what a rule counts', () => {
        render(legend());
        const box = 'local-dimensions-hubv2-swatchbox';
        const sign = 'local-dimensions-hubv2-sign';
        expect(entries()).toEqual([
            ['With a rule1', [sign, `${box} ruled`]],
            ['Counts for a rule', [sign, 'local-dimensions-hubv2-signline', `${box} counted`]],
            ['Not used8', [sign, `${box} unused`]],
            ['1 to 20', [sign, `${box} low`]],
        ]);
    });

    it('shows the signs of a simulation alike on the map and in the tree, with no swatch', () => {
        const sims: LegendView['entries'] = [{key: 'stops', swatch: '', reach: 0, line: null, label: 'The chain stops there',
            count: 1, row: null, sign: 'stops'}];
        const {rerender} = render(legend({entries: sims}));
        const signs = (): (string | null)[] => [...document.querySelectorAll('li [data-sign]')]
            .map((sign) => sign.getAttribute('data-sign'));
        expect([signs(), document.querySelector('.local-dimensions-hubv2-swatchbox')]).toEqual([['stops'], null]);
        rerender(legend({entries: sims}, TREE));
        expect([signs(), screen.getAllByRole('listitem')[0].textContent]).toEqual([['stops'], 'The chain stops there1']);
    });

    it('folds in the tree too while it is asked to, until somebody opens it, and again the next time', () => {
        const tree = (folds: boolean): ReactNode => <TreeLegend labels={labels} view={VIEW} onList={onList} onRetry={jest.fn()}
            lensRef={lensRef} folds={folds} />;
        const {rerender} = render(tree(false));
        const fold = (): HTMLElement | null => screen.queryByRole('button', {name: 'Rules'});
        expect([fold(), screen.queryAllByRole('listitem').length]).toEqual([null, 3]);
        rerender(tree(true));
        expect([fold()?.getAttribute('aria-expanded'), screen.queryAllByRole('listitem').length]).toEqual(['false', 0]);
        fireEvent.click(fold() as HTMLElement);
        expect([fold()?.getAttribute('aria-expanded'), screen.queryAllByRole('listitem').length]).toEqual(['true', 3]);
        rerender(tree(false));
        rerender(tree(true));
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('gives each swatch the strip its cards have, while the map is so far that they have one', () => {
        const strips = (): (string | null)[] => screen.getAllByRole('listitem').map((item) =>
            (/card-reach-(\d)/).exec(item.querySelector('.local-dimensions-hubv2-swatchbox')?.innerHTML ?? '')?.[1] ?? null);
        const {rerender} = render(legend());
        expect(strips()).toEqual([null, null, null, null]);
        (['names', 'blocks'] as const).forEach((step) => {
            rerender(legend({}, MAP, {step}));
            expect([step, ...strips()]).toEqual([step, '3', null, null, '1']);
        });
    });

    it('tells a swatch that its cards are blocks, whose edge is another, and no sooner', () => {
        const block = (): number => document.querySelectorAll('.local-dimensions-hubv2-swatchbox-block').length;
        const {rerender} = render(legend());
        const at = (['whole', 'names', 'blocks'] as const).map((step) => {
            rerender(legend({}, MAP, {step}));
            return [step, block()];
        });
        expect(at).toEqual([['whole', 0], ['names', 0], ['blocks', VIEW.entries.length]]);
    });

    it('shows the rows\' signs in the tree, and leaves out what the tree does not draw', () => {
        render(legend({}, TREE));
        expect(entries()).toEqual([
            ['With a rule1', ['fa fa-diagram-project']],
            ['Not used8', ['local-dimensions-hubv2-ometa-unused']],
            ['1 to 20', []],
        ]);
    });

    it('has a list button with its word, which its name begins with, and none with nothing to list', () => {
        const {rerender} = render(legend());
        const list = screen.getByRole('button', {name: 'List the rules'});
        expect(list).toHaveTextContent('hubv2_lens_list');
        expect(list).not.toHaveAttribute('aria-pressed');
        fireEvent.click(list);
        expect(onList).toHaveBeenCalledTimes(1);
        rerender(legend({}, MAP, {listed: true}));
        expect(list).toHaveAttribute('aria-pressed', 'true');
        rerender(legend({list: null}));
        expect(screen.queryByRole('button', {name: 'List the rules'})).toBeNull();
    });
});

describe('what a legend says', () => {
    it('is one box between its title and its list\'s button, which wraps by itself', () => {
        const {rerender} = render(legend({notice: 'A notice'}));
        const group = screen.getByRole('group');
        const classes = (): string[] => [...group.children].map((part) => part.className.replaceAll('local-dimensions-hubv2-', ''));
        expect(classes()).toEqual(['legend-title', 'legend-body', 'iconbtn legend-list']);
        expect(group.children[1]).toContainElement(screen.getByRole('list'));
        expect(group.children[1]).toContainElement(screen.getByText('A notice'));
        rerender(legend({status: 'reading', entries: [], list: null}));
        expect(classes()).toEqual(['legend-title', '']);
    });
});

describe('a folded legend', () => {
    const toggle = jest.fn();
    const at = (folded: boolean): LegendPlace => ({place: 'map', fold: {folded, toggle}});

    it('is its title, a button that says so, and the list\'s icon with a tooltip', () => {
        const {rerender} = render(legend({notice: 'A notice'}, at(true)));
        const title = screen.getByRole('button', {name: 'Rules'});
        expect(title).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('list')).toBeNull();
        expect(screen.queryByText('A notice')).toBeNull();
        const list = screen.getByRole('button', {name: 'List the rules'});
        expect(list).toHaveTextContent('');
        expect(list).toHaveAttribute('data-dim-tip', 'List the rules');
        fireEvent.click(title);
        expect(toggle).toHaveBeenCalledTimes(1);
        rerender(legend({notice: 'A notice'}, at(false)));
        expect(title).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getAllByRole('listitem')).toHaveLength(4);
        expect(list).toHaveTextContent('hubv2_lens_list');
        expect(list).not.toHaveAttribute('data-dim-tip');
    });

    it('never folds a failure away', () => {
        render(legend({status: 'failed', entries: [], list: null}, at(true)));
        expect(screen.getByRole('alert')).toHaveTextContent('hubv2_insights_failed');
    });
});

describe('a legend without its answer', () => {
    it('says that it is being read', () => {
        render(legend({status: 'reading', entries: [], list: null}));
        expect(screen.getByRole('status')).toHaveTextContent('hubv2_insights_loading');
    });

    it('gives the lens the focus of the button that tried again', () => {
        const {rerender} = render(legend({status: 'failed', entries: [], list: null}));
        act(() => within(screen.getByRole('alert')).getByRole('button', {name: 'hubv2_insights_retry'}).focus());
        rerender(legend({status: 'reading', entries: [], list: null}));
        expect(screen.getByRole('button', {name: 'Lens'})).toHaveFocus();
    });
});

describe('the way to simulate a rule', () => {
    it('is a button beside the list\'s, its name alone where the legend is folded, and nothing where it is not offered', () => {
        const onSimulate = jest.fn();
        const button = (): HTMLElement => screen.getByRole('button', {name: 'hubv2_sim'});
        const {rerender} = render(legend({}, MAP, {onSimulate}));
        fireEvent.click(button());
        expect([onSimulate.mock.calls.length, button().textContent]).toEqual([1, 'hubv2_sim_go']);
        rerender(legend({}, {place: 'map', fold: {folded: true, toggle: jest.fn()}}, {onSimulate}));
        expect(button()).toHaveTextContent('');
        rerender(legend({}, MAP, {onSimulate: null}));
        expect(screen.queryByRole('button', {name: 'hubv2_sim'})).toBeNull();
    });
});

describe('the way to the network', () => {
    const onNetwork = jest.fn();

    it('is a button before the list\'s, by its name where a narrow map has room for its sign alone', () => {
        const {rerender} = render(legend({}, MAP, {onNetwork}));
        const button = (): HTMLElement => screen.getByRole('button', {name: 'hubv2_network_see'});
        fireEvent.click(button());
        expect([onNetwork.mock.calls.length, button().textContent]).toEqual([1, 'hubv2_network_see']);
        expect(screen.getAllByRole('button').slice(1).map((one) => one.getAttribute('aria-label')))
            .toEqual(['hubv2_network_see', 'List the rules']);
        rerender(legend({}, {place: 'map', fold: {folded: true, toggle: jest.fn()}}, {onNetwork}));
        expect(button().textContent).toBe('');
    });

    it('is not there where nobody offers it', () => {
        render(legend({}, MAP, {onNetwork: null}));
        expect(screen.queryByRole('button', {name: 'hubv2_network_see'})).toBeNull();
    });
});
