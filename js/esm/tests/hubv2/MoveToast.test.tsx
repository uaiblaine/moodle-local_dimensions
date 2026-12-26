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
    const calls = {onUndo: jest.fn(), onAgain: jest.fn(), onClose: jest.fn(), onRoom: jest.fn()};
    const said = '"A" moved to "B", position 1 of 2.';
    const view = render(<MoveToast labels={labels} {...calls}
        toast={{serial: 1, text: 'Moved to B', said, failed: false, undo: true, flight: null, ...toast}} />);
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
        const {onClose} = draw();
        pass(TOLD - 1);
        expect(onClose).not.toHaveBeenCalled();
        pass(1);
        expect(onClose).toHaveBeenCalledWith(false);
    });

    it('stays for as long as it says how far a run is, with no way to close it', () => {
        const {onClose} = draw({going: true, undo: false});
        pass(TOLD * 3);
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.queryAllByRole('button')).toHaveLength(0);
    });

    it('stays while the pointer is on it, and counts again once it leaves', () => {
        const {onClose} = draw();
        fireEvent.mouseEnter(box());
        pass(TOLD * 3);
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.mouseLeave(box());
        pass(TOLD - 1);
        expect(onClose).not.toHaveBeenCalled();
        pass(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays while the focus is on it', () => {
        const {onClose} = draw();
        act(() => screen.getByRole('button', {name: 'Undo'}).focus());
        pass(TOLD * 3);
        expect(onClose).not.toHaveBeenCalled();
        // From one of its buttons to the other is still on it.
        act(() => screen.getByRole('button', {name: 'Close'}).focus());
        pass(TOLD * 3);
        expect(onClose).not.toHaveBeenCalled();
        act(() => screen.getByRole('button', {name: 'Close'}).blur());
        pass(TOLD);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays until it is closed when something went wrong', () => {
        const {onClose} = draw({failed: true, undo: false});
        pass(TOLD * 10);
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', {name: 'Close'}));
        expect(onClose).toHaveBeenCalledWith(true);
    });

    it('closes on Escape, which goes no further', () => {
        const {onClose} = draw();
        const outside = jest.fn();
        document.addEventListener('keydown', outside);
        expect(fireEvent.keyDown(screen.getByRole('button', {name: 'Undo'}), {key: 'Escape'})).toBe(false);
        document.removeEventListener('keydown', outside);
        expect(onClose).toHaveBeenCalledWith(true);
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

    it('gives its room back when it goes', () => {
        const {onRoom, unmount} = draw();
        unmount();
        expect(onRoom).toHaveBeenLastCalledWith(0);
    });
});
