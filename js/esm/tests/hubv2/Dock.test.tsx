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
 * forms, the line of a narrow workspace among them, and what its actions do while one is being written.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {specOf} from '../../src/hubv2/commands';
import type {ActionState, ActionView} from '../../src/hubv2/commands';
import DockBar from '../../src/hubv2/Dock';
import type {DockProps} from '../../src/hubv2/Dock';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = Object.fromEntries([...KEYS, 'core:actions'].map((key) => [key, key])) as unknown as Labels;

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

/** What the workspace knows of the dock's menu. */
let menuopen = false;

/**
 * The dock in a workspace, which holds whether its menu is open.
 *
 * @param {object} props The dock's other props.
 * @returns {ReactNode} The dock.
 */
const Dock = (props: Omit<DockProps, 'open' | 'onOpen' | 'more'>): ReactNode => {
    const [open, setOpen] = useState(false);
    const more = useRef<HTMLButtonElement>(null);
    menuopen = open;
    return <DockBar {...props} open={open} onOpen={setOpen} more={more} />;
};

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

    describe('on a narrow workspace', () => {
        const calls = {onRun: jest.fn(), onClear: jest.fn(), onList: jest.fn()};
        const names = (): (string | null)[] =>
            screen.getAllByRole('button').map((button) => button.textContent || button.getAttribute('aria-label'));
        beforeEach(() => Object.values(calls).forEach((call) => call.mockClear()));

        it('is one line whatever its room, with every action in the menu of its one button', () => {
            const restore = sized(4000);
            render(<Dock {...given} {...calls} actions={actions} stacked mode />);
            expect(names()).toEqual(['hubv2_bulk_list', 'core:actions']);
            const button = screen.getByRole('button', {name: 'core:actions'});
            expect(button.className).toContain('btn-primary');
            fireEvent.click(button);
            expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(
                ['hubv2_bulk_appearance', 'hubv2_bulk_move', 'hubv2_bulk_clear', 'hubv2_bulk_delete']);
            fireEvent.click(screen.getByRole('menuitem', {name: 'hubv2_bulk_appearance'}));
            expect([calls.onRun.mock.calls, document.activeElement]).toEqual([[['bulkappearance']], button]);
            restore();
        });

        it('says how to pick while nothing is picked, in the region that counts them then, with the way out', () => {
            const {container, rerender} = render(<Dock {...given} {...calls} count={0} actions={[]} stacked mode />);
            const live = container.querySelector('[aria-live]');
            expect(live).toHaveTextContent('hubv2_several_none');
            expect(names()).toEqual(['hubv2_several_done']);
            fireEvent.click(screen.getByRole('button', {name: 'hubv2_several_done'}));
            expect(calls.onClear).toHaveBeenCalledTimes(1);
            rerender(<Dock {...given} {...calls} count={2} actions={actions} stacked mode />);
            expect(container.querySelector('[aria-live]')).toBe(live);
            expect(live).toHaveTextContent('hubv2_bulk_selected');
            // Control: with no press that picks there is nothing to say of it.
            rerender(<Dock {...given} {...calls} count={0} actions={[]} stacked mode={false} />);
            expect(screen.queryByRole('region')).toBeNull();
        });

        it('closes its menu as the last pick goes by itself, with its button', () => {
            const {rerender} = render(<Dock {...given} {...calls} actions={actions} stacked mode />);
            fireEvent.click(screen.getByRole('button', {name: 'core:actions'}));
            expect(menuopen).toBe(true);
            rerender(<Dock {...given} {...calls} count={0} actions={[]} stacked mode />);
            expect([menuopen, screen.queryByRole('menu')]).toEqual([false, null]);
        });
    });

    describe('changing its form', () => {
        const calls = {onRun: jest.fn(), onClear: jest.fn(), onList: jest.fn(), actions};
        let resized: () => void = () => undefined;
        let box = 480;
        let spies: jest.SpyInstance[] = [];

        /**
         * Give the dock another width, as a narrower window or a larger zoom does.
         *
         * @param {number} width The width.
         * @returns {void}
         */
        const resize = (width: number): void => act(() => {
            box = width;
            resized();
        });

        beforeEach(() => {
            box = 480;
            spies = [
                jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(120),
                jest.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => box),
            ];
            Object.assign(window, {ResizeObserver: class {
                observe = (): void => undefined;
                disconnect = (): void => undefined;
                constructor(told: () => void) {
                    const before = resized;
                    resized = () => {
                        before();
                        told();
                    };
                }
            }});
        });
        afterEach(() => {
            spies.forEach((spy) => spy.mockRestore());
            resized = () => undefined;
            delete (window as Partial<Window & typeof globalThis>).ResizeObserver;
        });

        it('keeps the focus: from an action that was folded to "More", and from that to the first action', () => {
            render(<Dock {...given} {...calls} />);
            act(() => screen.getByRole('button', {name: 'hubv2_bulk_delete'}).focus());
            resize(479);
            expect(document.activeElement).toBe(screen.getByRole('button', {name: 'hubv2_bulk_others'}));
            resize(480);
            expect(document.activeElement).toBe(screen.getByRole('button', {name: 'hubv2_bulk_appearance'}));
            // One that is there in both forms keeps it.
            resize(479);
            expect(document.activeElement).toBe(screen.getByRole('button', {name: 'hubv2_bulk_appearance'}));
        });

        it('takes the menu with its button, which does not come back with it', () => {
            box = 479;
            const {rerender} = render(<Dock {...given} {...calls} />);
            const open = () => fireEvent.click(screen.getByRole('button', {name: 'hubv2_bulk_others'}));
            open();
            expect([screen.queryByRole('menu') !== null, menuopen]).toEqual([true, true]);
            resize(480);
            expect(document.activeElement).toBe(screen.getByRole('button', {name: 'hubv2_bulk_appearance'}));
            resize(479);
            expect([screen.queryByRole('menu'), menuopen]).toEqual([null, false]);
            // Nor does the workspace think of it as open once nothing is picked.
            open();
            rerender(<Dock {...given} {...calls} actions={[]} />);
            expect(menuopen).toBe(false);
        });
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
