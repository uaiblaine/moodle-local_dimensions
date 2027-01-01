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
 * The current competency's own list of what it is related to (userelated.ts): that only what was asked last counts.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import type {PathItem} from '../../src/hubv2/types';
import {useRelated} from '../../src/hubv2/userelated';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));

/** The readings that are out, by the competency: what answers each. */
let out: Record<number, {answer: (items: PathItem[]) => void, fail: () => void}> = {};
jest.mock('../../src/hubv2/repository', () => ({
    relatedTo: (id: number) => new Promise((resolve, reject) => {
        out[id] = {answer: resolve, fail: () => reject(new Error('lost'))};
    }),
}));

const item = (id: number): PathItem => ({id, shortname: `C${id}`, idnumber: '', path: '', pathids: []});
const told = ({state}: ReturnType<typeof useRelated>) => [state.status, ...state.items.map(({id}) => id)];

beforeEach(() => {
    out = {};
});

describe('what the current competency is related to', () => {
    it('is what a write brought with it, though a list read before the write comes after it', async() => {
        const {result} = renderHook(() => useRelated());
        act(() => result.current.read(1));
        act(() => result.current.put([item(2), item(3)]));
        await act(async() => out[1].answer([item(2)]));
        expect(told(result.current)).toEqual(['ready', 2, 3]);
    });

    it('is the last one\'s asked for, and nobody\'s once another is current', async() => {
        const {result} = renderHook(() => useRelated());
        act(() => result.current.read(1));
        act(() => result.current.read(4));
        await act(async() => out[4].answer([item(5)]));
        await act(async() => out[1].answer([item(2)]));
        expect(told(result.current)).toEqual(['ready', 5]);
        act(() => result.current.read(1));
        act(() => result.current.clear());
        await act(async() => out[1].answer([item(2)]));
        expect(told(result.current)).toEqual(['loading']);
    });

    it('is told of as it is read, and not when another was asked for since', async() => {
        const heard = jest.fn();
        const {result} = renderHook(() => useRelated((id, items) => heard(id, items.map((one) => one.id))));
        act(() => result.current.read(1));
        const late = out[1];
        act(() => result.current.read(4));
        await act(async() => late.answer([item(2)]));
        await act(async() => out[4].answer([item(5)]));
        expect(heard.mock.calls).toEqual([[4, [5]]]);
        // One that failed says nothing of anybody.
        act(() => result.current.read(4));
        await act(async() => out[4].fail());
        expect(heard).toHaveBeenCalledTimes(1);
    });

    it('is said not to have been read when it was not', async() => {
        const {result} = renderHook(() => useRelated());
        act(() => result.current.read(1));
        await act(async() => out[1].fail());
        expect(told(result.current)).toEqual(['failed']);
    });
});
