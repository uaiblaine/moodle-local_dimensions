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
 * How the map is arranged, in its toolbar (ArrangeButton.tsx): one stop of its walk, the menu's keys, and where the focus goes.
 *
 * @module     local_dimensions/tests/hubv2/ArrangeButton.test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import type {ReactNode} from 'react';
import type {ArrangeMenu} from '../../src/hubv2/ArrangeButton';
import type {ActionId, ActionState} from '../../src/hubv2/commands';
import type {Arrangement} from '../../src/hubv2/mapview';
import MapTools from '../../src/hubv2/MapTools';
import type {Labels} from '../../src/hubv2/strings';
import {arrangeMenu} from '../../src/hubv2/viewmenu';

const labels = new Proxy({
    'hubv2_arrange': 'Map arrangement', 'hubv2_arrange_now': 'Map arrangement: {$a}', 'hubv2_arrange_columns': 'Columns',
    'hubv2_arrange_board': 'Board by domain', 'hubv2_arrange_network': 'Network of relations',
    'hubv2_relate': 'Relate competencies', 'hubv2_minimap': 'Overview map',
    'managecompetencies_expandall': 'Expand all', 'managecompetencies_collapseall': 'Collapse all',
} as Labels, {get: (words, key) => words[key as string] ?? String(key)});
const onRun = jest.fn();
const onTool = jest.fn();

/** What the toolbar is drawn from. */
type Given = {now?: Arrangement, usable?: boolean, rtl?: boolean, worded?: boolean,
    states?: Partial<Record<ActionId, ActionState>>} & Partial<Pick<ArrangeMenu, 'asked'>>;

/**
 * The map's toolbar.
 *
 * @param {object} given What differs from one in Columns.
 * @returns {ReactNode} The toolbar.
 */
const tools = ({now = 'columns', usable = true, rtl = false, worded, asked = false, states = {}}: Given = {}): ReactNode => (
    <MapTools labels={labels} rtl={rtl} facts={{minimap: false, arrange: {now, usable}, relate: {on: false, usable: true}, worded}}
        read={() => ({x: 0, y: 0, zoom: 1})} subscribe={() => () => undefined} onRun={onTool}
        arrange={{
            items: arrangeMenu({labels, arrangement: now, stateOf: (id) => states[id] ?? 'enabled'}), asked, mac: false, onRun,
        }} />
);
const button = (now: string = 'Columns'): HTMLElement => screen.getByRole('button', {name: `Map arrangement: ${now}`});
const press = (key: string): boolean => fireEvent.keyDown(document.activeElement as Element, {key});
const focused = (): string | null => document.activeElement?.textContent ?? null;
const words = (): string[] => [...document.querySelectorAll('[role^="menuitem"]')].map((item) =>
    `${item.getAttribute('aria-checked') === 'true' ? '*' : ''}${item.textContent}`);

beforeEach(() => jest.clearAllMocks());

describe('the button', () => {
    it('is one of the toolbar\'s stops, by its arrows, and the only Tab stop once it has the focus', () => {
        render(tools());
        act(() => screen.getByRole('button', {name: 'Overview map'}).focus());
        press('ArrowRight');
        expect(button()).toHaveFocus();
        expect(screen.getAllByRole('button').filter(({tabIndex}) => tabIndex === 0)).toEqual([button()]);
        press('ArrowRight');
        expect(screen.getByRole('button', {name: 'Relate competencies'})).toHaveFocus();
    });

    it('says what is in force, drawn as its word where that has room, and that it opens a menu', () => {
        const {rerender} = render(tools({now: 'board'}));
        expect(button('Board by domain')).toHaveTextContent('');
        expect(button('Board by domain')).toHaveAttribute('aria-haspopup', 'menu');
        rerender(tools({now: 'board', worded: true}));
        expect(button('Board by domain')).toHaveTextContent('Board by domain');
    });

    it('opens nothing where there is nothing to arrange, and stays in the walk', () => {
        render(tools({usable: false}));
        act(() => button().focus());
        fireEvent.click(button());
        press('ArrowDown');
        expect(screen.queryByRole('menu')).toBeNull();
        expect(button()).toHaveAttribute('aria-disabled', 'true');
        expect(button()).toHaveFocus();
    });
});

describe('the focus that comes back from its menu', () => {
    it('is marked until it goes, for the tooltip not to lie over what is said of the choice', () => {
        render(tools());
        act(() => button().focus());
        expect(button()).not.toHaveAttribute('data-back');
        press('ArrowDown');
        act(() => screen.getByRole('menuitemradio', {name: 'Board by domain'}).click());
        expect(button()).toHaveFocus();
        expect(button()).toHaveAttribute('data-back');
        act(() => screen.getByRole('button', {name: 'Overview map'}).focus());
        expect(button()).not.toHaveAttribute('data-back');
    });
});

describe('its menu', () => {
    it.each(['ArrowDown', 'ArrowUp'])('opens with %s on the way in force', (key) => {
        render(tools({now: 'board'}));
        act(() => button('Board by domain').focus());
        press(key);
        expect(screen.getByRole('menu', {name: 'Map arrangement'})).toBeInTheDocument();
        expect(button('Board by domain')).toHaveAttribute('aria-expanded', 'true');
        expect(focused()).toBe('Board by domain');
        expect(words()).toEqual(['Columns', '*Board by domain', 'Network of relations', 'Expand all', 'Collapse all']);
    });

    it('has no line and nothing of the whole tree where that would show nowhere', () => {
        render(tools({now: 'board', states: {expandall: 'hidden', collapseall: 'hidden'}}));
        fireEvent.click(button('Board by domain'));
        expect(words()).toEqual(['Columns', '*Board by domain', 'Network of relations']);
        expect(screen.queryByRole('separator')).toBeNull();
    });

    it('keeps its keys from the toolbar, whose arrows would take the focus out of it', () => {
        render(tools());
        fireEvent.click(button());
        press('ArrowRight');
        expect(focused()).toBe('Columns');
        press('ArrowLeft');
        expect(focused()).toBe('Columns');
        // Its own go on.
        press('End');
        expect(focused()).toBe('Collapse all');
    });

    it.each([['Board by domain', 'menuitemradio', 'arrangeboard'], ['Expand all', 'menuitem', 'expandall']])(
        'closes for %s with the focus on the button, before that is run', (name, role, id) => {
            onRun.mockImplementation(() => expect(button()).toHaveFocus());
            render(tools());
            fireEvent.click(button());
            fireEvent.click(screen.getByRole(role, {name}));
            expect(onRun.mock.calls).toEqual([[id]]);
            expect(screen.queryByRole('menu')).toBeNull();
            expect(onTool).not.toHaveBeenCalled();
        });

    it.each(['Escape', 'Tab'])('closes with %s, and gives the focus back', (key) => {
        render(tools());
        act(() => button().focus());
        press('ArrowDown');
        press(key);
        expect(screen.queryByRole('menu')).toBeNull();
        expect(button()).toHaveFocus();
    });

    it('leaves the focus where a press outside put it, and closes for a question and for the commands', () => {
        const {rerender} = render(tools());
        fireEvent.click(button());
        fireEvent(document.body, new Event('pointerdown', {bubbles: true}));
        expect(screen.queryByRole('menu')).toBeNull();
        expect(button()).not.toHaveFocus();
        fireEvent.click(button());
        expect(screen.getByRole('menu')).toBeInTheDocument();
        rerender(tools({asked: true}));
        expect(screen.queryByRole('menu')).toBeNull();
    });
});
