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
 * Tests for when the search's results are on the page, only while the reader is in the search, and for what a result says.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {notifyError} from '../../src/hubv2/amd';
import Search from '../../src/hubv2/Search';
import {search} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({search: jest.fn()}));

const asked = search as unknown as jest.Mock;
const HIT = {items: [{id: 5, shortname: 'Communication', idnumber: 'COMM', path: 'Core'}], total: 1};
const labels = new Proxy({'hubv2_search_none': 'nothing with “{$a}”', 'hubv2_searchresults': '{$a} results'} as Labels,
    {get: (words, key) => words[String(key)] ?? String(key)});

/**
 * Draw the search beside another control, focus the field and type.
 *
 * @param {string} text The text typed.
 * @returns {HTMLElement} The field.
 */
const typed = (text: string): HTMLElement => {
    render(<div><Search labels={labels} frameworkid={1} onChoose={jest.fn()} /><button type="button">outline</button></div>);
    const field = screen.getByRole('searchbox');
    act(() => field.focus());
    fireEvent.change(field, {target: {value: text}});
    return field;
};

/**
 * Let the wait after the last key pass, and the answers already given arrive.
 *
 * @returns {Promise<void>}
 */
const settle = async(): Promise<void> => {
    await act(async() => {
        jest.advanceTimersByTime(400);
        await Promise.resolve();
    });
};

/**
 * The hit's button, null when the results are not on the page.
 *
 * @returns {HTMLElement|null} The button.
 */
const hit = (): HTMLElement | null => screen.queryByRole('button', {name: /Communication/});

