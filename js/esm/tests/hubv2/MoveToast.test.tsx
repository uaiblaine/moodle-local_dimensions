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
 * Tests for the message about the last move: how long it stays, what keeps it, and what its buttons do.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {act, fireEvent, render, screen} from '@testing-library/react';
import MoveToast, {TOLD} from '../../src/hubv2/MoveToast';
import type {MoveToastProps} from '../../src/hubv2/MoveToast';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_undo': 'Undo', 'hubv2_move_readagain': 'Read again',
    'core:closebuttontitle': 'Close'} as unknown as Labels;

/**
 * Draw the message.
 *
 * @param {object} toast What to change of it.
 * @returns {object} What it calls.
 */
const draw = (toast: Partial<MoveToastProps['toast']> = {}) => {
    const calls = {onUndo: jest.fn(), onAgain: jest.fn(), onClose: jest.fn(), onTold: jest.fn(), onRoom: jest.fn(),
        onPressed: jest.fn()};
    const said = '"A" moved to "B", position 1 of 2.';
    const view = render(<MoveToast labels={labels} {...calls}
        toast={{serial: 1, text: 'Moved to B', said, failed: false, undo: true, flight: null, standing: [], ...toast}} />);
    return {...calls, ...view};
};

/**
 * Let time pass.
 *
 * @param {number} time How long.
 * @returns {void}
 */
const pass = (time: number): void => {
    act(() => {
        jest.advanceTimersByTime(time);
    });
};

/**
 * The message's element.
 *
 * @returns {HTMLElement} The element.
 */
const box = (): HTMLElement => document.querySelector('[data-region="move-toast"]') as HTMLElement;

