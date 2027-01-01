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
 * The one place that relates two competencies (userelations.ts), in the moves' lane and message (usemoves.ts), over the copy of
 * core and the real request: what can be undone after what, whatever was written before, meanwhile or since; one pair at a time;
 * and a page that is left and brought back.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef} from 'react';
import {load, notifyError} from '../../src/hubv2/amd';
import {moveAsk} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {RelationAsk} from '../../src/hubv2/relations';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {createTree, insertChildren, settleMove} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {FocusPlace} from '../../src/hubv2/undo';
import {useMoves} from '../../src/hubv2/usemoves';
import {madeAfter} from '../../src/hubv2/madepairs';
import type {MadePair} from '../../src/hubv2/madepairs';
import type {MovesHost} from '../../src/hubv2/usemoves';
import {useRelations} from '../../src/hubv2/userelations';
import type {RelationsHost} from '../../src/hubv2/userelations';
import {SLOW} from '../../src/hubv2/useslowly';
import {fakeCore, refusal} from './fakecore';
import type {FakeCore, RelationCall} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_rel_made': '{$a->a}+{$a->b}', 'hubv2_rel_undone': '{$a->a}-{$a->b}', 'hubv2_rel_already': 'HAD {$a->a}+{$a->b}',
    'hubv2_rel_making': '{$a->a}~{$a->b}', 'hubv2_rel_undoing': '{$a->a}/{$a->b}',
    'hubv2_rel_notmade': 'NO {$a->a}+{$a->b}', 'hubv2_rel_unknown': '{$a->a}?{$a->b}', 'hubv2_move_gone': 'GONE {$a}',
    'hubv2_moved_to': 'MOVED {$a->name}', 'hubv2_undo_key': 'PRESS {$a}',
} as unknown as Labels;

let core: FakeCore;
let tree: Tree;
let place: FocusPlace = 'map';
const seen = {said: [] as string[], put: [] as [number, number[], number][], dropped: [] as number[], focused: [] as number[]};

/** The services of a move, as the copy of core takes them. */
const MOVES: Record<string, (args: Record<string, unknown>) => Parameters<FakeCore['deps']['send']>> = {
    'core_competency_set_parent_competency': (args) =>
        [Number(args.competencyid), [{kind: 'parent', parent: Number(args.parentid)}]],
};

/**
 * Answer a request as the page's own core/ajax would.
 *
 * @param {Array} requests The calls.
 * @returns {Array} A promise for each.
 */
const answer = (requests: RelationCall[]): Promise<unknown>[] => {
    const [{methodname}] = requests;
    if (methodname.includes('_related_')) {
        return core.relate(requests);
    }
    return requests.map(async({methodname: name, args}) => {
        if (MOVES[name]) {
            return core.deps.send(...MOVES[name](args)).then((all) => (all as unknown[])[0]);
        }
        if (name === 'local_dimensions_browse_structure') {
            return core.browse(Number(args.parentid), Number(args.limitfrom), Number(args.limitnum));
        }
        if (name === 'local_dimensions_get_structure_nodes') {
            const asked = args.frameworkid === 9 ? args.competencyids as number[] : [];
            return (await core.deps.read({nodes: asked, pages: []})).nodes;
        }
        return (await core.deps.read({nodes: [Number(args.competencyid)], pages: []})).nodes[0];
    });
};

/** The pairs made in this visit. */
let made: MadePair[] = [];

/**
 * Draw both hooks over a structure of 1 with 11, and 2, 3 and 4.
 *
 * @returns {object} The hooks' result.
 */
