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
 * Tests for the view options of a narrow workspace: what they hold for whom, and the menu's pages by the mouse and by the keys.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef, useState} from 'react';
import type {ReactNode} from 'react';
import BarMenu from '../../src/hubv2/BarMenu';
import type {ActionId, ActionState} from '../../src/hubv2/commands';
import {LENSES} from '../../src/hubv2/insights';
import type {Labels} from '../../src/hubv2/strings';
import {SEE_DETAILS, viewItems, withDetails} from '../../src/hubv2/viewmenu';
import type {ViewFacts, ViewPage} from '../../src/hubv2/viewmenu';

const labels = new Proxy({
    'hubv2_viewmenu': 'View options', 'hubv2_viewmenu_back': 'Back', 'hubv2_viewmenu_context': 'Context: {$a}',
    'hubv2_lens': 'Lens',
    'hubv2_checker': 'Check', 'managecompetencies_displayoptions': 'Display options', 'hubv2_commands': 'Commands',
    'hubv2_keys': 'Keyboard shortcuts', 'hubv2_lens_none': 'None', 'hubv2_lens_usage': 'Usage', 'hubv2_lens_rules': 'Rules',
    'managecompetencies_expandall': 'Expand all', 'managecompetencies_collapseall': 'Collapse all',
    'managecompetencies_showids': 'ID numbers', 'hubv2_restoreview': 'Restore', 'hubv2_moveroot': 'Top level',
    'hubv2_arrange': 'Map arrangement', 'hubv2_arrange_short': 'Arrangement', 'hubv2_arrange_columns': 'Columns',
    'hubv2_arrange_board': 'Board', 'hubv2_arrange_network': 'Network',
    'hubv2_sheet_see': 'Details', 'hubv2_several': 'Pick several', 'hubv2_sim': 'Simulate a rule',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});

/**
 * What the menu is drawn from.
 *
 * @param {object} extra What differs.
 * @param {object} states The registry's decisions that differ from "offered".
 * @returns {object} The facts.
 */
const facts = (extra: Partial<ViewFacts> = {}, states: Partial<Record<ActionId, ActionState>> = {}): ViewFacts => ({
    labels, lens: 'none', measure: 'courses', arrangement: null, findings: 29,
    display: {idnumber: true, taxonomy: false, rule: true}, several: false, simulate: {on: false, usable: true},
    stateOf: (id) => states[id] ?? (id === 'restoreview' || id === 'moveroot' ? 'hidden' : 'enabled'),
    context: {name: 'System', icon: 'fa-globe', locked: false}, ...extra,
});

/**
 * The words of a page, with the hint after them, and a bar before what begins a group.
 *
 * @param {object} given The facts.
 * @param {string} page The page.
 * @returns {Array} The words.
 */
const words = (given: ViewFacts, page: ViewPage = 'top'): string[] => viewItems(given, page, [...LENSES])
    .map(({label, hint, separator}) => `${separator ? '| ' : ''}${label}${hint ? ` (${hint})` : ''}`);

