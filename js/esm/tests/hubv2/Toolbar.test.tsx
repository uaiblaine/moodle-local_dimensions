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
 * Tests for the toolbar an item carries: out of the Tab order, named, and never a press on the item around it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {specOf} from '../../src/hubv2/commands';
import type {ActionId, ActionState} from '../../src/hubv2/commands';
import type {ItemTools} from '../../src/hubv2/itemtools';
import type {Labels} from '../../src/hubv2/strings';
import {Toolbar} from '../../src/hubv2/Toolbar';

const labels: Labels = new Proxy({'hubv2_actionsof': 'Actions of {$a}', 'hubv2_edit': 'Edit'} as Labels, {
    get: (target, key) => target[key as string] ?? String(key),
});

/**
 * A toolbar as the workspace decides it.
 *
 * @param {Array} ids The actions, each with its state.
 * @param {string|null} primary The primary one.
 * @returns {object} The toolbar.
 */
const tools = (ids: [ActionId, ActionState][], primary: ActionId | null): ItemTools =>
    ({actions: ids.map(([id, state]) => ({spec: specOf(id), state})), primary, replaces: true});

const whole = tools([['edit', 'enabled'], ['addchild', 'enabled'], ['links', 'enabled'], ['rule', 'disabled']], 'edit');

describe('Toolbar', () => {
    it('keeps every button out of the Tab order and names each', () => {
        render(<Toolbar labels={labels} name="Leaf" tools={whole} row={false} menuopen={false} rtl={false} onPress={jest.fn()} />);
        const buttons = screen.getAllByRole('button');
        expect(buttons).toHaveLength(5);
        buttons.forEach((button) => expect(button).toHaveAttribute('tabindex', '-1'));
        expect(screen.getByRole('toolbar', {name: 'Actions of Leaf'})).toBeInTheDocument();
        expect(screen.getByRole('button', {name: 'Edit'})).toHaveClass('btn-primary');
        expect(screen.getByRole('button', {name: specOf('rule').label})).toHaveAttribute('aria-disabled', 'true');
        expect(screen.getByRole('button', {name: 'Actions of Leaf'})).toHaveAttribute('aria-expanded', 'false');
    });

    it('reports a press, and the item around it hears neither the click nor the double click', () => {
        const press = jest.fn();
        const item = jest.fn();
        render(
            <div onClick={item} onDoubleClick={item} onMouseDown={item}>
                <Toolbar labels={labels} name="Leaf" tools={whole} row menuopen={false} rtl={false} onPress={press} />
                <span>Leaf</span>
            </div>
        );
        const edit = screen.getByRole('button', {name: 'Edit'});
        // A prevented mousedown is what keeps the focus where it was.
        expect(fireEvent.mouseDown(edit)).toBe(false);
        fireEvent.click(edit);
        fireEvent.doubleClick(edit);
        fireEvent.click(screen.getByRole('button', {name: 'Actions of Leaf'}));
        expect(press.mock.calls.map(([action]) => action)).toEqual(['edit', 'menu']);
        expect(item).not.toHaveBeenCalled();
        // Control: the item hears a press of its own.
        fireEvent.click(screen.getByText('Leaf'));
        expect(item).toHaveBeenCalledTimes(1);
    });

    it('has what opens the item\'s children where its card has not, before its menu, and that alone for a reader', () => {
        const run = jest.fn();
        const opens = {label: 'Expand Leaf, 4 children', count: 4, expanded: false, icon: 'fa-chevron-right', run};
        const names = (): (string | null)[] => screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'));
        const {rerender} = render(<Toolbar labels={labels} name="Leaf" tools={whole} row={false} menuopen={false} rtl={false}
            onPress={jest.fn()} opens={opens} />);
        expect(names().slice(-2)).toEqual(['Expand Leaf, 4 children', 'Actions of Leaf']);
        const button = screen.getByRole('button', {name: 'Expand Leaf, 4 children'});
        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(button).toHaveTextContent('4');
        fireEvent.click(button);
        expect(run).toHaveBeenCalledTimes(1);
        rerender(<Toolbar labels={labels} name="Leaf" tools={tools([], null)} row={false} menuopen={false} rtl={false}
            onPress={jest.fn()} opens={opens} menu={false} />);
        expect(names()).toEqual(['Expand Leaf, 4 children']);
    });
});