const draw = () => {
    core = fakeCore([{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 11, parent: 1}]);
    made = [];
    tree = insertChildren(createTree(core.browse(0, 0, 25)), 1, core.browse(1, 0, 25));
    return renderHook(() => {
        const moveshost = useRef<MovesHost | null>(null);
        const relationshost = useRef<RelationsHost | null>({
            nameOf: (id) => `C${id}`,
            put: (id, items, other) => seen.put.push([id, items.map((item) => item.id), other]),
            drop: (ids) => seen.dropped.push(...ids),
            ended: (ask, end) => {
                made = madeAfter(made, ask, end);
            },
        });
        const moves = useMoves(labels, 9, false, moveshost);
        const relations = useRelations(labels, 9, moves, relationshost);
        moveshost.current = {
            tree: () => tree, nameOf: (id) => `C${id}`,
            land: async(placed) => {
                tree = settleMove(tree, placed);
            },
            drop: () => undefined, say: (words) => seen.said.push(words), focus: (id) => seen.focused.push(id),
            focusPlace: () => place, layerOpen: () => false, taken: () => false, clear: () => undefined, changed: () => undefined,
            relate: (ask) => {
                relations.write(ask);
            },
            readRelation: (ask) => {
                relations.again(ask);
            },
        };
        return {moves, relations};
    }).result;
};

/**
 * Let time pass, and what waits for nothing settle.
 *
 * @param {number} time How long, in milliseconds.
 * @returns {Promise} Resolves after it.
 */
const pass = (time: number = 0): Promise<void> => act(async() => {
    await jest.advanceTimersByTimeAsync(time);
});

/**
 * Hold the requests about relations back.
 *
 * @returns {Function} Lets them go.
 */
const hold = (): (() => Promise<void>) => {
    let open: (value?: unknown) => void = () => undefined;
    core.relations.gate = new Promise((resolve) => {
        open = resolve;
    });
    return async() => {
        core.relations.gate = null;
        open();
        await pass();
    };
};

/**
 * Press Ctrl+Z on the page.
 *
 * @returns {Promise} Resolves with whether the workspace took it, once what it did is done.
 */
const undoKey = async(): Promise<boolean> => {
    let kept = true;
    act(() => {
        kept = document.dispatchEvent(new KeyboardEvent('keydown', {key: 'z', ctrlKey: true, cancelable: true, bubbles: true}));
    });
    await pass();
    return !kept;
};

const ASK: RelationAsk = {a: 1, b: 2, on: true};

beforeEach(() => {
    jest.useFakeTimers();
    place = 'map';
    Object.assign(seen, {said: [], put: [], dropped: [], focused: []});
    (load as jest.Mock).mockImplementation(async() => ({call: answer}));
    (notifyError as unknown as jest.Mock).mockClear();
});
afterEach(() => jest.useRealTimers());