describe('the message about a move', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('goes after its time, and not before', () => {
        const {onTold} = draw();
        pass(TOLD - 1);
        expect(onTold).not.toHaveBeenCalled();
        pass(1);
        expect(onTold).toHaveBeenCalledTimes(1);
    });

    it('stays for as long as it says how far a run is, with no way to close it', () => {
        const {onTold} = draw({going: true, undo: false});
        pass(TOLD * 3);
        expect(onTold).not.toHaveBeenCalled();
        expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('names two as text, in parts that a low window cuts, unless something went wrong', () => {
        const parts = [{text: '"', name: false}, {text: '<b>A</b>', name: true}, {text: '" is.', name: false}];
        const {unmount} = draw({text: '"<b>A</b>" is.', said: 'S', whole: true, parts});
        const names = (): string[] => [...document.querySelectorAll('.local-dimensions-hubv2-movetoast-name')]
            .map((name) => name.textContent ?? '');
        const named = (): boolean => box().classList.contains('local-dimensions-hubv2-movetoast--named');
        expect([box().querySelector('p')?.textContent, box().querySelector('p')?.title, names(), named()])
            .toEqual(['"<b>A</b>" is.', 'S', ['<b>A</b>'], true]);
        unmount();
        draw({text: '"<b>A</b>" is.', whole: true, parts,
            standing: [{serial: 0, text: 'WRONG', said: 'WRONG', flight: null}]});
        expect(named()).toBe(false);
    });

    it('stays while the pointer is on it, and counts again once it leaves', () => {
        const {onTold} = draw();
        fireEvent.mouseEnter(box());
        pass(TOLD * 3);
        expect(onTold).not.toHaveBeenCalled();
        fireEvent.mouseLeave(box());
        pass(TOLD - 1);
        expect(onTold).not.toHaveBeenCalled();
        pass(1);
        expect(onTold).toHaveBeenCalledTimes(1);
    });

    it('stays while the focus is on it', () => {
        const {onTold} = draw();
        act(() => screen.getByRole('button', {name: 'Undo'}).focus());
        pass(TOLD * 3);
        expect(onTold).not.toHaveBeenCalled();
        // From one of its buttons to the other is still on it.
        act(() => screen.getByRole('button', {name: 'Close'}).focus());
        pass(TOLD * 3);
        expect(onTold).not.toHaveBeenCalled();
        act(() => screen.getByRole('button', {name: 'Close'}).blur());
        pass(TOLD);
        expect(onTold).toHaveBeenCalledTimes(1);
    });

    it('stays until it is closed when something went wrong', () => {
        const {onClose, onTold} = draw({failed: true, undo: false});
        pass(TOLD * 10);
        expect([onClose, onTold].map((call) => call.mock.calls.length)).toEqual([0, 0]);
        fireEvent.click(screen.getByRole('button', {name: 'Close'}));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes on Escape, which goes no further', () => {
        const {onClose} = draw();
        const outside = jest.fn();
        document.addEventListener('keydown', outside);
        expect(fireEvent.keyDown(screen.getByRole('button', {name: 'Undo'}), {key: 'Escape'})).toBe(false);
        document.removeEventListener('keydown', outside);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('tells of a press on a button of its own before what that does, since it may close it', () => {
        const {onPressed, onUndo} = draw();
        onUndo.mockImplementation(() => expect(onPressed).toHaveBeenCalledTimes(1));
        fireEvent.click(screen.getByRole('button', {name: 'Undo'}), {detail: 1});
        expect([onPressed, onUndo].map((call) => call.mock.calls.length)).toEqual([1, 1]);
        // The workspace gives it what keeps the second click from what is under the message.
        const hub = readFileSync(join(__dirname, '../../src/hubv2/Hub.tsx'), 'utf8');
        const [, name] = hub.match(/<MoveToast[^]*?onPressed=\{(\w+)\}/) ?? [];
        expect(hub).toMatch(new RegExp(`const ${name} = useSecondClick\\(\\);`));
    });

    it('has what went wrong before over what is told now, each with its own button, and the focus stays on it', () => {
        const [first, second] = [{ask: {id: 1}}, {ask: {id: 2}}] as never[];
        const failed = {serial: 1, text: 'A unknown', said: 'A unknown', flight: first};
        const {rerender, onAgain, onClose, onTold} = draw({...failed, failed: true, undo: false});
        const button = screen.getByRole('button', {name: 'Read again'});
        act(() => button.focus());
        const [calls, told] = [{onUndo: jest.fn(), onAgain, onClose, onTold}, {text: 'Cleared', said: 'Cleared', failed: false}];
        const other = {serial: 2, text: 'B unknown', said: 'B unknown', flight: second};
        rerender(<MoveToast labels={labels} {...calls}
            toast={{...told, serial: 3, undo: true, flight: null, standing: [failed, other]}} />);
        expect([...box().querySelectorAll('p')].map((line) => line.textContent)).toEqual(['A unknown', 'B unknown', 'Cleared']);
        expect(document.activeElement).toBe(button);
        fireEvent.click(screen.getAllByRole('button', {name: 'Read again'})[1]);
        expect(onAgain.mock.calls).toEqual([[second]]);
        expect(screen.getByRole('button', {name: 'Undo'})).not.toBeNull();
        expect(box().classList.contains('local-dimensions-hubv2-movetoast--whole')).toBe(true);
        // The time of what is told now is counted all the same.
        act(() => button.blur());
        pass(TOLD);
        expect([onTold, onClose].map((call) => call.mock.calls.length)).toEqual([1, 0]);
        // How far a run is cannot be closed, but what went wrong over it can.
        rerender(<MoveToast labels={labels} {...calls}
            toast={{...told, serial: 4, undo: false, flight: null, going: true, standing: [failed]}} />);
        fireEvent.click(screen.getByRole('button', {name: 'Close'}));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('offers to undo, to read again, or neither, and is no live region', () => {
        const {onUndo, unmount} = draw();
        fireEvent.click(screen.getByRole('button', {name: 'Undo'}));
        expect(onUndo).toHaveBeenCalled();
        expect(screen.queryByRole('button', {name: 'Read again'})).toBeNull();
        expect(box().closest('[aria-live], [role="status"], [role="alert"]')).toBeNull();
        expect(screen.getByText('Moved to B').title).toBe('"A" moved to "B", position 1 of 2.');
        unmount();
        const {onAgain} = draw({undo: false, failed: true, flight: {} as never});
        fireEvent.click(screen.getByRole('button', {name: 'Read again'}));
        expect(onAgain).toHaveBeenCalled();
        expect(screen.queryByRole('button', {name: 'Undo'})).toBeNull();
    });

    it('keeps the position apart from the name that may be cut, and the sentence whole', () => {
        draw({text: 'Moved to A long name, position 2', tail: 'position 2'});
        const parts = [...box().querySelectorAll('p > span')].map((part) => part.textContent);
        expect(parts).toEqual(['Moved to A long name,', 'position 2']);
        expect(box().querySelector('p')?.textContent).toBe('Moved to A long name, position 2');
    });

    it('is read whole when it is about something else than a move, as what went wrong is', () => {
        const whole = (toast: Partial<MoveToastProps['toast']>): boolean => {
            const {unmount} = draw(toast);
            const found = box().classList.contains('local-dimensions-hubv2-movetoast--whole');
            unmount();
            return found;
        };
        expect([whole({}), whole({failed: true}), whole({notice: {undo: null, back: jest.fn()}})]).toEqual([false, true, true]);
    });

    it('has a name with markup in it as text, wherever it stands in what is told', () => {
        const text = '"<b>A</b>" and "B" are now related.';
        const before = '<img src=x onerror=1> was not moved.';
        draw({text, said: text, standing: [{serial: 0, text: before, said: before, flight: null}]});
        [text, before].forEach((words) => expect(box().textContent).toContain(words));
        expect(box().querySelector('b, img')).toBeNull();
    });

    it('gives its room back when it goes', () => {
        const {onRoom, unmount} = draw();
        unmount();
        expect(onRoom).toHaveBeenLastCalledWith(0);
    });
});

describe('a message that leads somewhere', () => {
    it('has the word of where in place of "Undo", and stays until it is closed', () => {
        jest.useFakeTimers();
        const {onTold, onUndo} = draw({notice: {undo: jest.fn(), back: jest.fn(), way: 'Show it'}});
        pass(TOLD * 2);
        expect(onTold).not.toHaveBeenCalled();
        expect(screen.queryByRole('button', {name: 'Undo'})).toBeNull();
        fireEvent.click(screen.getByRole('button', {name: 'Show it'}));
        expect(onUndo).toHaveBeenCalledTimes(1);
        jest.useRealTimers();
    });
});
