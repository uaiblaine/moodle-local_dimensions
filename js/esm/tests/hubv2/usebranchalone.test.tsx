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
 * Tests for one branch alone over time: every way in and out, what is told of each and what leads back, and what keeps it there
 * while its competency is read again.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {MapView} from '../../src/hubv2/mapview';
import {failBranch, forgetBranch, insertChildren, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {STOP, useBranchAlone, useNoParents, useOwedFocus} from '../../src/hubv2/usebranchalone';
import type {Alone, AloneHost} from '../../src/hubv2/usebranchalone';
import type {Labels} from '../../src/hubv2/strings';
import {pageOf, treeOf} from './trees';
import type {Structure} from './trees';

const notify = jest.fn<Promise<void>, [unknown]>(() => Promise.resolve());
jest.mock('../../src/hubv2/amd', () => ({notifyError: (error: unknown) => notify(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, work: Promise<unknown>) => work}));

const labels = {
    'hubv2_branch_again': 'again {$a}', 'hubv2_branch_gone': 'gone {$a}', 'hubv2_branch_led': 'led to {$a}',
    'hubv2_branch_left': 'whole', 'hubv2_branch_nothere': 'not here {$a}', 'hubv2_branch_only': 'only {$a}',
    'hubv2_network_back': 'back', 'hubv2_network_led': '{$a->arrangement}: {$a->name}', 'hubv2_arrange_network': 'Network',
    'hubv2_network_ledboth': '{$a->arrangement}: {$a->name} twice', 'hubv2_network_noparent': 'no parents, {$a}',
    'hubv2_arrange_columns': 'Columns', 'hubv2_arrange_board': 'Board',
} as unknown as Labels;
const ALL: Structure = {'0': [1, 2], '1': [11, 12], '11': [111], '2': [21]};
const WHOLE: MapView = {arrangement: 'columns', only: null};
const ALONE: MapView = {arrangement: 'columns', only: 1};

type Given = {tree: Tree, selected?: number | null, adrift?: number[], restored?: boolean, drawn?: boolean};
type Setup = {view?: MapView, carried?: {id: number, name: string} | null, host?: Partial<AloneHost>} & Given;

/**
 * The hook over a workspace that keeps the view, the tree and the selection.
 *
 * @param {object} setup What it begins with.
 * @returns {object} What it answers, and what it asked.
 */
const mount = ({view = WHOLE, carried = null, host = {}, ...first}: Setup) => {
    const asked = {
        settle: jest.fn(), draw: jest.fn(), reach: jest.fn(), choose: jest.fn(), nameOf: jest.fn((id: number) => `C${id}`),
        find: jest.fn<Promise<number[] | null>, [number]>(() => new Promise(() => undefined)),
        path: jest.fn(() => Promise.resolve()), reload: jest.fn(() => Promise.resolve()),
        read: jest.fn<Promise<void>, [number]>(() => Promise.resolve()), strand: jest.fn(), ...host,
    };
    const treeRef = {current: first.tree};
    const shown: {alone: Alone, view: MapView}[] = [];
    const {rerender} = renderHook(({tree, selected = null, adrift = [], restored = false, drawn = true}: Given) => {
        const [now, show] = useState(view);
        const box = useRef<AloneHost | null>(null);
        const [lost] = useState(() => new Map<string, Set<number>>());
        const key = adrift.join();
        lost.set(key, lost.get(key) ?? new Set(adrift));
        const alone = useBranchAlone({labels, view: now, show, tree, treeRef, selected, carried, restored, drawn,
            adrift: lost.get(key) as Set<number>}, box);
        box.current = asked as unknown as AloneHost;
        shown.push({alone, view: now});
    }, {initialProps: first});
    let given = first;
    return {
        asked,
        now: () => shown[shown.length - 1],
        draw: (next: Partial<Given>) => {
            given = {...given, ...next};
            treeRef.current = given.tree;
            rerender(given);
        },
        put: (tree: Tree) => {
            treeRef.current = tree;
        },
    };
};
const settle = () => act(async() => {
    for (let turn = 0; turn < 8; turn++) {
        await Promise.resolve();
    }
});

beforeEach(() => notify.mockClear());

describe('it comes', () => {
    it('by its command: the map shows it alone, its card is current and owed the focus, and it is said', () => {
        const {now, asked} = mount({tree: treeOf(ALL)});
        expect([now().alone.on, now().alone.name]).toEqual([false, '']);
        act(() => now().alone.enter(1));
        expect([now().view, now().alone.on, now().alone.name]).toEqual([ALONE, true, 'C1']);
        expect([asked.choose.mock.calls, now().alone.owed.current, now().alone.said]).toEqual([[[1]], 'c1', 'only C1']);
        expect([asked.settle, asked.draw].map((mock) => mock.mock.calls.length)).toEqual([1, 1]);
    });

    it('with the current one left as it is where that is in the branch, and not where it is beside it', () => {
        const inside = mount({tree: treeOf(ALL), selected: 111});
        act(() => inside.now().alone.enter(1));
        expect(inside.asked.choose).not.toHaveBeenCalled();
        const beside = mount({tree: treeOf(ALL), selected: 2});
        act(() => beside.now().alone.enter(1));
        expect(beside.asked.choose.mock.calls).toEqual([[1]]);
    });

    it('in the place of another that stood alone, and the way out leads to the whole all the same', () => {
        const {now} = mount({tree: treeOf(ALL), view: ALONE});
        act(() => now().alone.enter(11));
        expect(now().view.only).toBe(11);
        act(() => now().alone.leave('card'));
        expect(now().view).toEqual(WHOLE);
    });
});

describe('it ends', () => {
    it('by its cross or by the command, with the focus owed to its card, and by an Escape with the focus where it is', () => {
        (['card', 'stays'] as const).forEach((focus) => {
            const {now, asked} = mount({tree: treeOf(ALL), view: ALONE});
            act(() => now().alone.leave(focus));
            expect([now().view, now().alone.on, now().alone.owed.current]).toEqual([WHOLE, false, focus === 'card' ? 'c1' : null]);
            expect(now().alone.left).toMatchObject({how: 'left', id: 1, name: 'C1', view: ALONE});
            expect([now().alone.said, asked.settle.mock.calls.length]).toEqual(['whole', 1]);
        });
    });

    it('for whoever is led out of it, by name, and for the structure by none', () => {
        const {now} = mount({tree: treeOf(ALL), view: ALONE});
        act(() => now().alone.led(WHOLE, 2, ['branch']));
        expect([now().view, now().alone.left?.how, now().alone.said]).toEqual([WHOLE, 'led', 'led to C2']);
        const root = mount({tree: treeOf(ALL), view: ALONE});
        act(() => root.now().alone.led(WHOLE, 0, ['branch']));
        expect(root.now().alone.said).toBe('whole');
    });

    it('not where only something else gave way', () => {
        const {now} = mount({tree: treeOf(ALL), view: ALONE});
        act(() => now().alone.led({arrangement: 'board', only: 1}, 2, []));
        expect([now().view, now().alone.left, now().alone.said]).toEqual([{arrangement: 'board', only: 1}, null, '']);
    });

    it('with its competency, or with one above it, and with no way back', () => {
        const deep = {view: {arrangement: 'columns', only: 11} as MapView, tree: treeOf(ALL)};
        [11, 1].forEach((id) => {
            const {now} = mount(deep);
            act(() => now().alone.gone([id]));
            expect([now().view.only, now().alone.left?.how, now().alone.said]).toEqual([null, 'gone', 'gone C11']);
        });
        // The control: one under it, and one beside it.
        const {now} = mount(deep);
        act(() => now().alone.gone([111, 12]));
        expect([now().view.only, now().alone.left]).toEqual([11, null]);
    });
});

describe('the current one, whom the tree may have closed', () => {
    const NET: MapView = {arrangement: 'network', only: 1, centre: null};
    const ways: [string, MapView, (alone: Alone) => void][] = [
        ['its cross', ALONE, (alone) => alone.leave('card')], ['an Escape', ALONE, (alone) => alone.leave('stays')],
        ['a name that leads out', ALONE, (alone) => alone.led(WHOLE, 2, ['branch'])],
        ['a relation that does', ALONE, (alone) => alone.leaveFor('C2')],
        ['its competency gone', ALONE, (alone) => alone.gone([1])],
        ['a network that has not whom somebody is led to', NET, (alone) => alone.led(ALONE, 2, ['network'])],
        ['a network left for who gives a parent', NET, (alone) => alone.leaveNetwork('columns')],
    ];

    it.each(ways)('has its way opened as the map becomes another by %s, before that is drawn', (name, view, end) => {
        const seen: unknown[] = [];
        const {now, asked} = mount({tree: treeOf(ALL), view, selected: 111});
        asked.reach.mockImplementation(() => seen.push(now().view));
        act(() => end(now().alone));
        expect([seen, now().view === view]).toEqual([[view], false]);
    });

    it('is left as it is by a way in, and by one that shows another part of the same', () => {
        const {now, asked} = mount({tree: treeOf(ALL), selected: 111});
        act(() => now().alone.enter(1));
        act(() => now().alone.led({arrangement: 'board', only: 1}, 11, []));
        expect(asked.reach).not.toHaveBeenCalled();
    });
});

describe('the way back', () => {
    it('leads to the view there was, and is told no more', () => {
        const board: MapView = {arrangement: 'board', only: 1};
        const {now} = mount({tree: treeOf(ALL), view: board});
        act(() => now().alone.leave('card'));
        expect(now().view).toEqual({arrangement: 'board', only: null});
        act(() => now().alone.again());
        expect([now().view, now().alone.left, now().alone.owed.current, now().alone.said]).toEqual([board, null, 'c1', 'only C1']);
    });

    it('gives the focus to the current one where that is in it, and a branch that is entered to its own card', () => {
        const owes = (selected: number): (string | null)[] => {
            const {now} = mount({tree: treeOf(ALL), selected});
            act(() => now().alone.enter(1));
            const entered = now().alone.owed.current;
            act(() => now().alone.leave('stays'));
            act(() => now().alone.again());
            return [entered, now().alone.owed.current];
        };
        expect([owes(11), owes(2)]).toEqual([['c1', 'c11'], ['c1', 'c1']]);
    });

    it('is closed by the person, and goes as another branch is chosen', () => {
        const {now} = mount({tree: treeOf(ALL), view: ALONE});
        act(() => now().alone.leave('card'));
        act(() => now().alone.close());
        expect([now().alone.left, now().view]).toEqual([null, WHOLE]);
        act(() => now().alone.enter(1));
        act(() => now().alone.leave('card'));
        act(() => now().alone.enter(2));
        expect([now().alone.left, now().view.only]).toEqual([null, 2]);
    });
});

describe('who is current outside it', () => {
    it('is told of, once, for as long as they are: it is not led out of', () => {
        const {now, draw} = mount({tree: treeOf(ALL), view: ALONE, selected: 11});
        expect([now().alone.outside, now().alone.said]).toEqual(['', '']);
        draw({selected: 2});
        expect([now().alone.outside, now().alone.said, now().view]).toEqual(['C2', 'not here C2', ALONE]);
        draw({selected: null});
        expect(now().alone.outside).toBe('');
    });
});

describe('what is under it', () => {
    it('is read by itself though the tree has it closed, once, and not where it was lost', async() => {
        const tree = treeOf(ALL, []);
        const {asked, draw} = mount({tree, view: ALONE});
        await settle();
        expect(asked.read.mock.calls).toEqual([[1]]);
        draw({selected: 1});
        expect(asked.read).toHaveBeenCalledTimes(1);
        // Read: and forgotten again, as by a move.
        draw({tree: insertChildren(tree, 1, pageOf(ALL, 1))});
        draw({tree});
        expect(asked.read).toHaveBeenCalledTimes(2);
        expect(mount({tree, view: ALONE, adrift: [1]}).asked.read).not.toHaveBeenCalled();
        expect(mount({tree: failBranch(tree, 1), view: ALONE}).asked.read).not.toHaveBeenCalled();
        expect(mount({tree, view: WHOLE}).asked.read).not.toHaveBeenCalled();
    });

    it('asks again by its card where the server refused it, which is reported', async() => {
        const refused = {errorcode: 'nopermissions'};
        const {asked} = mount({tree: treeOf(ALL, []), view: ALONE, host: {read: () => Promise.reject(refused)}});
        await settle();
        expect([asked.strand.mock.calls, notify.mock.calls]).toEqual([[[1]], [[refused]]]);
    });
});

describe('a tree that lacks its competency', () => {
    const TREE = treeOf(ALL);
    const without = removeNode(forgetBranch(TREE, 1), 1);

    it('does not end it while nobody said that it is gone, and has the way to where it is now read', async() => {
        const {now, asked, draw, put} = mount({tree: TREE, view: {arrangement: 'columns', only: 11}, host: {
            find: jest.fn(() => Promise.resolve([2])),
            path: jest.fn(async() => put(TREE)),
        }});
        draw({tree: removeNode(TREE, 11)});
        expect([now().view.only, now().alone.name, now().alone.left]).toEqual([11, 'C11', null]);
        await settle();
        expect([asked.find, asked.path].map((mock) => (mock as jest.Mock).mock.calls)).toEqual([[[11]], [[11, [2]]]]);
        expect([now().view.only, now().alone.lost, asked.reload.mock.calls]).toEqual([11, false, []]);
    });

    it('has the branch it came to read again where that was read whole before', async() => {
        const {asked, draw} = mount({tree: TREE, view: ALONE, host: {find: () => Promise.resolve([2])}});
        draw({tree: without});
        await settle();
        expect(asked.reload.mock.calls).toEqual([[2]]);
    });

    it('ends it once the server says that it is not there', async() => {
        const {now, draw} = mount({tree: TREE, view: ALONE, host: {find: () => Promise.resolve(null)}});
        draw({tree: without});
        await settle();
        expect([now().view, now().alone.left?.how, now().alone.said]).toEqual([WHOLE, 'gone', 'gone C1']);
    });

    it('says that it could not be read where no answer came, and asks once more on a press', async() => {
        const find = jest.fn<Promise<number[] | null>, [number]>(() => Promise.reject(new Error('Failed to fetch')));
        const {now, draw} = mount({tree: TREE, view: ALONE, host: {find}});
        draw({tree: without});
        await settle();
        expect([now().view, now().alone.lost, find.mock.calls.length]).toEqual([ALONE, true, 1]);
        act(() => now().alone.retry());
        await settle();
        expect(find).toHaveBeenCalledTimes(2);
        // It is there again: nothing was lost.
        draw({tree: TREE});
        expect(now().alone.lost).toBe(false);
    });

    it('moves nobody who chose another meanwhile', async() => {
        let answer: (path: null) => void = () => undefined;
        const {now, draw} = mount({tree: TREE, view: ALONE, host: {find: () => new Promise((resolve) => {
            answer = resolve;
        })}});
        draw({tree: without});
        act(() => now().alone.enter(2));
        answer(null);
        await settle();
        expect([now().view.only, now().alone.left]).toEqual([2, null]);
    });

    it('waits for what was open before the tab was drawn again, and has its name meanwhile', async() => {
        const carried = {id: 1, name: 'Domain'};
        const {now, asked, draw} = mount({tree: without, view: ALONE, carried});
        await settle();
        expect([now().alone.name, asked.find.mock.calls]).toEqual(['Domain', []]);
        draw({restored: true});
        expect(asked.find.mock.calls).toEqual([[1]]);
    });
});

it('gives the focus it owes once the map has the card, and once', () => {
    const owed = {current: 'c1' as string | null};
    const focus = jest.fn();
    const {rerender} = renderHook(({drawn, boxes}: {drawn: boolean, boxes: Record<string, unknown>}) =>
        useOwedFocus(owed, drawn, boxes, focus), {initialProps: {drawn: false, boxes: {c1: {}}}});
    rerender({drawn: true, boxes: {}});
    expect(focus).not.toHaveBeenCalled();
    rerender({drawn: true, boxes: {c1: {}}});
    rerender({drawn: true, boxes: {c1: {}}});
    expect(focus.mock.calls).toEqual([['c1']]);
});

describe('the focus that is owed while its card is waited for', () => {
    const wait = () => {
        document.body.innerHTML = '<button id="asked">Show</button><input id="search">';
        const at = (id: string): void => act(() => document.getElementById(id)?.focus());
        at('asked');
        const owed = {current: null as string | null};
        const focus = jest.fn();
        const hook = renderHook(({boxes}) => useOwedFocus(owed, true, boxes, focus),
            {initialProps: {boxes: {} as Record<string, unknown>}});
        owed.current = 'c1';
        hook.rerender({boxes: {}});
        return {owed, focus, at, draw: () => hook.rerender({boxes: {c1: {}}})};
    };

    it('is given to who is still where they asked, or on nothing since that went', () => {
        const still = wait();
        // As the window has the focus again.
        act(() => document.getElementById('asked')?.blur());
        still.at('asked');
        still.draw();
        expect(still.focus.mock.calls).toEqual([['c1']]);
        const {focus, draw} = wait();
        document.getElementById('asked')?.remove();
        draw();
        expect(focus).toHaveBeenCalledTimes(1);
    });

    it('is given to nobody who went on, not even once they are on nothing again', () => {
        const {owed, focus, at, draw} = wait();
        document.getElementById('asked')?.remove();
        at('search');
        expect(owed.current).toBeNull();
        act(() => document.getElementById('search')?.blur());
        draw();
        expect(focus).not.toHaveBeenCalled();
    });

    it('goes to who stands for a card that is not to come', () => {
        const focus = jest.fn();
        const owed = {current: 'c11' as string | null};
        renderHook(() => useOwedFocus(owed, true, {c1: {}}, focus, (key) => (key === 'c11' ? 'c1' : null)));
        expect([focus.mock.calls, owed.current]).toEqual([[['c1']], null]);
    });
});

describe('the network it stands on', () => {
    const NETWORK: MapView = {arrangement: 'network', only: null, centre: 7};

    it('gives way for who has no relation, is told so, and is gone back to as it was, with the focus on its Tab stop', () => {
        const {now, asked} = mount({tree: treeOf(ALL), view: NETWORK});
        act(() => now().alone.led({arrangement: 'board', only: null}, 2, ['network']));
        expect([now().view, now().alone.said]).toEqual([{arrangement: 'board', only: null}, 'Board: C2']);
        expect([now().alone.on, now().alone.left]).toEqual([false, {how: 'network', id: null, name: '', view: NETWORK, whom: 'C2',
            to: 'board'}]);
        act(() => now().alone.again());
        expect([now().view, now().alone.left, now().alone.owed.current]).toEqual([NETWORK, null, STOP]);
        // Nobody is chosen for it: whoever was led to stays current.
        expect([asked.choose.mock.calls, asked.settle.mock.calls.length, asked.draw.mock.calls.length]).toEqual([[], 2, 1]);
    });

    it('gives way with the branch, in one sentence, and comes back with it', () => {
        const both: MapView = {arrangement: 'network', only: 1, centre: 11};
        const {now} = mount({tree: treeOf(ALL), view: both});
        act(() => now().alone.led(WHOLE, 2, ['branch', 'network']));
        expect([now().view, now().alone.said]).toEqual([WHOLE, 'Columns: C2 twice']);
        act(() => now().alone.again());
        expect([now().view, now().alone.name]).toEqual([both, 'C1']);
    });

    it('says what comes back with it, and not its own name, which every arrangement has said of it', () => {
        const alone: MapView = {arrangement: 'network', only: 1, centre: null};
        const {now} = mount({tree: treeOf(ALL), view: alone});
        act(() => now().alone.led({arrangement: 'columns', only: 1}, 111, ['network']));
        const told = now().alone.said;
        act(() => now().alone.again());
        expect([now().view, now().alone.said]).toEqual([alone, told]);
        // The branch gave way as well.
        act(() => now().alone.led(WHOLE, 2, ['branch', 'network']));
        act(() => now().alone.again());
        expect(now().alone.said).toBe('only C1');
    });

    it('leaves the branch alone where only it gives way, and for who gives a competency another parent', () => {
        const {now} = mount({tree: treeOf(ALL), view: {...NETWORK, only: 1}});
        act(() => now().alone.leaveNetwork('columns'));
        expect([now().view, now().alone.on, now().alone.left?.how, now().alone.said]).toEqual([ALONE, true, 'parent',
            'no parents, Columns']);
    });

    it('says by itself who is not on it', () => {
        const {now} = mount({tree: treeOf(ALL), view: {...NETWORK, only: 1}, selected: 2});
        expect([now().alone.outside, now().alone.said]).toEqual(['', '']);
    });
});

it('leaves the network once as somebody begins to give another parent, whichever way they begin', () => {
    const leave = jest.fn();
    const {rerender} = renderHook(({on}) => useNoParents(on, 'board', leave), {initialProps: {on: false}});
    expect(leave).not.toHaveBeenCalled();
    rerender({on: true});
    rerender({on: true});
    expect(leave.mock.calls).toEqual([['board']]);
});

it('gives the focus to the Tab stop where a card has none, once there is a card at all', () => {
    const owed = {current: STOP as string | null};
    const focus = jest.fn();
    let stop: string | null = null;
    const {rerender} = renderHook(({boxes}) => useOwedFocus(owed, true, boxes, focus, () => stop),
        {initialProps: {boxes: {} as Record<string, unknown>}});
    expect([focus.mock.calls, owed.current]).toEqual([[], STOP]);
    stop = 'c7';
    rerender({boxes: {c7: {}}});
    expect([focus.mock.calls, owed.current]).toEqual([[['c7']], null]);
});