describe('Search', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        (notifyError as jest.Mock).mockClear();
        asked.mockReset();
        asked.mockResolvedValue(HIT);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('closes the results on a press outside, and keeps them on a press inside', async() => {
        typed('comm');
        await settle();
        fireEvent.pointerDown(hit() as HTMLElement);
        expect(hit()).not.toBeNull();
        fireEvent.pointerDown(screen.getByText('outline'));
        expect(hit()).toBeNull();
    });

    it('closes the results when the focus leaves, and keeps them when it moves to a result', async() => {
        const field = typed('comm');
        await settle();
        act(() => (hit() as HTMLElement).focus());
        expect(hit()).not.toBeNull();
        // Safari gives a pressed button no focus: the field loses it to nothing, and the press must still land.
        fireEvent.blur(field, {relatedTarget: null});
        expect(hit()).not.toBeNull();
        act(() => screen.getByText('outline').focus());
        expect(hit()).toBeNull();
    });

    it('ignores the answer for a text since cleared', async() => {
        let answer: (value: unknown) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            answer = resolve;
        }));
        const field = typed('comm');
        await settle();
        expect(asked).toHaveBeenCalledTimes(1);
        fireEvent.change(field, {target: {value: ''}});
        await act(async() => answer(HIT));
        expect(hit()).toBeNull();
    });

    it('keeps a late answer closed after Escape, until the reader types again', async() => {
        let answer: (value: unknown) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            answer = resolve;
        }));
        const field = typed('comm');
        await settle();
        fireEvent.keyDown(field, {key: 'Escape'});
        await act(async() => answer(HIT));
        expect(hit()).toBeNull();
        asked.mockResolvedValue(HIT);
        fireEvent.change(field, {target: {value: 'commu'}});
        await settle();
        expect(hit()).not.toBeNull();
    });

    it('stays closed when Escape in the results gives the focus back to the field', async() => {
        const field = typed('comm');
        await settle();
        act(() => (hit() as HTMLElement).focus());
        fireEvent.keyDown(hit() as HTMLElement, {key: 'Escape'});
        expect(document.activeElement).toBe(field);
        expect(hit()).toBeNull();
        // Control: leaving and coming back shows them again.
        act(() => screen.getByText('outline').focus());
        act(() => field.focus());
        expect(hit()).not.toBeNull();
    });

    it('keeps a late answer closed when the reader has left, and shows it when they come back', async() => {
        let answer: (value: unknown) => void = () => undefined;
        asked.mockReturnValue(new Promise((resolve) => {
            answer = resolve;
        }));
        const field = typed('comm');
        await settle();
        act(() => screen.getByText('outline').focus());
        await act(async() => answer(HIT));
        expect(hit()).toBeNull();
        act(() => field.focus());
        expect(hit()).not.toBeNull();
    });

    it('says a result\'s ID number and its place, or whichever it has', async() => {
        asked.mockResolvedValue({items: [HIT.items[0], {id: 6, shortname: 'Root', idnumber: 'R', path: ''},
            {id: 7, shortname: 'Loose', idnumber: '', path: 'Core'}, {id: 8, shortname: 'Bare', idnumber: '', path: ''}],
        total: 4});
        typed('comm');
        await settle();
        expect(screen.getAllByRole('listitem').map((item) => [...item.querySelectorAll('span')].map((part) => part.textContent)))
            .toEqual([['Communication', 'COMM · Core'], ['Root', 'R'], ['Loose', 'Core'], ['Bare']]);
    });

    it('keeps from the workspace the Escape that closes the results, and no other', async() => {
        const heard = jest.fn();
        document.addEventListener('keydown', heard);
        const field = typed('c');
        // Nothing is searched for, and nothing is open.
        fireEvent.keyDown(field, {key: 'Escape'});
        expect(heard).toHaveBeenCalledTimes(1);
        fireEvent.change(field, {target: {value: 'commu'}});
        await settle();
        fireEvent.keyDown(field, {key: 'Escape'});
        expect(heard).toHaveBeenCalledTimes(1);
        // Nothing is open now: the next one is somebody else's.
        fireEvent.keyDown(field, {key: 'Escape'});
        expect(heard).toHaveBeenCalledTimes(2);
        document.removeEventListener('keydown', heard);
    });

    describe('without hits', () => {
        const live = (): string => document.querySelector('[aria-live]')?.textContent ?? '';
        const spins = (): boolean => document.querySelector('.spinner-border') !== null;
        const NONE = {items: [], total: 0};
        /**
         * Have the next search answered by hand.
         *
         * @returns {object} What answers it.
         */
        const byHand = (): {come: (value: unknown) => Promise<void>, fail: (reason: unknown) => Promise<void>} => {
            let [come, fail]: ((value: unknown) => void)[] = [() => undefined, () => undefined];
            asked.mockReturnValueOnce(new Promise((resolve, reject) => {
                [come, fail] = [resolve, reject];
            }));
            return {come: (value) => act(async() => come(value)), fail: (reason) => act(async() => fail(reason))};
        };

        it('says that it searches from the first letters on, and tells it once that has lasted', async() => {
            const answer = byHand();
            typed('comm');
            expect(screen.getByText('hubv2_search_waiting')).toBeInTheDocument();
            expect([spins(), live()]).toEqual([true, '']);
            act(() => {
                jest.advanceTimersByTime(500);
            });
            expect(live()).toBe('hubv2_search_waiting');
            await answer.come(HIT);
            expect([spins(), live(), screen.queryByText('hubv2_search_waiting')]).toEqual([false, 'hubv2_searchresults_one', null]);
        });

        it('keeps the hits there are while the next ones are waited for, and nothing else', async() => {
            const field = typed('comm');
            await settle();
            const answer = byHand();
            fireEvent.change(field, {target: {value: 'commu'}});
            expect(hit()).not.toBeNull();
            expect([spins(), screen.queryByText('hubv2_search_waiting')]).toEqual([true, null]);
            await settle();
            await answer.come(NONE);
            expect(screen.getByText('nothing with “commu”')).toBeInTheDocument();
            // That the text before had none says nothing of this one.
            fireEvent.change(field, {target: {value: 'commun'}});
            expect(screen.queryByText(/nothing with/)).toBeNull();
            expect(screen.getByText('hubv2_search_waiting')).toBeInTheDocument();
        });

        it('says for which text there was nothing, and clears the search with the focus in the field', async() => {
            asked.mockResolvedValue(NONE);
            const field = typed('zzz');
            await settle();
            expect(screen.getByText('nothing with “zzz”')).toBeInTheDocument();
            expect(live()).toBe('0 results');
            fireEvent.keyDown(field, {key: 'ArrowDown'});
            const clear = screen.getByRole('button', {name: 'hubv2_search_clear'});
            expect(clear).toHaveFocus();
            fireEvent.keyDown(clear, {key: 'ArrowUp'});
            expect(field).toHaveFocus();
            // The button goes with what it stood in, and takes the focus with it.
            clear.focus();
            fireEvent.click(clear);
            expect(field).toHaveValue('');
            expect(field).toHaveFocus();
            expect([document.querySelector('[data-region="search-empty"]'), live()]).toEqual([null, '']);
        });

        it('says that the search was not made, and makes it again, the focus in the field', async() => {
            asked.mockRejectedValueOnce(new Error('Failed to fetch'));
            const field = typed('comm');
            await settle();
            expect(live()).toBe('hubv2_search_failed');
            expect(notifyError).not.toHaveBeenCalled();
            const again = screen.getByRole('button', {name: 'hubv2_insights_retry'});
            again.focus();
            fireEvent.click(again);
            expect(field).toHaveFocus();
            expect(screen.getByText('hubv2_search_waiting')).toBeInTheDocument();
            await settle();
            expect(hit()).not.toBeNull();
            expect(asked).toHaveBeenLastCalledWith(1, 'comm');
        });

        it('hands on what the server refuses, and says nothing of a refusal for a text since changed', async() => {
            const refused = {errorcode: 'nopermissions', message: 'no'};
            const answer = byHand();
            const field = typed('comm');
            await settle();
            fireEvent.change(field, {target: {value: ''}});
            await answer.fail(refused);
            expect(notifyError).not.toHaveBeenCalled();
            asked.mockRejectedValueOnce(refused);
            fireEvent.change(field, {target: {value: 'comm'}});
            await settle();
            expect(notifyError).toHaveBeenCalledWith(refused);
        });
    });
});