describe('a relation', () => {
    it('is told once with the key that undoes it, and the list it came with is put where it is shown', async() => {
        const hooks = draw();
        await act(() => hooks.current.relations.write(ASK));
        expect(seen.said).toEqual(['C1+C2 PRESS Ctrl+Z']);
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1+C2', undo: true, failed: false});
        expect(seen.put).toEqual([[1, [2], 2]]);
    });

    it('is given back by the message\'s button, and that is given back by nothing', async() => {
        const hooks = draw();
        await act(() => hooks.current.relations.write(ASK));
        act(() => hooks.current.moves.undo());
        await pass();
        expect(core.related()).toEqual([]);
        expect(seen.focused).toEqual([1]);
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1-C2', undo: false});
        expect([hooks.current.moves.undoable(), await undoKey()]).toEqual([false, false]);
    });

    it('is among those made in this visit until it is undone, and again once that is, and no pair that was there is', async() => {
        const hooks = draw();
        const pairs = (): string => made.map(({pair}) => pair.join('-')).join(' ');
        await act(() => hooks.current.relations.write({a: 3, b: 4, on: true}));
        await act(() => hooks.current.relations.write(ASK));
        expect(pairs()).toBe('1-2 3-4');
        expect(made[0].names).toEqual({'1': 'C1', '2': 'C2'});
        await act(() => hooks.current.relations.write({...ASK, on: false}));
        expect(pairs()).toBe('3-4');
        expect(await undoKey()).toBe(true);
        expect(pairs()).toBe('1-2 3-4');
        core.others.relate([2, 3]);
        await act(() => hooks.current.relations.write({a: 2, b: 3, on: true}));
        expect(pairs()).toBe('1-2 3-4');
    });

    it('that was undone comes back by Ctrl+Z', async() => {
        const hooks = draw();
        core.others.relate([1, 2]);
        await act(() => hooks.current.relations.write({...ASK, on: false}));
        expect(await undoKey()).toBe(true);
        expect(core.related()).toEqual([[1, 2]]);
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1+C2', undo: false});
    });

    it('that was undone in the list of a line comes back by Ctrl+Z with the focus where it is', async() => {
        const hooks = draw();
        core.others.relate([1, 2]);
        await act(() => hooks.current.relations.write({...ASK, on: false}));
        place = 'list';
        expect(await undoKey()).toBe(true);
        expect([core.related(), seen.focused]).toEqual([[[1, 2]], []]);
    });

    it('that was there already is not offered back, and neither is what was done before it', async() => {
        const hooks = draw();
        await act(() => hooks.current.relations.write({a: 3, b: 4, on: true}));
        core.others.relate([1, 2]);
        await act(() => hooks.current.relations.write(ASK));
        expect(hooks.current.moves.toast).toMatchObject({text: 'HAD C1+C2', undo: false});
        expect(await undoKey()).toBe(false);
        expect(core.related()).toEqual([[1, 2], [3, 4]]);
    });

    it('pressed again while it is out does nothing, whichever way round, and is marked as out until it is answered', async() => {
        const hooks = draw();
        const letgo = hold();
        act(() => {
            hooks.current.relations.write(ASK);
            hooks.current.relations.write({a: 2, b: 1, on: false});
        });
        await pass();
        expect([...hooks.current.relations.out]).toEqual(['1-2']);
        await letgo();
        expect(core.relations.calls).toEqual(['list 1', 'add 1 2', 'list 1']);
        expect(hooks.current.relations.out.size).toBe(0);
    });

    it('that is long on its way is said to be, by the names of the two and by what is done, and no quick one is', async() => {
        const hooks = draw();
        const said = (): string => hooks.current.relations.slowly;
        const letgo = hold();
        act(() => {
            hooks.current.relations.write(ASK);
        });
        await pass(SLOW - 1);
        expect(said()).toBe('');
        await pass(1);
        expect(said()).toBe('C1~C2');
        // Another asked for meanwhile waits for it in the lane, and its own time.
        act(() => {
            hooks.current.relations.write({a: 3, b: 4, on: false});
        });
        expect(said()).toBe('');
        await pass(SLOW);
        expect(said()).toBe('C3/C4');
        await letgo();
        expect(said()).toBe('');
    });

    it('one of which is gone is said and taken out, and what is not known can be read again', async() => {
        const hooks = draw();
        core.others.remove(2);
        await act(() => hooks.current.relations.write(ASK));
        expect(seen.dropped).toEqual([2]);
        expect(hooks.current.moves.toast).toMatchObject({text: 'GONE C2', failed: true, flight: null});

        Object.assign(core.relations.lost, ['', '', 'after', 'before']);
        await act(() => hooks.current.relations.write({a: 1, b: 3, on: true}));
        const {toast} = hooks.current.moves;
        expect(toast).toMatchObject({text: 'C1?C3', failed: true, undo: false});
        act(() => hooks.current.moves.again(toast?.flight as RelationAsk));
        await pass();
        // What it says takes the place of what was not known; what went wrong with the other stays over it.
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1+C3', undo: false, standing: [{text: 'GONE C2'}]});
        expect(core.relations.calls.slice(-1)).toEqual(['list 1']);
    });

    it('refused leaves the lists as they were', async() => {
        const hooks = draw();
        core.relations.refuses[2] = refusal('nopermissions', 'NO RIGHT');
        await act(() => hooks.current.relations.write(ASK));
        expect([seen.put, seen.dropped, core.related()]).toEqual([[], [], []]);
        expect(hooks.current.moves.toast).toMatchObject({failed: true, undo: false});
    });
});