describe('what the view options hold', () => {
    it('is picking several, the lens, the check and the display options, the context, the commands, and the keys last', () => {
        expect(words(facts())).toEqual(['Pick several', '| Lens (None)', 'Check (29)', 'Display options', '| Context: System',
            '| Commands', 'Keyboard shortcuts']);
        expect(words(facts({lens: 'rules', findings: 0}))).toEqual(expect.arrayContaining(['| Lens (Rules)', 'Check']));
    });

    it('begins with the way out of what somebody is in', () => {
        expect(words(facts({}, {restoreview: 'enabled'})).slice(0, 3)).toEqual(['Restore', '| Pick several', '| Lens (None)']);
        expect(words(facts({several: null}, {moveroot: 'enabled'})).slice(0, 2)).toEqual(['Top level', '| Lens (None)']);
    });

    it('has how the map is arranged under the lens while one is drawn, and a page of the ways without the tree\'s actions', () => {
        expect(words(facts({arrangement: 'board'})).slice(1, 4)).toEqual(['| Lens (None)', 'Arrangement (Board)', 'Check (29)']);
        expect(words(facts()).join()).not.toContain('Arrangement');
        expect(words(facts({arrangement: 'board'}), 'arrange')).toEqual(['Back', '| Columns', 'Board', 'Network']);
        const ways = viewItems(facts({arrangement: 'board'}), 'arrange', []).slice(1);
        expect(ways.map(({id, checked, radio}) => [id, checked, radio]))
            .toEqual([['arrangecolumns', false, 'arrange'], ['arrangeboard', true, 'arrange'],
                ['arrangenetwork', false, 'arrange']]);
        expect(words(facts({arrangement: 'network'})).slice(1, 3)).toEqual(['| Lens (None)', 'Arrangement (Network)']);
    });

    it('has picking several for who may pick alone, and says whether it is on', () => {
        expect(words(facts({several: null}))[0]).toBe('Lens (None)');
        const [first] = viewItems(facts({several: true}), 'top', []);
        expect(first).toMatchObject({id: 'several', checkbox: true, checked: true});
    });

    it('tells the context where the hub stays in it, and leads nowhere from there', () => {
        const [there] = viewItems(facts({context: {name: 'Teaching', icon: 'fa-folder', locked: true}}), 'top', [])
            .filter(({id}) => id === 'context');
        expect(there).toMatchObject({label: 'Context: Teaching', disabled: true, opens: undefined});
    });

    it('has the outline\'s options with the outline alone, and the whole tree\'s with either pane', () => {
        const whole = ['| Expand all', 'Collapse all'];
        expect(words(facts(), 'display')).toEqual(['Back', '| ID numbers', 'managecompetencies_showtaxonomy',
            'managecompetencies_showrule', ...whole]);
        expect(words(facts({display: null}), 'display')).toEqual(['Back', ...whole]);
        // With neither there is no page to open.
        const none = facts({display: null}, {expandall: 'hidden', collapseall: 'hidden'});
        expect(words(none)).not.toContain('Display options');
    });

    it('holds "Expand all" back while it runs', () => {
        const items = viewItems(facts({}, {expandall: 'disabled'}), 'display', []);
        expect(items.find(({id}) => id === 'expandall')?.disabled).toBe(true);
    });
});

describe('an item\'s menu', () => {
    const edit = {id: 'edit', label: 'Edit'};
    it('leads to the details first on a narrow workspace, for a reader too, whose menu holds nothing else', () => {
        expect(withDetails(labels, [edit], true)).toEqual([expect.objectContaining({id: SEE_DETAILS, label: 'Details'}),
            {...edit, separator: true}]);
        expect(withDetails(labels, [], true)).toHaveLength(1);
        expect(withDetails(labels, [edit], false)).toEqual([edit]);
    });
});

const run = {lens: jest.fn(), measure: jest.fn(), display: jest.fn(), action: jest.fn()};

/**
 * The button with its menu.
 *
 * @param {object} props Whether the page is written right to left, and the lenses offered.
 * @returns {ReactNode} It.
 */
const Holder = ({rtl = false, offered = [...LENSES]}: {rtl?: boolean, offered?: (typeof LENSES)[number][]}): ReactNode => {
    const [open, setOpen] = useState(false);
    const [buttonRef] = useState(() => createRef<HTMLButtonElement>());
    return (
        <BarMenu facts={facts({arrangement: 'columns'})} offered={offered} open={open} rtl={rtl} mac={false}
            buttonRef={buttonRef} onOpen={setOpen} run={run} />
    );
};
const button = (): HTMLElement => screen.getByRole('button', {name: 'View options'});
const press = (key: string): boolean => fireEvent.keyDown(document.activeElement as Element, {key});
const focused = (): string | null => document.activeElement?.textContent ?? null;

beforeEach(() => jest.clearAllMocks());

