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
import Search from '../../src/hubv2/Search';
import {search} from '../../src/hubv2/repository';
import type {Labels} from '../../src/hubv2/strings';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => ({search: jest.fn()}));

const asked = search as unknown as jest.Mock;
const HIT = {items: [{id: 5, shortname: 'Communication', idnumber: 'COMM', path: 'Core'}], total: 1};
const labels = new Proxy({}, {get: (target, key) => String(key)}) as unknown as Labels;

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
        const field = typed('comm');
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
});
