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
 * Tests for how somebody goes about the network: along a relation and back, to a competency the tree has not read, and where the
 * focus is once the last card is gone.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import type {NetworkDrawing} from '../../src/hubv2/networkview';
import {useNewcomer, useOnceThere, useSides, useStateFocus} from '../../src/hubv2/usenetworkways';
import type {ThereHost} from '../../src/hubv2/usenetworkways';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
const notify = jest.fn<Promise<void>, [unknown]>(() => Promise.resolve());
jest.mock('../../src/hubv2/amd', () => ({notifyError: (error: unknown) => notify(error)}));

const box = (x: number, y: number) => ({x, y, width: 232, height: 88});

describe('a key of a side', () => {
    // 1 and 9 are both related to 2, which is nearer to 1.
    const map = {columns: [[[1, 9], [2]]], boxes: {c1: box(0, 0), c9: box(0, 100), c2: box(300, 10)},
        beside: new Map([[1, [2]], [9, [2]], [2, [1, 9]]])} as unknown as NetworkDrawing;
    const sides = () => renderHook(() => useSides()).result.current;

    it('follows a relation there and back again, whoever is nearer', () => {
        const go = sides();
        expect([go(map, 'c9', {key: 'ArrowRight'}), go(map, 'c2', {key: 'ArrowLeft'}), go(map, 'c9', {key: 'ArrowRight'})])
            .toEqual(['c2', 'c9', 'c2']);
    });

    it('forgets the way back with any other key', () => {
        const go = sides();
        go(map, 'c9', {key: 'ArrowRight'});
        expect(go(map, 'c2', {key: 'ArrowDown'})).toBeNull();
        expect(go(map, 'c2', {key: 'ArrowLeft'})).toBe('c1');
    });

    it('is used where there is nobody on that side, and left to the browser with Alt, Ctrl, Meta or Shift', () => {
        const go = sides();
        expect([go(map, 'c1', {key: 'ArrowLeft'}), go(map, 'c1', {key: 'ArrowRight', altKey: true})]).toEqual(['', null]);
    });
});

describe('a card that comes', () => {
    const drawn = (...ids: number[]) =>
        ({boxes: Object.fromEntries(ids.map((id) => [`c${id}`, box(id, 0)]))}) as unknown as NetworkDrawing;
    type Given = {drawing: NetworkDrawing | null, made: [number, number][]};

    it('is brought into sight where a relation made here brought it, with where the others were', () => {
        const join = jest.fn();
        const {rerender} = renderHook(({drawing, made}: Given) => useNewcomer(drawing, made, join),
            {initialProps: {drawing: null, made: []} as Given});
        // All of them come together: that has its own view.
        rerender({drawing: drawn(1, 2), made: [[1, 2]]});
        expect(join).not.toHaveBeenCalled();
        // Somebody else's, with a reading.
        rerender({drawing: drawn(1, 2, 4), made: [[1, 2]]});
        expect(join).not.toHaveBeenCalled();
        rerender({drawing: drawn(1, 2, 3, 4), made: [[1, 3], [1, 2]]});
        expect(join.mock.calls).toEqual([['c3', [box(1, 0), box(2, 0), box(4, 0)]]]);
        rerender({drawing: drawn(1, 2, 4), made: [[1, 2]]});
        expect(join).toHaveBeenCalledTimes(1);
    });
});