describe('the menu of the view options', () => {
    it.each([[false, 'ArrowRight', 'ArrowLeft'], [true, 'ArrowLeft', 'ArrowRight']])(
        'goes into a page and out of it by the arrows, back to the item it came from (right to left: %s)', (rtl, into, out) => {
            render(<Holder rtl={rtl} />);
            act(() => button().focus());
            Array(5).fill('ArrowDown').forEach(press);
            expect(focused()).toBe('Display options');
            press(into);
            expect(screen.getByRole('menu', {name: 'Display options'})).toBeInTheDocument();
            expect(focused()).toBe('Back');
            press('End');
            press(out);
            expect(screen.getByRole('menu', {name: 'View options'})).toBeInTheDocument();
            expect(focused()).toBe('Display options');
            // On the first page the arrow has nowhere to go.
            press(out);
            expect(screen.getByRole('menu', {name: 'View options'})).toBeInTheDocument();
        });

    it('closes whole with Escape from a page, with the focus on its button', () => {
        render(<Holder />);
        fireEvent.click(button());
        fireEvent.click(screen.getByRole('menuitem', {name: 'Lens None'}));
        // On the lens in force, as the lens's own menu opens.
        expect(focused()).toBe('None');
        press('Escape');
        expect(screen.queryByRole('menu')).toBeNull();
        expect(button()).toHaveFocus();
    });

    it('has simulating a rule among the lenses, whose press the workspace takes', () => {
        render(<Holder />);
        fireEvent.click(button());
        fireEvent.click(screen.getByRole('menuitem', {name: 'Lens None'}));
        fireEvent.click(screen.getByRole('menuitemcheckbox', {name: 'Simulate a rule'}));
        expect([run.action.mock.calls, run.lens.mock.calls]).toEqual([[['simulate']], []]);
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('goes back by its first item too', () => {
        render(<Holder />);
        fireEvent.click(button());
        fireEvent.click(screen.getByRole('menuitem', {name: 'Lens None'}));
        fireEvent.click(screen.getByRole('menuitem', {name: 'Back'}));
        expect(focused()).toBe('Lens None');
    });

    it('turns display options on and off without closing', () => {
        render(<Holder />);
        fireEvent.click(button());
        fireEvent.click(screen.getByRole('menuitem', {name: 'Display options'}));
        fireEvent.click(screen.getByRole('menuitemcheckbox', {name: 'ID numbers'}));
        expect(run.display.mock.calls).toEqual([['idnumber']]);
        expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it.each([
        ['a lens', ['Lens None', 'Rules'], 'lens', 'rules'], ['the check', ['Check 29'], 'action', 'check'],
        ['the whole tree', ['Display options', 'Expand all'], 'action', 'expandall'],
        ['the context', ['Context: System'], 'action', 'context'],
        ['an arrangement', ['Arrangement Columns', 'Board'], 'action', 'arrangeboard'],
        ['picking several, whose rows lie under it', ['Pick several'], 'action', 'several'],
    ] as [string, string[], keyof typeof run, string][])('closes for what is chosen, with the focus on its button first: %s', (
        what, path, kind, id
    ) => {
        run[kind].mockImplementation(() => expect(button()).toHaveFocus());
        render(<Holder />);
        fireEvent.click(button());
        const roles: Record<string, string> = {
            'Rules': 'menuitemradio', 'Board': 'menuitemradio', 'Pick several': 'menuitemcheckbox',
        };
        path.forEach((name) => fireEvent.click(screen.getByRole(roles[name] ?? 'menuitem', {name})));
        expect(run[kind].mock.calls).toEqual([[id]]);
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('offers the lenses there were as it opened: one that comes would be under a key on its way to another', () => {
        const {rerender} = render(<Holder offered={['none', 'rules']} />);
        fireEvent.click(button());
        rerender(<Holder />);
        fireEvent.click(screen.getByRole('menuitem', {name: 'Lens None'}));
        expect(screen.getAllByRole('menuitemradio').map((item) => item.textContent)).toEqual(['None', 'Rules']);
    });
});
