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
import {useLedOnceRead, useNewcomer, useOnceThere, useSides, useStateFocus} from '../../src/hubv2/usenetworkways';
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

    it('is nobody where a relation made here joins two that had theirs: who is current is, then and as it is undone', () => {
        const join = jest.fn();
        const {rerender} = renderHook(({drawing, made}: Given) => useNewcomer(drawing, made, join),
            {initialProps: {drawing: drawn(1, 2, 3, 4), made: [[1, 2]]} as Given});
        // Read again, with a relation somebody else made between them.
        rerender({drawing: drawn(1, 2, 3, 4), made: [[1, 2]]});
        expect(join).not.toHaveBeenCalled();
        const all = [box(1, 0), box(2, 0), box(3, 0), box(4, 0)];
        rerender({drawing: drawn(1, 2, 3, 4), made: [[2, 3], [1, 2]]});
        expect(join.mock.calls).toEqual([[null, all]]);
        rerender({drawing: drawn(1, 2, 3, 4), made: [[1, 2]]});
        expect(join.mock.calls).toEqual([[null, all], [null, all]]);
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

    it('has nothing opened over who walked on from its card, and is selected all the same', async() => {
        document.body.innerHTML = '<button id="card">Card</button><button id="next">Next</button>';
        const at = (id: string): void => document.getElementById(id)?.focus();
        for (const [to, opened] of [['card', 1], ['next', 0]] as const) {
            [act1, act2].forEach((mock) => mock.mockClear());
            const {ask, land} = mount();
            at('card');
            ask(7, act1);
            ask(7, act2, 'here');
            at(to);
            await land();
            expect([act1.mock.calls.length, act2.mock.calls.length]).toEqual([1, opened]);
        }
        // One the tree has is not waited for.
        act2.mockClear();
        mount().ask(1, act2, 'here');
        expect(act2).toHaveBeenCalledTimes(1);
    });

    it('goes on being waited for, the second of two, as the first one\'s reading ends', async() => {
        const ends: (() => void)[] = [];
        const {ask, host} = mount({open: jest.fn(() => new Promise<void>((resolve) => {
            ends.push(resolve);
        }))});
        ask(7, act1);
        ask(8, act2);
        await act(async() => undefined);
        await act(async() => {
            ends[0]();
            await new Promise((resolve) => {
                window.setTimeout(resolve, 0);
            });
        });
        // A press more joins the one that is out, and does not read the way anew.
        ask(8, () => act2('edit'));
        await act(async() => undefined);
        expect((host.open as jest.Mock).mock.calls.map(([id]) => id)).toEqual([7, 8]);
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

describe('whoever is led to a competency while the network is read', () => {
    const lead = jest.fn(() => true);
    const untold = jest.fn();
    beforeEach(() => [lead, untold].forEach((mock) => mock.mockClear()));
    const led = (given: {on?: boolean, waits?: boolean, lacks?: boolean}, drawn: number[] = []) => {
        const waiting = {current: 'c7' as string | null};
        const quietly = {current: false};
        const draw = ({on = true, waits = false, lacks = false}: typeof given) =>
            useLedOnceRead(waiting, quietly, {on, waits, lacks: () => lacks}, new Set(drawn), lead, untold);
        return {waiting, quietly, ...renderHook(draw, {initialProps: given})};
    };

    it('goes on once it is read, and not before', () => {
        const {rerender, waiting} = led({waits: true});
        expect(lead).not.toHaveBeenCalled();
        rerender({waits: false});
        expect([lead.mock.calls, waiting.current]).toEqual([[[7]], 'c7']);
    });

    it('waits no more where it has a card nowhere, or could not be read, which is told', () => {
        lead.mockReturnValueOnce(false);
        expect([led({}).waiting.current, untold.mock.calls.length]).toEqual([null, 0]);
        lead.mockClear();
        expect([led({lacks: true}).waiting.current, untold.mock.calls.length, lead.mock.calls.length]).toEqual([null, 1, 0]);
    });

    it('has the map go there and keeps the focus where they went meanwhile, and no longer than for that', () => {
        document.body.innerHTML = '<input id="search">';
        const focus = (): void => act(() => document.getElementById('search')?.focus());
        const {rerender, waiting, quietly} = led({waits: true});
        expect(quietly.current).toBe(false);
        focus();
        expect([waiting.current, quietly.current]).toEqual(['c7', true]);
        lead.mockReturnValueOnce(false);
        rerender({waits: false});
        expect([waiting.current, quietly.current]).toEqual([null, false]);
        // Once it is read nobody waits: the focus that comes then is the card's own.
        document.getElementById('search')?.blur();
        const read = led({});
        focus();
        expect(read.quietly.current).toBe(false);
    });

    it('is left alone on another map, and where it has its card', () => {
        expect([led({on: false}).waiting.current, led({}, [7]).waiting.current, lead.mock.calls.length]).toEqual(['c7', 'c7', 0]);
    });
});
