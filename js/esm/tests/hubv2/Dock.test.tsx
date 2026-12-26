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
 * Tests for the bulk dock: the room it takes at the window's foot, which the message about a move and the rows stay clear of, its
 * two forms, and what its actions do while one is being written.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {specOf} from '../../src/hubv2/commands';
import type {ActionState, ActionView} from '../../src/hubv2/commands';
import Dock from '../../src/hubv2/Dock';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = Object.fromEntries(KEYS.map((key) => [key, key])) as unknown as Labels;

/**
 * The dock's actions, as the registry has them.
 *
 * @param {string} state The state of each.
 * @returns {Array} The actions.
 */
const actionsIn = (state: ActionState): ActionView[] =>
    (['bulkappearance', 'bulkmove', 'bulkdelete'] as const).map((id) => ({spec: specOf(id), state}));
const actions = actionsIn('enabled');

/** What the workspace gives it. */
const given = {labels, count: 2, hidden: 0, listed: false, panelid: 'panel', rtl: false, mac: false};

/**
 * Give the dock and its buttons a width.
 *
 * @param {number} box The dock's, in pixels.
 * @returns {Function} Takes them away.
 */
const sized = (box: number): (() => void) => {
    const spies = [
        jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(120),
        jest.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(box),
    ];
    return () => spies.forEach((spy) => spy.mockRestore());
};

describe('the bulk dock', () => {
    it('tells how tall it is once it is there, and nothing once it is gone', () => {
        const height = jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(88);
        const onRoom = jest.fn();
        const calls = {onRun: jest.fn(), onClear: jest.fn(), onList: jest.fn(), onRoom};
        // It is mounted with the workspace, long before anything is picked.
        const {rerender} = render(<Dock {...given} {...calls} actions={[]} />);
        expect(onRoom).not.toHaveBeenCalled();
        rerender(<Dock {...given} {...calls} actions={actions} />);
        expect(screen.getByRole('region', {name: 'hubv2_bulk_dock'})).not.toBeNull();
        expect(onRoom.mock.calls).toEqual([[88]]);
        rerender(<Dock {...given} {...calls} actions={[]} />);
        expect(onRoom).toHaveBeenLastCalledWith(0);
        height.mockRestore();
    });

    it('has a button that lists the picks in the panel, which it names while it does', () => {
        const onList = jest.fn();
        const calls = {onRun: jest.fn(), onClear: jest.fn(), onList, actions};
        const {rerender} = render(<Dock {...given} {...calls} />);
        const button = screen.getByRole('button', {name: 'hubv2_bulk_list'});
        expect([button.getAttribute('aria-expanded'), button.getAttribute('aria-controls')]).toEqual(['false', null]);
        fireEvent.click(button);
        expect(onList).toHaveBeenCalledTimes(1);
        rerender(<Dock {...given} {...calls} listed />);
        expect([button.getAttribute('aria-expanded'), button.getAttribute('aria-controls')]).toEqual(['true', 'panel']);
    });

    it('has every action on one line where they have room, and folds all but the main one under "More" where they have not', () => {
        const onRun = jest.fn();
        const onClear = jest.fn();
        const calls = {onRun, onClear, onList: jest.fn(), actions};
        const restore = sized(480);
        const {unmount} = render(<Dock {...given} {...calls} />);
        expect(screen.queryByRole('button', {name: 'hubv2_bulk_others'})).toBeNull();
        expect(['hubv2_bulk_appearance', 'hubv2_bulk_move', 'hubv2_bulk_clear', 'hubv2_bulk_delete']
            .filter((name) => screen.queryByRole('button', {name}))).toHaveLength(4);
        unmount();
        restore();
        const narrow = sized(479);
        render(<Dock {...given} {...calls} />);
        const more = screen.getByRole('button', {name: 'hubv2_bulk_others'});
        expect(screen.getAllByRole('button').map((button) => button.textContent || button.getAttribute('aria-label')))
            .toEqual(['hubv2_bulk_list', 'hubv2_bulk_appearance', 'hubv2_bulk_others']);
        fireEvent.click(more);
        expect(screen.getAllByRole('menuitem').map((item) => item.textContent))
            .toEqual(['hubv2_bulk_move', 'hubv2_bulk_clear', 'hubv2_bulk_delete']);
        fireEvent.click(screen.getByRole('menuitem', {name: 'hubv2_bulk_delete'}));
        // What it opens gives the focus back to the button that led to it, since the item is gone.
        expect([onRun.mock.calls, document.activeElement, screen.queryByRole('menu')]).toEqual([[['bulkdelete']], more, null]);
        fireEvent.click(more);
        fireEvent.click(screen.getByRole('menuitem', {name: 'hubv2_bulk_clear'}));
        expect(onClear).toHaveBeenCalledTimes(1);
        fireEvent.click(more);
        fireEvent.keyDown(screen.getByRole('menu'), {key: 'Escape'});
        expect([document.activeElement, screen.queryByRole('menu')]).toEqual([more, null]);
        narrow();
    });

    it('says of its actions that they do nothing while one is being written, and keeps the focus on them', () => {
        const onRun = jest.fn();
        const calls = {onRun, onClear: jest.fn(), onList: jest.fn()};
        const {rerender} = render(<Dock {...given} {...calls} actions={actionsIn('disabled')} />);
        const button = screen.getByRole('button', {name: 'hubv2_bulk_delete'});
        button.focus();
        fireEvent.click(button);
        expect(onRun).not.toHaveBeenCalled();
        expect([button.getAttribute('aria-disabled'), document.activeElement]).toEqual(['true', button]);
        // The control: the same button once it is over.
        rerender(<Dock {...given} {...calls} actions={actions} />);
        fireEvent.click(button);
        expect(onRun).toHaveBeenCalledWith('bulkdelete');
    });
});