describe('a competency the tree has not read', () => {
    /**
     * The hook over a tree that gains what is opened.
     *
     * @param {object} extra What of the workspace is another.
     * @returns {object} What it is asked by, what it has and lets go of, and how many choices there were.
     */
    const mount = (extra: Partial<ThereHost> = {}) => {
        const tree = new Set([1]);
        const opening: (() => void)[] = [];
        const state = {choices: 0};
        const host: ThereHost = {
            has: (id) => tree.has(id), above: () => [1], choices: () => state.choices, gone: jest.fn(),
            find: jest.fn(async() => [1] as number[] | null),
            open: jest.fn((id: number) => new Promise<void>((resolve) => {
                opening.push(() => {
                    tree.add(id);
                    resolve();
                });
            })), ...extra,
        };
        const ask = renderHook(() => useOnceThere({current: host})).result.current;
        return {ask, host, state, land: () => act(async() => {
            await Promise.resolve();
            opening.splice(0).forEach((one) => one());
        })};
    };
    const act1 = jest.fn();
    const act2 = jest.fn();
    beforeEach(() => [act1, act2, notify].forEach((mock) => mock.mockClear()));

    it('is waited for once, and then all that was asked of it is done in its order', async() => {
        const {ask, host, land} = mount();
        ask(7, () => act1('select'));
        ask(7, () => act1('edit'));
        expect(act1).not.toHaveBeenCalled();
        await land();
        expect([act1.mock.calls, (host.open as jest.Mock).mock.calls]).toEqual([[['select'], ['edit']], [[7, [1]]]]);
        ask(7, act2);
        expect([act2.mock.calls.length, (host.open as jest.Mock).mock.calls.length]).toEqual([1, 1]);
    });

    it('takes back nobody who pressed another, or selected one in the tree, meanwhile', async() => {
        const {ask, land} = mount();
        ask(7, act1);
        ask(8, act2);
        await land();
        expect([act1.mock.calls.length, act2.mock.calls.length]).toEqual([0, 1]);
        const other = mount();
        act2.mockClear();
        other.ask(7, act2);
        other.state.choices++;
        await other.land();
        expect(act2).not.toHaveBeenCalled();
    });

    it('is looked for where nobody tells where it is, and told to be gone where it is', async() => {
        const gone = mount({above: () => null, find: jest.fn(async() => null)});
        await act(async() => gone.ask(7, act1));
        expect([(gone.host.gone as jest.Mock).mock.calls.length, act1.mock.calls.length]).toEqual([1, 0]);
        // The next press asks anew.
        await act(async() => gone.ask(7, act1));
        expect(gone.host.find).toHaveBeenCalledTimes(2);
    });

    it('tells what went wrong, and does nothing', async() => {
        const {ask} = mount({open: () => Promise.reject(new Error('no'))});
        await act(async() => ask(7, act1));
        expect([notify.mock.calls.length, act1.mock.calls.length]).toEqual([1, 0]);
    });
});

describe('the focus once the last card is gone', () => {
    const mount = (owes: boolean, from: 'drawn' | 'reading' = 'drawn') => {
        document.body.innerHTML = '<button id="on">Relate</button><button id="other">Other</button>';
        const place = {current: document.getElementById('on')};
        const owed = jest.fn(() => owes);
        return {owed, ...renderHook(({stage}) => useStateFocus(stage, place, owed),
            {initialProps: {stage: from as Parameters<typeof useStateFocus>[0]}})};
    };
    const active = (): string | undefined => document.activeElement?.id;

    it('goes to what can be done, from a card that had it, and once', () => {
        const {rerender, owed} = mount(true);
        rerender({stage: 'none'});
        rerender({stage: 'none'});
        expect([active(), owed.mock.calls.length]).toEqual(['on', 1]);
    });

    it('stays with who has it elsewhere, or was not on the map, and waits for what is being read', () => {
        const away = mount(true);
        document.getElementById('other')?.focus();
        away.rerender({stage: 'none'});
        expect(active()).toBe('other');
        // As the page opens nobody asked for it.
        const {rerender} = mount(false, 'reading');
        rerender({stage: 'none'});
        expect(active()).toBe('');
        // From what goes with the last card, whatever that was: a line's toolbar too.
        mount(false).rerender({stage: 'none'});
        expect(active()).toBe('on');
        // Or from the card itself, which the library takes out a moment later.
        const late = mount(true);
        document.body.insertAdjacentHTML('beforeend', '<div class="react-flow__node" tabindex="-1" id="card"></div>');
        document.getElementById('card')?.focus();
        late.rerender({stage: 'none'});
        expect(active()).toBe('on');
        const waits = mount(true);
        waits.rerender({stage: 'reading'});
        expect([active(), waits.owed.mock.calls.length]).toEqual(['', 0]);
    });
});