describe('the last thing done', () => {
    it('is the move that came after a relation, and the relation that came after a move', async() => {
        const hooks = draw();
        const move = () => hooks.current.moves.move(moveAsk(tree, 11, atTheEnd(2)));
        await act(async() => {
            await hooks.current.relations.write(ASK);
            await move();
        });
        expect(await undoKey()).toBe(true);
        expect([core.parentOf(11), core.related()]).toEqual([1, [[1, 2]]]);

        await act(async() => {
            await move();
            await hooks.current.relations.write({a: 3, b: 4, on: true});
        });
        expect(await undoKey()).toBe(true);
        expect([core.parentOf(11), core.related()]).toEqual([2, [[1, 2]]]);
    });

    it('is the one asked for last of two pairs, and of a relation and a move asked for while it was out', async() => {
        const hooks = draw();
        const letgo = hold();
        act(() => {
            hooks.current.relations.write(ASK);
            hooks.current.relations.write({a: 3, b: 4, on: true});
            hooks.current.moves.move(moveAsk(tree, 11, atTheEnd(2)));
        });
        await pass();
        // One after the other: nothing of the second is asked before the first is answered.
        expect(core.relations.requests).toHaveLength(1);
        expect(core.parentOf(11)).toBe(1);
        await letgo();
        expect(core.related()).toEqual([[1, 2], [3, 4]]);
        expect(core.parentOf(11)).toBe(2);
        await undoKey();
        expect([core.parentOf(11), core.related()]).toEqual([1, [[1, 2], [3, 4]]]);
    });

    it('is whatever was written while the relation was out: its answer offers nothing back', async() => {
        const hooks = draw();
        const letgo = hold();
        act(() => {
            hooks.current.relations.write(ASK);
        });
        await pass();
        // A deletion or an appearance, which do not stand in the lane.
        act(() => hooks.current.moves.wrote());
        await letgo();
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1+C2', undo: false});
        expect(await undoKey()).toBe(false);
        expect(core.related()).toEqual([[1, 2]]);
    });

    it('keeps its own button when the relation is answered after it', async() => {
        const hooks = draw();
        const letgo = hold();
        act(() => {
            hooks.current.relations.write(ASK);
        });
        await pass();
        const back = jest.fn();
        act(() => hooks.current.moves.notify({text: 'HIDDEN', said: 'HIDDEN', failed: false}, {undo: back, back: () => undefined}));
        await letgo();
        expect(hooks.current.moves.toast).toMatchObject({text: 'HIDDEN', undo: true});
        expect(seen.said.slice(-1)).toEqual(['C1+C2']);
    });

    it('is no relation once something else was written after it', async() => {
        const hooks = draw();
        await act(() => hooks.current.relations.write(ASK));
        act(() => hooks.current.moves.wrote());
        expect(hooks.current.moves.toast).toBeNull();
        expect(await undoKey()).toBe(false);
    });
});

describe('a page brought back from memory', () => {
    it('reads what became of the relation that was out, and offers nothing back, what was done before it included', async() => {
        const hooks = draw();
        await act(() => hooks.current.relations.write({a: 3, b: 4, on: true}));
        expect(hooks.current.moves.toast).toMatchObject({undo: true});
        core.relations.calls.length = 0;
        hold();
        act(() => {
            hooks.current.relations.write(ASK);
        });
        await pass();
        // The offer ends as the next write goes out, with the message that had it.
        expect(hooks.current.moves.toast).toBeNull();
        // Core had it, and the answer never comes.
        core.others.relate([1, 2]);
        core.relations.gate = null;
        act(() => {
            window.dispatchEvent(Object.assign(new Event('pageshow'), {persisted: true}));
        });
        await pass();
        expect(hooks.current.moves.toast).toMatchObject({text: 'C1+C2', undo: false});
        expect(core.relations.calls).toEqual(['list 1']);
        expect([hooks.current.moves.busy(), hooks.current.relations.out.size]).toEqual([false, 0]);
        expect(await undoKey()).toBe(false);
        expect(core.related()).toEqual([[1, 2], [3, 4]]);
    });
});
