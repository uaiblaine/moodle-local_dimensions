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
 * Tests for the runs of the bulk dock and the appearance of one, over a copy of core: what each lets go of, what is told when one
 * of the set is gone, when the right is, when nobody answers and when the answer comes late, and that there is one run at a time.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef} from 'react';
import {notifyError} from '../../src/hubv2/amd';
import type {FieldEntry} from '../../src/hubv2/bulk';
import {mayPick} from '../../src/hubv2/multiselect';
import {navOrder} from '../../src/hubv2/keynav';
import {SETTLE_READINGS, SETTLE_WAIT} from '../../src/hubv2/moves';
import {moveAsk} from '../../src/hubv2/moves';
import type {ReadAsk} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {MoveCall, Place} from '../../src/hubv2/movesteps';
import {forget} from '../../src/hubv2/pickreturn';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {childrenOf, createTree, followMove, insertChildren, removeNode, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {useBulk} from '../../src/hubv2/usebulk';
import type {BulkHost} from '../../src/hubv2/usebulk';
import {CHECK_BATCH, useBulkRuns} from '../../src/hubv2/usebulkruns';
import type {BulkRuns, RunsHost} from '../../src/hubv2/usebulkruns';
import {useMoves} from '../../src/hubv2/usemoves';
import type {MovesHost} from '../../src/hubv2/usemoves';
import {fakeCore, refusal} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

let core: FakeCore;
// What goes wrong with a write that is no move, by the name it is asked by; and what holds one back.
let fault: Record<string, unknown> = {};
let gate: Promise<void> | null = null;
// What alone is held back, everything when null; and what somebody else does as core is asked to delete one.
let gated: string | null = null;
let meantime: Record<number, () => void> = {};
let asked: string[] = [];
// Which ones core keeps, and whether the parents have a rule.
let [kept, ruled] = [[4], false];

/**
 * Ask core for something about some competencies, all of which it must have.
 *
 * @param {string} what What is asked.
 * @param {Array} ids The competencies.
 * @param {Function} answer Gives the answer.
 * @returns {Promise} Resolves with it, or rejects as core does.
 */
const ask = async<T, >(what: string, ids: number[], answer: () => T): Promise<T> => {
    asked.push(`${what} ${ids.join()}`);
    await (gated === null || gated === what ? gate : null);
    if (fault[what]) {
        throw fault[what];
    }
    if (ids.some((id) => core.parentOf(id) === undefined)) {
        throw refusal('invalidrecord', 'NO RECORD');
    }
    return answer();
};

/**
 * How many competencies core has below one.
 *
 * @param {number} id The competency.
 * @returns {number} How many.
 */
const below = (id: number): number => core.order(id).reduce((sum, child) => sum + 1 + below(child), 0);

jest.mock('../../src/hubv2/repository', () => ({
    readForMove: (frameworkid: number, wanted: ReadAsk) => core.deps.read(wanted),
    sendMoves: (id: number, calls: MoveCall[]) => core.deps.send(id, calls),
    browse: async(frameworkid: number, parent: number, from: number, count: number) => core.browse(parent, from, count),
    getNodes: async(frameworkid: number, ids: number[]) => (await core.deps.read({nodes: ids, pages: []})).nodes,
    deleteChecks: (ids: number[]) => ask('check', ids, () => ids.map((id) => ({
        candelete: !kept.includes(id), descendants: below(id), parenthasrule: ruled, exact: true,
        templates: 0, plans: 0, courses: 1, users: 0, badges: false, blockedcompetencies: 0,
    }))),
    deleteCompetency: (id: number) => ask('delete', [id], () => {
        meantime[id]?.();
        if (fault[`delete ${id}`]) {
            throw fault[`delete ${id}`];
        }
        core.others.remove(id);
        return true;
    }),
    setAppearance: (frameworkid: number, ids: number[], fields: FieldEntry[]) => ask('dress', ids, () => ({
        changed: ids, competencies: ids.map((id) => ({id, fields: fields.map(({name, value}) => ({name, value}))})),
    })),
}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_bulk_gone': '{$a} GONE', 'hubv2_bulk_gone_one': 'ONE GONE', 'hubv2_bulk_gone_retry': 'AGAIN',
    'hubv2_bulk_gone_all': 'ALL GONE', 'hubv2_bulk_appearance_done': 'CHANGED {$a}', 'hubv2_appearance_saved': 'CHANGED "{$a}"',
    'hubv2_bulk_appearance_unknown': 'NOBODY ANSWERED', 'hubv2_bulk_move_done': 'MOVED {$a}',
    'hubv2_bulk_move_done_one': 'MOVED ONE',
    'hubv2_bulk_move_went': 'WITH {$a}', 'hubv2_bulk_move_progress': 'MOVING {$a->position}/{$a->total}',
    'hubv2_bulk_move_left_one': 'ONE LEFT', 'hubv2_bulk_move_refused': '{$a->name} NOT: {$a->reason}',
    'hubv2_move_gone': '{$a} LOST', 'hubv2_bulk_away_one': 'ONE AWAY', 'hubv2_bulk_away': '{$a} AWAY',
    'hubv2_bulk_appearance_done_field': '{$a->field} CHANGED {$a->count}', 'hubv2_bulk_move_why_gone': 'DELETED.',
    'hubv2_bulk_move_why_parent': 'NO PARENT.', 'hubv2_bulk_move_why_lost': 'NOT THERE.',
    'hubv2_bulk_move_why_elsewhere': 'ELSEWHERE.',
    'hubv2_bulk_cleared': 'CLEARED',
    'hubv2_bulk_delete_done': 'DELETED {$a}', 'hubv2_bulk_delete_done_one': 'DELETED ONE', 'hubv2_bulk_delete_kept': 'KEPT {$a}',
    'hubv2_bulk_delete_progress': 'DELETING {$a->position}/{$a->total}', 'hubv2_delete_unknown': '{$a} UNKNOWN',
    'hubv2_move_unknown': '{$a} UNKNOWN',
} as unknown as Labels;

let tree: Tree;
const told = {dropped: [] as number[][], settled: [] as string[], marked: [] as number[][], aside: [] as unknown[],
    reread: [] as number[][]};

/**
 * Mount the picks, the moves and the runs over a framework: 1 with 11 and 12, open; 2, 3, 4 and 5; and as many more as asked.
 *
 * @param {object} options How many more first-level ones there are.
 * @returns {object} The three, as drawn last.
 */
const draw = ({more = 0}: {more?: number} = {}) => {
    core = fakeCore([
        {id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 5}, {id: 11, parent: 1}, {id: 12, parent: 1},
        ...Array.from({length: more}, (none, index) => ({id: 100 + index})),
    ]);
    tree = setExpanded(insertChildren(createTree(core.browse(0, 0, 100)), 1, core.browse(1, 0, 25)), 1, true);
    let tell: (undo: () => void) => void = () => undefined;
    const picks: BulkHost = {
        may: () => mayPick(true, false), tree: () => tree, order: () => navOrder(tree), changed: () => undefined,
        cleared: (undo) => tell(undo), focusPlace: () => 'elsewhere', focusStop: () => undefined,
        returning: {has: () => true, loaded: () => 0, read: async() => undefined, reach: async() => undefined, find: async() => []},
    };
    const lent: RunsHost = {
        tree: () => tree,
        commit: (update) => {
            tree = update(tree);
        },
        nameOf: (id) => (tree.nodes[id] ? `C${id}` : ''),
        announce: () => undefined,
        deselect: () => undefined,
        // As the workspace does it: out of the tree, or where they are now, and then the branches read again.
        drop: async(ids, moved = []) => {
            told.dropped.push(ids);
            const parents = [...ids.map((id) => tree.nodes[id]?.parentid ?? 0), ...moved.map((node) => node.parentid)];
            tree = moved.reduce(followMove, ids.reduce(removeNode, tree));
            await Promise.resolve();
            tree = parents.filter((parent) => tree.branches[parent])
                .reduce((next, parent) => insertChildren(next, parent, core.browse(parent, 0, 100)), tree);
        },
        reread: async(parents) => {
            told.reread.push(parents);
        },
        afterSilence: (words, read) => read().then(() => words, () => `${words} UNREAD`),
        settled: (id) => told.settled.push(id),
        mark: (ids) => told.marked.push(ids),
        stepAside: (ids) => told.aside.push([ids, core.order(0)]),
        back: () => undefined,
    };
    const around: MovesHost = {
        tree: () => tree, nameOf: (id) => `C${id}`, land: async() => undefined, drop: () => undefined, say: () => undefined,
        focus: () => undefined, focusPlace: () => 'elsewhere', layerOpen: () => false, taken: () => false, clear: () => undefined,
        changed: () => undefined, names: () => false,
    };
    return renderHook(() => {
        const several = useBulk(9, tree, useRef<BulkHost | null>(picks));
        const moves = useMoves(labels, 9, false, useRef<MovesHost | null>(around));
        tell = (undo) => moves.notify({text: 'CLEARED', said: 'CLEARED', failed: false}, {undo, back: () => undefined});
        return {several, moves, runs: useBulkRuns(labels, 9, several, moves, useRef<RunsHost | null>(lent))};
    }).result;
};

/**
 * Let the answers come.
 *
 * @returns {Promise} Resolves after them.
 */
const pass = (): Promise<void> => act(async() => {
    await jest.advanceTimersByTimeAsync(0);
});

/**
 * Hold back what is no move.
 *
 * @param {string|null} what What alone is, null for everything.
 * @returns {Function} Lets it go.
 */
const hold = (what: string | null = null): (() => Promise<void>) => {
    gated = what;
    let open: () => void = () => undefined;
    gate = new Promise((resolve) => {
        open = resolve;
    });
    return () => act(async() => {
        gate = null;
        open();
        await jest.advanceTimersByTimeAsync(0);
    });
};

const FIELDS: FieldEntry[] = [{name: 'tag1', action: 'set', value: 'X'}];

beforeEach(() => {
    jest.useFakeTimers();
    forget(9);
    [fault, gate, asked, meantime] = [{}, null, [], {}];
    [kept, ruled] = [[4], false];
    Object.assign(told, {dropped: [], settled: [], marked: [], aside: []});
    (notifyError as unknown as jest.Mock).mockReset();
});
afterEach(() => jest.useRealTimers());

describe('the appearance of several', () => {
    /**
     * Pick some, open the window and apply.
     *
     * @param {Array} ids The competencies.
     * @param {Function} meanwhile What somebody else does once the window is open.
     * @returns {Promise} Resolves with the hook and what the window is told.
     */
    const dress = async(ids: number[], meanwhile: () => void = () => undefined) => {
        const result = draw();
        act(() => result.current.several.area(ids));
        act(() => result.current.runs.openAppearance(ids, false));
        meanwhile();
        let words: string | null = '';
        await act(async() => {
            words = await result.current.runs.dress(FIELDS);
        });
        return {result, words};
    };

    it('keeps the picks for the next field, closes the window and says so in the message', async() => {
        const {result, words} = await dress([2, 3]);
        expect(words).toBeNull();
        expect(result.current.runs.layer).toBeNull();
        expect(result.current.several.picked.ids).toEqual([2, 3]);
        expect([tree.nodes[2].tag1, tree.nodes[4].tag1]).toEqual(['X', '']);
        expect(result.current.moves.toast).toMatchObject({text: 'tag1 CHANGED 2', failed: false, undo: false});
    });

    it('that core refuses over one that is gone lets go of that one, and the window stays for the others', async() => {
        const {result, words} = await dress([2, 3, 5], () => core.others.remove(3));
        expect(words).toBe('ONE GONE AGAIN');
        expect(result.current.runs.layer).toMatchObject({kind: 'appearance', ids: [2, 5], one: false});
        expect(result.current.several.picked.ids).toEqual([2, 5]);
        expect(told.dropped).toEqual([[3]]);
        await act(async() => {
            await result.current.runs.dress(FIELDS);
        });
        expect(result.current.moves.toast?.text).toBe('tag1 CHANGED 2');
        expect(asked).toEqual(['dress 2,3,5', 'dress 2,5']);
    });

    it('writes nothing on one that left the tree with it, which is told and no longer picked', async() => {
        // Under 2, whose branch was never read: no pane would draw it.
        const {result, words} = await dress([2, 3, 5], () => {
            core.others.setParent(3, 2);
            core.others.remove(5);
        });
        expect(words).toBe('ONE GONE ONE AWAY AGAIN');
        expect([tree.nodes[3], result.current.runs.layer]).toMatchObject([undefined, {ids: [2]}]);
        expect(result.current.several.picked.ids).toEqual([2]);
        await act(async() => {
            await result.current.runs.dress(FIELDS);
        });
        expect(asked).toEqual(['dress 2,3,5', 'dress 2']);
    });

    it('has the branch read again of one that has more children than it, whether core refused or nobody answered', async() => {
        told.reread = [];
        const {result} = await dress([1, 3, 5], () => {
            core.others.setParent(4, 1);
            core.others.remove(5);
        });
        expect(told.reread).toEqual([[1]]);
        expect(childrenOf(tree, 1)).toBe(3);
        expect(result.current.runs.layer).toMatchObject({ids: [1, 3]});
        // The control: one that has as many as before.
        told.reread = [];
        await dress([1, 3, 5], () => core.others.remove(5));
        expect(told.reread).toEqual([]);
    });

    it('goes on with one that somebody moved where the tree has it, which stays picked', async() => {
        const {result, words} = await dress([2, 3, 5], () => {
            core.others.setParent(3, 1);
            core.others.remove(5);
        });
        expect(words).toBe('ONE GONE AGAIN');
        expect([tree.nodes[3].parentid, tree.branches[1].ids]).toEqual([1, [11, 12, 3]]);
        expect(result.current.runs.layer).toMatchObject({ids: [2, 3]});
        expect(result.current.several.picked.ids).toEqual([2, 3]);
    });

    it('writes only on what the tree has as it is pressed', async() => {
        const {result} = await dress([2, 3], () => {
            tree = removeNode(tree, 3);
        });
        expect(asked).toEqual(['dress 2']);
        expect(result.current.moves.toast?.failed).toBe(false);
    });

    it('is told with its field when that was one alone', async() => {
        const {result} = await dress([2, 3]);
        act(() => result.current.runs.openAppearance([2, 3], false));
        await act(async() => {
            await result.current.runs.dress([{name: 'tag2', action: 'clear', value: ''}, ...FIELDS]);
        });
        expect(result.current.moves.toast?.text).toBe('CHANGED 2');
    });

    it('none of which is left closes the window, and is told in the message', async() => {
        const {result, words} = await dress([3, 5], () => [3, 5].forEach(core.others.remove));
        expect(words).toBeNull();
        expect([result.current.runs.layer, result.current.several.picked.ids]).toEqual([null, []]);
        expect(result.current.moves.toast).toMatchObject({text: 'ALL GONE', failed: true});
    });

    it('that is refused with the right lost leaves the tree and the picks, and is told in core\'s words', async() => {
        const {result, words} = await dress([2, 3], () => {
            fault.dress = refusal('nopermissions', 'NO RIGHT');
            core.plan.readable = false;
        });
        expect(words).toBe('NO RIGHT');
        expect(result.current.several.picked.ids).toEqual([2, 3]);
        expect([told.dropped, result.current.runs.layer?.kind]).toEqual([[], 'appearance']);
    });

    it('that nobody answered is told to be so, and the values are read again', async() => {
        const {result, words} = await dress([2, 3], () => {
            fault.dress = new Error('HTTP 504: Gateway Timeout');
        });
        expect(words).toBe('NOBODY ANSWERED');
        expect(result.current.several.picked.ids).toEqual([2, 3]);
        expect(core.log.reads).toEqual([2]);
    });

    it('that is answered after its window was left closes no other, and is told in the message', async() => {
        const result = draw();
        act(() => result.current.runs.openAppearance([2], false));
        const letgo = hold();
        let words: string | null = '';
        act(() => {
            result.current.runs.dress(FIELDS).then((said) => {
                words = said;
                return null;
            }).catch(notifyError);
        });
        act(() => result.current.runs.close());
        act(() => result.current.runs.openAppearance([3], false));
        fault.dress = refusal('nopermissions', 'NO RIGHT');
        await letgo();
        expect(words).toBeNull();
        expect(result.current.runs.layer).toMatchObject({kind: 'appearance', ids: [3]});
        expect(result.current.moves.toast).toMatchObject({text: 'NO RIGHT', failed: true});
    });
});

describe('the appearance of one', () => {
    it('leaves the picks alone and names the competency', async() => {
        const result = draw();
        act(() => result.current.several.area([3, 5]));
        act(() => result.current.runs.openAppearance([2], true));
        await act(async() => {
            await result.current.runs.dress(FIELDS);
        });
        expect([tree.nodes[2].tag1, tree.nodes[3].tag1]).toEqual(['X', '']);
        expect(result.current.several.picked.ids).toEqual([3, 5]);
        expect(result.current.moves.toast?.text).toBe('CHANGED "C2"');
        expect(told.settled).toEqual(['appearance']);
    });

    it('that is gone closes the window and says which', async() => {
        const result = draw();
        act(() => result.current.runs.openAppearance([2], true));
        core.others.remove(2);
        await act(async() => {
            await result.current.runs.dress(FIELDS);
        });
        expect([result.current.runs.layer, result.current.moves.toast?.text, told.dropped]).toEqual([null, 'C2 LOST', [[2]]]);
    });
});

describe('the reasons asked before a deletion', () => {
    it('do not stop at one that is gone: it is let go of, and the question opens for the others', async() => {
        const result = draw();
        act(() => result.current.several.area([2, 3, 5]));
        core.others.remove(3);
        act(() => result.current.runs.openDeletion());
        await pass();
        expect(result.current.runs.layer).toMatchObject({kind: 'delete', ids: [2, 5], gone: 1});
        expect((result.current.runs.layer as {summary: {allowed: number[]}}).summary.allowed).toEqual([2, 5]);
        expect(result.current.several.picked.ids).toEqual([2, 5]);
        expect(asked).toEqual(['check 2,3,5', 'check 2,5']);
        expect(notifyError).not.toHaveBeenCalled();
    });

    it('ask nothing more of one that left the tree with it, and the question counts it out', async() => {
        const result = draw();
        act(() => result.current.several.area([2, 3, 5]));
        core.others.remove(5);
        core.others.setParent(3, 2);
        act(() => result.current.runs.openDeletion());
        await pass();
        expect(result.current.runs.layer).toMatchObject({kind: 'delete', ids: [2], gone: 1, away: 1, summary: {allowed: [2]}});
        expect(result.current.several.picked.ids).toEqual([2]);
        expect(asked).toEqual(['check 2,3,5', 'check 2']);
    });

    it('count out one that was checked before another of the next request was found to be gone', async() => {
        const result = draw({more: CHECK_BATCH});
        const all = [2, ...Array.from({length: CHECK_BATCH}, (none, index) => 100 + index)];
        act(() => result.current.several.area(all));
        const letgo = hold();
        act(() => result.current.runs.openDeletion());
        await letgo();
        act(() => result.current.runs.close());
        // The first of them is elsewhere by the time the last is found to be gone.
        asked = [];
        const last = 100 + CHECK_BATCH - 1;
        core.others.remove(last);
        core.others.setParent(2, 3);
        act(() => result.current.runs.openDeletion());
        await pass();
        expect(asked).toHaveLength(2);
        const {layer} = result.current.runs;
        expect(layer).toMatchObject({kind: 'delete', gone: 1, away: 1});
        expect(layer?.kind === 'delete' && layer.ids).toEqual(result.current.several.picked.ids);
        expect(layer?.kind === 'delete' && layer.ids.every((id) => tree.nodes[id])).toBe(true);
    });

    it('are asked of a few at a time, one request after another, for as long as the dialogue is open', async() => {
        const result = draw({more: 50});
        act(() => result.current.several.area(Array.from({length: 50}, (none, index) => 100 + index)));
        act(() => result.current.runs.openDeletion());
        await pass();
        expect(asked.map((line) => line.split(',').length)).toEqual([CHECK_BATCH, CHECK_BATCH, 10]);
        asked = [];
        const letgo = hold();
        act(() => result.current.runs.openDeletion());
        await pass();
        act(() => result.current.runs.close());
        await letgo();
        expect([asked.length, result.current.runs.layer]).toEqual([1, null]);
    });

    it('close the dialogue when they are lost, or refused for another reason, and nothing is let go of', async() => {
        const result = draw();
        act(() => result.current.several.area([2, 3]));
        for (const error of [new Error('HTTP 504: Gateway Timeout'), refusal('nopermissions')]) {
            fault.check = error;
            act(() => result.current.runs.openDeletion());
            await pass();
            expect(result.current.runs.layer).toBeNull();
            expect(notifyError).toHaveBeenLastCalledWith(error);
        }
        expect([result.current.several.picked.ids, told.dropped]).toEqual([[2, 3], []]);
    });
});

/** What somebody does while the question is open, and what it says then. */
type Meanwhile = [string, () => void, {allowed: number[], descendants?: number, parentrule?: boolean}];

describe('a deletion', () => {
    /**
     * Pick some, ask for the reasons and agree.
     *
     * @param {Array} ids The competencies.
     * @param {Function} meanwhile What happens once the dialogue is open.
     * @returns {Promise} Resolves with the hook.
     */
    const remove = async(ids: number[], meanwhile: () => void = () => undefined) => {
        const result = draw();
        act(() => result.current.several.area(ids));
        act(() => result.current.runs.openDeletion());
        await pass();
        meanwhile();
        asked = [];
        act(() => result.current.runs.remove());
        return result;
    };

    it('lets go of each as it leaves the tree, with those inside it, and says how far it is', async() => {
        const letgo = hold('delete');
        const result = await remove([1, 11, 2, 3]);
        await pass();
        expect(result.current.runs.layer).toBeNull();
        expect(result.current.moves.toast).toMatchObject({text: 'DELETING 1/3', going: true});
        await letgo();
        expect([core.order(0), result.current.several.picked.ids]).toEqual([[4, 5], []]);
        expect(result.current.moves.toast).toMatchObject({text: 'DELETED 3', failed: false});
        expect(result.current.moves.toast?.going).toBeUndefined();
    });

    it('keeps one core refuses, and not one that turns out to be gone', async() => {
        const result = await remove([2, 3, 4, 5], () => {
            meantime[2] = () => core.others.remove(3);
            fault['delete 5'] = refusal('inuse');
        });
        await pass();
        // 4 was refused by the check.
        expect(result.current.several.picked.ids).toEqual([4, 5]);
        expect(result.current.moves.toast).toMatchObject({text: 'DELETED ONE KEPT C4, C5 ONE GONE', failed: true});
        expect(told.dropped).toEqual([[3]]);
    });

    it.each<Meanwhile>([
        ['one was added below one of them', () => core.others.add(90, 2), {allowed: [2, 3], descendants: 1}],
        ['core keeps one of them by now', () => {
            kept = [3];
        }, {allowed: [2]}],
        ['a parent has a rule by now', () => {
            ruled = true;
        }, {allowed: [2, 3], parentrule: true}],
    ])('deletes nothing that the question did not name, and asks again: %s', async(name, meanwhile, summary) => {
        const result = await remove([2, 3], meanwhile);
        await pass();
        expect([asked, core.order(0)]).toEqual([['check 2,3'], [1, 2, 3, 4, 5]]);
        expect(result.current.runs.layer).toMatchObject({kind: 'delete', summary, busy: false, changed: true});
        expect([told.settled, result.current.several.picked.ids]).toEqual([[], [2, 3]]);
        // What the question says now is what the next press agrees to.
        act(() => result.current.runs.remove());
        await pass();
        expect(asked.slice(2)).toEqual(summary.allowed.map((id) => `delete ${id}`));
        expect(result.current.runs.layer).toBeNull();
    });

    it('goes on when only what core keeps is another by then, which the button does not count', async() => {
        const result = await remove([2, 4], () => core.others.add(90, 4));
        await pass();
        expect(asked).toEqual(['check 2,4', 'delete 2']);
        expect(result.current.moves.toast?.text).toBe('DELETED ONE KEPT C4');
    });

    it.each([3, 4])('asks again when somebody deleted one of them meanwhile, and says so: %i', async(id) => {
        const left = [2, 3, 4].filter((other) => other !== id);
        const result = await remove([2, 3, 4], () => core.others.remove(id));
        await pass();
        expect(asked).toEqual(['check 2,3,4', `check ${left.join()}`]);
        expect(result.current.runs.layer).toMatchObject({ids: left, gone: 1, busy: false, changed: true,
            summary: {allowed: left.filter((other) => other !== 4)}});
        expect(told.dropped).toEqual([[id]]);
    });

    it('is given up with the question while what it involves is read again, and agreed to once', async() => {
        const result = await remove([2, 3]);
        await pass();
        expect(asked).toEqual(['check 2,3', 'delete 2', 'delete 3']);
        act(() => result.current.several.area([1, 5]));
        act(() => result.current.runs.openDeletion());
        await pass();
        asked = [];
        const letgo = hold();
        act(() => result.current.runs.remove());
        act(() => result.current.runs.remove());
        expect(result.current.runs.layer).toMatchObject({busy: true, changed: false, summary: {allowed: [1, 5]}});
        act(() => result.current.runs.close());
        await letgo();
        expect([asked, result.current.runs.layer, core.order(0)]).toEqual([['check 1,5'], null, [1, 4, 5]]);
        expect(told.marked.at(-1)).toEqual([]);
    });

    it('is not made when what it involves cannot be read again', async() => {
        const lost = new Error('HTTP 504: Gateway Timeout');
        const result = await remove([2, 3], () => {
            fault.check = lost;
        });
        await pass();
        expect([asked, result.current.runs.layer, result.current.several.picked.ids]).toEqual([['check 2,3'], null, [2, 3]]);
        expect(notifyError).toHaveBeenLastCalledWith(lost);
    });

    it('has the tree entered beside what goes before the first of them does, and only when one does', async() => {
        await remove([2, 3]);
        await pass();
        expect(told.aside).toEqual([[[2, 3], [1, 3, 4, 5]]]);
        told.aside = [];
        await remove([2, 3], () => {
            fault['delete 2'] = fault['delete 3'] = refusal('inuse');
        });
        await pass();
        expect(told.aside).toEqual([]);
    });

    it('asks again without one that left the tree after the question, and names every one that it kept', async() => {
        const result = await remove([2, 3, 5], () => {
            tree = removeNode(tree, 3);
            fault['delete 5'] = refusal('inuse');
        });
        await pass();
        expect(result.current.runs.layer).toMatchObject({ids: [2, 5], summary: {allowed: [2, 5]}, changed: true});
        act(() => result.current.runs.remove());
        await pass();
        expect(asked.filter((line) => line.startsWith('delete'))).toEqual(['delete 2', 'delete 5']);
        expect(result.current.moves.toast?.text).toBe('DELETED ONE KEPT C5');
    });

    it('ends at one nobody answered for, which stays picked while it is in the tree', async() => {
        const result = await remove([2, 3, 5], () => {
            fault['delete 3'] = new Error('HTTP 504: Gateway Timeout');
        });
        await pass();
        expect(result.current.several.picked.ids).toEqual([3, 5]);
        expect(asked.filter((line) => line.startsWith('delete'))).toEqual(['delete 2', 'delete 3']);
        expect(result.current.moves.toast?.text).toContain('C3 UNKNOWN');
        expect(result.current.moves.toast?.failed).toBe(true);
    });
});

/** Starts a run. */
type Start = (runs: BulkRuns) => unknown;

describe('one run at a time', () => {
    it.each<[string, Start, Start]>([
        ['an appearance', (runs) => runs.openAppearance([2], false), (runs) => runs.dress(FIELDS)],
        ['a deletion', (runs) => runs.openDeletion(), (runs) => runs.remove()],
    ])('is told of while %s is being written, and no longer once it is over', async(name, open, start) => {
        const result = draw();
        act(() => result.current.several.area([2]));
        act(() => {
            open(result.current.runs);
        });
        await pass();
        expect([result.current.runs.busy(), result.current.runs.working]).toEqual([false, false]);
        const letgo = hold(name === 'a deletion' ? 'delete' : 'dress');
        act(() => {
            start(result.current.runs);
        });
        await pass();
        expect([result.current.runs.busy(), result.current.runs.working]).toEqual([true, true]);
        await letgo();
        expect([result.current.runs.busy(), result.current.runs.working]).toEqual([false, false]);
    });
});

describe('a move of several', () => {
    /**
     * Pick some and move them.
     *
     * @param {Array} ids The competencies.
     * @param {object} place The place.
     * @param {Function} before What happens before it starts; given what picks one more.
     * @returns {Promise} Resolves with the hook.
     */
    const move = async(ids: number[], place: Place = atTheEnd(1),
        before: (pick: (id: number) => void) => void = () => undefined) => {
        const result = draw();
        act(() => result.current.several.area(ids));
        before((id) => result.current.several.pick(id));
        act(() => result.current.runs.move(place, []));
        await pass();
        return result;
    };

    it('lands as a block at the place asked for, in the tree\'s order whatever they were picked in', async() => {
        const result = await move([5, 2, 3], {parent: 1, position: 1, after: 11, before: 12});
        expect(core.order(1)).toEqual([11, 2, 3, 5, 12]);
        expect(result.current.several.picked.ids).toEqual([]);
        expect(result.current.moves.toast).toMatchObject({text: 'MOVED 3', failed: false, undo: false});
    });

    it('skips at the end what is there already, and at a place nothing', async() => {
        expect((await move([11, 2])).current.moves.toast?.text).toContain('MOVED ONE');
        expect([core.order(1), core.log.calls]).toEqual([[11, 12, 2], ['parent 2 to 1']]);
        await move([11, 2], {parent: 1, position: 1, after: 12, before: null});
        expect(core.order(1)).toEqual([12, 11, 2]);
    });

    it('lets go of those that moved with every pick inside them, and counts those in the message', async() => {
        const result = await move([1, 11, 12, 3], atTheEnd(2));
        expect(core.order(2)).toEqual([1, 3]);
        expect(result.current.several.picked.ids).toEqual([]);
        expect(result.current.moves.toast?.text).toBe('MOVED 2 WITH 2');
    });

    it('that core stops keeps the rest picked, and what was picked while it ran', async() => {
        const result = await move([2, 3, 5], atTheEnd(1), (picks) => {
            core.plan.faults[2] = 'refuse';
            core.plan.beforeCall[2] = () => picks(4);
        });
        expect(result.current.several.picked.ids).toEqual([3, 5, 4]);
        expect(result.current.moves.toast).toMatchObject({text: 'MOVED ONE C3 NOT: core says refused ONE LEFT', failed: true});
    });

    it('nobody knows the end of is told to be so, never as refused, with the way to read it again', async() => {
        const result = await move([2, 3], atTheEnd(1), () => {
            core.plan.faults[1] = 'lose';
            core.plan.lostReads = Array.from({length: 20}, (none, index) => index + 2);
        });
        await act(async() => {
            await jest.advanceTimersByTimeAsync(SETTLE_WAIT * SETTLE_READINGS);
        });
        expect(result.current.moves.toast).toMatchObject({text: 'MOVED 0 C2 UNKNOWN ONE LEFT', failed: true});
        expect(result.current.moves.toast?.flight?.ask.id).toBe(2);
        expect(result.current.several.picked.ids).toEqual([2, 3]);
    });

    it('names one that is found to be gone, though the reading before took it out of the tree', async() => {
        const result = await move([2, 3], atTheEnd(1), () => core.others.remove(3));
        expect(result.current.moves.toast?.text).toBe('MOVED ONE C3 NOT: DELETED.');
    });

    it('says why in words that follow the name, and never that nothing was changed', async() => {
        const parent = await move([2, 3], atTheEnd(5), () => core.others.remove(5));
        expect(parent.current.moves.toast?.text).toBe('MOVED 0 C2 NOT: NO PARENT. ONE LEFT');
        const elsewhere = await move([2, 3], atTheEnd(1), () => core.others.setParent(3, 4));
        expect(elsewhere.current.moves.toast?.text).toBe('MOVED ONE C3 NOT: ELSEWHERE.');
    });
});

describe('what went wrong with another move', () => {
    /**
     * Pick three and delete them, with the first deletion held back, and move a fourth meanwhile.
     *
     * @param {Function} plan What goes wrong with the move.
     * @returns {Promise} Resolves with the hook, everything over.
     */
    const during = async(plan: () => void) => {
        const result = draw();
        act(() => result.current.several.area([2, 3, 5]));
        act(() => result.current.runs.openDeletion());
        await pass();
        const letgo = hold('delete');
        act(() => result.current.runs.remove());
        await pass();
        plan();
        await act(async() => {
            result.current.moves.move(moveAsk(tree, 11, atTheEnd(4))).catch(notifyError);
            await jest.advanceTimersByTimeAsync(SETTLE_WAIT * SETTLE_READINGS);
        });
        const at = result.current.moves.toast?.said;
        await letgo();
        return {result, at};
    };

    it('that core refused stays over how a deletion goes on and ends', async() => {
        const {result, at} = await during(() => {
            core.plan.faults[1] = 'refuse';
        });
        expect(at).toContain('NOT: core says refused');
        expect(result.current.moves.toast).toMatchObject({text: 'DELETED 3', failed: false, standing: [{said: at}]});
        expect(result.current.moves.failure()).toBe(at);
    });

    it('that nobody knows the end of can still be read again', async() => {
        const {result, at} = await during(() => {
            core.plan.faults[1] = 'lose';
            core.plan.lostReads = Array.from({length: 40}, (none, index) => index + 2);
        });
        expect(at).toBe('C11 UNKNOWN');
        expect(result.current.moves.toast?.text).toBe('DELETED 3');
        expect(result.current.moves.toast?.standing[0].flight?.ask.id).toBe(11);
        // Nor does a clearing take it away, whose Undo is beside it.
        act(() => result.current.several.area([4]));
        act(() => result.current.several.clear());
        expect(result.current.moves.toast).toMatchObject({text: 'CLEARED', undo: true, standing: [{flight: {ask: {id: 11}}}]});
    });
});
