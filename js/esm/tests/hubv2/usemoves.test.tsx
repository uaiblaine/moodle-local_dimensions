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
 * Tests for what binds a move to the workspace, over the copy of core: one thing at a time, the question, the offer to undo and
 * its key, what is said of a long move, leaving the page and coming back to it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef} from 'react';
import {notifyError} from '../../src/hubv2/amd';
import {askFrom, moveAsk, SETTLE_WAIT} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {MoveCall, Place} from '../../src/hubv2/movesteps';
import type {Flight, ReadAsk} from '../../src/hubv2/moves';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {createTree, insertChildren, settleMove} from '../../src/hubv2/tree';
import type {Placed, Tree} from '../../src/hubv2/tree';
import type {FocusPlace} from '../../src/hubv2/undo';
import {SILENCE, offersUndo, useMoves} from '../../src/hubv2/usemoves';
import type {Moves, MovesHost, Notice, Toast} from '../../src/hubv2/usemoves';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));
let core: FakeCore;
// Holds a request of core's calls until it is let go; null lets it through.
let gate: Promise<void> | null = null;
// How long each request of core's calls takes, in milliseconds.
let slow = 0;
jest.mock('../../src/hubv2/repository', () => ({
    readForMove: (frameworkid: number, ask: ReadAsk) => core.deps.read(ask),
    sendMoves: async(id: number, calls: MoveCall[]) => {
        await gate;
        if (slow > 0) {
            await new Promise((resolve) => {
                window.setTimeout(resolve, slow);
            });
        }
        return core.deps.send(id, calls);
    },
}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_moved_to': '{$a->name} TO {$a->parent} {$a->position}/{$a->total}',
    'hubv2_moved_within': '{$a->name} NOW {$a->position}',
    'hubv2_moved_back': '{$a->name} BACK IN {$a->parent} {$a->position}', 'hubv2_undo_key': 'PRESS {$a}', 'hubv2_moving': 'MOVING',
    'hubv2_bulk_move_progress': 'MOVING {$a->position} OF {$a->total}', 'hubv2_move_unknown': '{$a} UNKNOWN',
    'hubv2_move_elsewhere': '{$a} ELSEWHERE', 'hubv2_bulk_move_refused': '{$a->name} NOT MOVED: {$a->reason}',
    'hubv2_move_held': 'HELD', 'hubv2_move_noanswer': 'NO ANSWER', 'hubv2_editor_created': '{$a} ADDED',
    'hubv2_move_partly': '{$a->name} STOPPED IN {$a->parent} {$a->position}',
} as unknown as Labels;

let tree: Tree;
let focus: FocusPlace;
let layer: boolean;
let taken: boolean;
/** Whether a rule is being simulated, when the key that undoes means the last mark. */
let marking: boolean;
/** Whether what is told of a move names it, as the workspace asks for. */
let named: boolean;
const host = {
    cleared: 0, said: [] as string[], landed: [] as [number, boolean][], dropped: [] as number[], focused: [] as number[],
    changed: 0,
};

/**
 * Draw the hook over a framework: 1 with 11, 12 and 13, 2 with 21, and 3 with as many as asked.
 *
 * @param {object} options Whether 2 has a rule, and how many children 3 has.
 * @returns {object} The hook's result.
 */
const draw = (options: {rule?: boolean, many?: number} = {}) => {
    const {rule = false, many = 0} = options;
    core = fakeCore([
        {id: 1}, {id: 2, rule}, {id: 3}, {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 13, parent: 1}, {id: 21, parent: 2},
        ...Array.from({length: many}, (unused, index) => ({id: 1000 + index, parent: 3})),
    ]);
    tree = createTree(core.browse(0, 0, 25));
    [1, 2, 3].forEach((parent) => {
        tree = insertChildren(tree, parent, core.browse(parent, 0, 25));
    });
    const lent: MovesHost = {
        tree: () => tree,
        nameOf: (id) => `C${id}`,
        land: async(placed: Placed, joined: boolean) => {
            tree = settleMove(tree, placed);
            host.landed.push([placed.node.id, joined]);
        },
        names: () => named,
        drop: (ids) => host.dropped.push(...ids),
        say: (message) => host.said.push(message),
        focus: (id) => host.focused.push(id),
        focusPlace: () => focus,
        layerOpen: () => layer,
        undoHeld: () => marking,
        taken: () => taken,
        clear: () => {
            host.cleared++;
        },
        changed: () => {
            host.changed++;
        },
    };
    return renderHook(() => useMoves(labels, 9, false, useRef<MovesHost | null>(lent))).result;
};

/**
 * The first place under a parent.
 *
 * @param {number} parent The parent.
 * @param {number|null} before The competency that is first now.
 * @returns {object} The place.
 */
const start = (parent: number, before: number | null): Place => ({parent, position: 0, after: null, before});

/**
 * Hold core's calls back.
 *
 * @returns {Function} Lets them go.
 */
const hold = (): (() => Promise<void>) => {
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
 * Press Ctrl+Z on the page.
 *
 * @param {object} keys Other keys of the press.
 * @returns {boolean} Whether the browser keeps it.
 */
const undoKey = (keys: Partial<KeyboardEventInit> = {}): boolean => {
    let kept = true;
    act(() => {
        const press = {key: 'z', ctrlKey: true, cancelable: true, bubbles: true, ...keys};
        kept = document.dispatchEvent(new KeyboardEvent('keydown', press));
    });
    return kept;
};

/**
 * Whether the browser would ask before the page is left.
 *
 * @returns {boolean} Whether it would.
 */
const asksToStay = (): boolean => !window.dispatchEvent(new Event('beforeunload', {cancelable: true}));

/**
 * Bring the page back from the browser's memory, or show it anew.
 *
 * @param {boolean} persisted Whether it comes from memory.
 * @returns {void}
 */
const comeBack = (persisted: boolean): void => {
    window.dispatchEvent(Object.assign(new Event('pageshow'), {persisted}));
};

beforeEach(() => {
    jest.useFakeTimers();
    gate = null;
    slow = 0;
    focus = 'tree';
    layer = false;
    taken = false;
    marking = false;
    named = false;
    Object.assign(host, {cleared: 0, said: [], landed: [], dropped: [], focused: [], changed: 0});
    (notifyError as unknown as jest.Mock).mockClear();
});
afterEach(() => jest.useRealTimers());

describe('a move', () => {
    it('is drawn once, told once with the key that undoes it, and what its parent changes is read again', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, start(2, 21))));
        expect(core.order(2)).toEqual([12, 21]);
        expect(host.landed).toEqual([[12, true]]);
        expect(host.changed).toBe(1);
        // Emptied first, or the same words twice would not be a change.
        expect(host.said).toEqual(['', 'C12 TO C2 1/2 PRESS Ctrl+Z']);
        expect(moves.current.toast).toMatchObject({said: 'C12 TO C2 1/2', undo: true, failed: false});
        expect(moves.current.out).toBeNull();
        expect(moves.current.working).toBe(false);
    });

    it('inside one parent reads nothing of the rules again', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 13, start(1, 11))));
        expect(core.order(1)).toEqual([13, 11, 12]);
        expect(host.landed).toEqual([[13, false]]);
        expect(host.changed).toBe(0);
    });

    it('marks its competency while it is out, and says so only after a second', async() => {
        const moves = draw();
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, start(2, 21)));
        });
        await pass(SILENCE - 1);
        expect(moves.current.out).toEqual({id: 12, place: start(2, 21), words: ''});
        expect([moves.current.busy(), moves.current.holds(12), moves.current.holds(11)]).toEqual([true, true, false]);
        expect(host.said).toEqual(['']);
        await pass(1);
        expect(moves.current.out?.words).toBe('MOVING');
        expect(host.said).toEqual(['', 'MOVING']);
        await letgo();
        expect([moves.current.busy(), moves.current.holds(12)]).toEqual([false, false]);
        expect(host.said).toHaveLength(3);
    });

    it('counts when it takes more than one request', async() => {
        const moves = draw({many: 120});
        slow = 600;
        act(() => {
            moves.current.move(moveAsk(tree, 12, start(3, 1000)));
        });
        await pass(SILENCE);
        expect(moves.current.out?.words).toBe('MOVING 51 OF 121');
        await pass(250);
        expect(moves.current.out?.words).toBe('MOVING 101 OF 121');
        // Said once: the row goes on counting for the eye.
        expect(host.said).toEqual(['', 'MOVING 51 OF 121']);
        await pass(600);
        expect(core.order(3)[0]).toBe(12);
        expect(core.log.requests).toEqual([50, 50, 21]);
    });

    it('that core refuses is told with core\'s words, one nobody answered with ours', async() => {
        const moves = draw();
        core.plan.faults[1] = 'refuse';
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        expect(moves.current.toast).toMatchObject({text: '"C12" NOT MOVED: core says refused', failed: true, undo: false});
        core.plan.faults[2] = 'lose';
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass(SETTLE_WAIT);
        expect(moves.current.toast?.text).toBe('"C12" NOT MOVED: NO ANSWER');
        expect(core.order(1)).toEqual([11, 12, 13]);
    });
});

describe('the key that undoes, while a rule is simulated', () => {
    it('takes no move back, and does once that is over', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        marking = true;
        expect(undoKey()).toBe(true);
        await pass();
        expect([core.order(2), moves.current.toast?.undo]).toEqual([[21, 12], true]);
        // Nor by the message or the commands, which ask the same.
        act(() => moves.current.undo());
        await pass();
        expect([core.order(2), moves.current.undoable()]).toEqual([[21, 12], false]);
        expect([true, false].map((held) => offersUndo(moves.current.toast as Toast, held))).toEqual([false, true]);
        marking = false;
        expect(moves.current.undoable()).toBe(true);
        expect(undoKey()).toBe(false);
        await pass();
        expect(core.order(2)).toEqual([21]);
    });
});

describe('the button of a message that undoes', () => {
    it('is its own to say for what is no move, as that of a rule that was saved', () => {
        const told = (notice?: Notice) => [true, false].map((held) => offersUndo({undo: true, notice}, held));
        expect(told({undo: jest.fn(), back: jest.fn()})).toEqual([true, true]);
        expect(told({undo: jest.fn(), back: jest.fn(), may: () => false})).toEqual([false, false]);
        expect(offersUndo({undo: false}, false)).toBe(false);
    });
});

describe('one thing at a time', () => {
    it('a second move waits for the first and counts from where it left the branch', async() => {
        const moves = draw();
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 11, atTheEnd(1)));
            moves.current.move(moveAsk(tree, 12, atTheEnd(1)));
        });
        await pass();
        await letgo();
        expect(core.order(1)).toEqual([13, 11, 12]);
        // Each wrote only after the other was read back.
        expect(core.log.calls).toEqual(['down 11', 'down 11', 'down 12', 'down 12']);
    });

    it('what opens something waits for the lane, and only the last asked for is done', async() => {
        const moves = draw();
        const done: string[] = [];
        moves.current.afterwards(() => done.push('at once'));
        expect(done).toEqual(['at once']);
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        moves.current.afterwards(() => done.push('first'));
        moves.current.afterwards(() => done.push(`second, ${tree.nodes[12].parentid}`));
        await pass(10);
        expect(done).toEqual(['at once']);
        await letgo();
        // It sees the tree as the move left it.
        expect(done).toEqual(['at once', 'second, 2']);
    });

    it('what opens nothing is all done after it, in the order it was asked, beside the last that opens something', async() => {
        const moves = draw();
        const done: string[] = [];
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        moves.current.afterwards(() => done.push('hide 3'), false);
        moves.current.afterwards(() => done.push('open A'));
        moves.current.afterwards(() => done.push('hide 4'), false);
        moves.current.afterwards(() => done.push('open B'));
        moves.current.afterwards(() => done.push('show 3'), false);
        await letgo();
        expect(done).toEqual(['hide 3', 'hide 4', 'open B', 'show 3']);
        // Nothing of it is left for the next move.
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(3)));
        });
        await pass();
        expect(done).toHaveLength(4);
    });

    it('lets go of what waited when the move ends in a question', async() => {
        const moves = draw({rule: true});
        const done: string[] = [];
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
            moves.current.afterwards(() => done.push('a second dialogue'));
            moves.current.afterwards(() => done.push('a structure hidden'), false);
        });
        await pass();
        expect(moves.current.question).not.toBeNull();
        expect(done).toEqual(['a structure hidden']);
    });
});

describe('the question about a rule', () => {
    it('is no wait: nothing was sent, the lane is free, and the answer is another move', async() => {
        const moves = draw({rule: true});
        const ask = moveAsk(tree, 12, start(2, 21));
        await act(() => moves.current.move(ask));
        expect(moves.current.question).toEqual({ask, rules: [{id: 2, shortname: 'C2', side: 'new'}], name: 'C12'});
        expect([core.log.calls, moves.current.busy(), moves.current.toast]).toEqual([[], false, null]);
        act(() => moves.current.closeQuestion());
        expect(moves.current.question).toBeNull();
        await act(() => moves.current.move({...ask, agreed: [2]}));
        expect(core.order(2)).toEqual([12, 21]);
        // What it erased cannot be given back, so nothing is offered.
        expect([core.ruleOf(2), moves.current.toast?.undo, moves.current.undoable()]).toEqual([false, false, false]);
    });
});

describe('undoing', () => {
    it('gives the place back by the key, tells it, and is not offered again', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, start(2, 21))));
        expect(undoKey()).toBe(false);
        await pass();
        expect([core.order(1), core.order(2)]).toEqual([[11, 12, 13], [21]]);
        expect(host.focused).toEqual([12]);
        expect(host.said[host.said.length - 1]).toBe('C12 BACK IN C1 2');
        expect(moves.current.toast?.undo).toBe(false);
        // The browser has the key back.
        expect(undoKey()).toBe(true);
    });

    it('leaves the key to a field, to what is open, and to another combination', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        focus = 'field';
        expect(undoKey()).toBe(true);
        focus = 'elsewhere';
        expect(undoKey()).toBe(true);
        focus = 'tree';
        layer = true;
        expect(undoKey()).toBe(true);
        layer = false;
        expect(undoKey({shiftKey: true})).toBe(true);
        expect(undoKey({altKey: true})).toBe(true);
        await pass();
        expect(core.order(2)).toEqual([21, 12]);
        // The control: on nothing, with nothing open, it is taken.
        focus = 'nothing';
        expect(undoKey()).toBe(false);
        await pass();
        expect(core.order(2)).toEqual([21]);
    });

    it('ends with anything else that is written, with the message that offers it', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        act(() => moves.current.wrote());
        expect([moves.current.toast, moves.current.undoable(), undoKey()]).toEqual([null, false, true]);
        await pass();
        expect(core.order(2)).toEqual([21, 12]);
    });

    it('sends nothing when somebody moved it since, and says so', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, start(1, 11))));
        core.others.setParent(12, 3);
        const calls = core.log.calls.length;
        act(() => moves.current.undo());
        await pass();
        expect(core.log.calls).toHaveLength(calls);
        expect([core.parentOf(12), moves.current.toast?.text, moves.current.undoable()]).toEqual([3, 'C12 ELSEWHERE', false]);
    });

    it('is not taken while another move is out', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 13, atTheEnd(2)));
        });
        await pass();
        expect([moves.current.undoable(), undoKey()]).toEqual([false, true]);
        await letgo();
        expect(core.order(2)).toEqual([21, 12, 13]);
    });
});

describe('leaving the page', () => {
    it('asks while writes are out, and at no other time', async() => {
        const moves = draw();
        expect(asksToStay()).toBe(false);
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        expect(asksToStay()).toBe(true);
        await letgo();
        expect(asksToStay()).toBe(false);
    });

    it('and coming back to it frees the lane, reads the move that was out and tells it', async() => {
        const moves = draw();
        // The page left before the answer, which core never settles; the server had done it.
        gate = new Promise(() => undefined);
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        core.others.setParent(12, 2);
        gate = null;
        act(() => comeBack(true));
        await pass(SETTLE_WAIT);
        // Read long after its writes, it may be somebody else's by now.
        expect(moves.current.toast).toMatchObject({said: 'C12 TO C2 2/2', undo: false});
        expect([moves.current.busy(), moves.current.out, asksToStay()]).toEqual([false, null, false]);
        // Nothing was sent again, and the next move is not held.
        expect(core.log.calls).toEqual([]);
        await act(() => moves.current.move(moveAsk(tree, 13, atTheEnd(2))));
        expect(core.order(2)).toEqual([21, 12, 13]);
    });

    it('lets go of what waited for the move', async() => {
        const moves = draw();
        const done = jest.fn();
        gate = new Promise(() => undefined);
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        moves.current.afterwards(done);
        act(() => comeBack(true));
        await pass(SETTLE_WAIT * 2);
        expect(moves.current.busy()).toBe(false);
        expect(done).not.toHaveBeenCalled();
    });

    it('and coming back to it while a new competency goes to its place tells that it was added', async() => {
        const moves = draw();
        gate = new Promise(() => undefined);
        core.others.add(77, 1);
        act(() => {
            moves.current.run(({fly}) => fly({...askFrom(tree, 77, 1, start(1, 11), []), created: 'New'}));
        });
        await pass();
        gate = null;
        act(() => comeBack(true));
        await pass(SETTLE_WAIT);
        expect(moves.current.toast).toMatchObject({said: 'New ADDED New STOPPED IN C1 4', failed: true});
    });

    const unsent: [string, number, Place, object][] = [
        ['at the end, where core put it', 1, {parent: 1, position: 3, after: 13, before: null}, {said: 'New ADDED', failed: false}],
        ['elsewhere, which it did not reach', 1, start(1, 11), {said: 'New ADDED New STOPPED IN C1 4', failed: true}],
    ];
    it.each(unsent)('and coming back to it before a new competency\'s move began tells that it was added: %s', async(
        what, parent, place, told
    ) => {
        const moves = draw();
        core.others.add(77, parent);
        // What its move is decided from never comes: core settles nothing the page left behind.
        const {read} = core.deps;
        core.deps.read = () => new Promise(() => undefined);
        let result: unknown = 'waits';
        act(() => {
            moves.current.run(({fly}) => fly({...askFrom(tree, 77, parent, place, []), created: 'New'})).then((answer) => {
                result = answer;
                return null;
            }).catch(() => null);
        });
        await pass();
        core.deps.read = read;
        // Nothing was sent, so the page could be left without a question.
        expect(asksToStay()).toBe(false);
        act(() => comeBack(true));
        await pass(SETTLE_WAIT);
        expect(result).toBeNull();
        expect(moves.current.toast).toMatchObject({...told, undo: false});
        expect(host.landed).toEqual([[77, false]]);
        expect(core.log.calls).toEqual([]);
        // Control: a move that had not begun has nothing to tell.
        core.deps.read = () => new Promise(() => undefined);
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        core.deps.read = read;
        act(() => comeBack(true));
        await pass(SETTLE_WAIT * 2);
        expect([moves.current.toast, moves.current.busy()]).toEqual([null, false]);
    });

    it('leaves the next move alone when the one it let go of ends after all', async() => {
        const moves = draw();
        const late = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        act(() => comeBack(true));
        // Its writes are read until they stand still, which is one more move of the lane.
        await pass(SETTLE_WAIT);
        gate = new Promise(() => undefined);
        act(() => {
            moves.current.move(moveAsk(tree, 13, atTheEnd(2)));
        });
        await pass();
        await late();
        expect(moves.current.out?.id).toBe(13);
        expect(asksToStay()).toBe(true);
    });

    it('changes nothing for a page that is shown anew', async() => {
        const moves = draw();
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        act(() => comeBack(false));
        expect(moves.current.busy()).toBe(true);
        await letgo();
        expect(core.order(2)).toEqual([21, 12]);
    });
});

describe('a move nobody knows the end of', () => {
    it('is said to be so, and read again when asked', async() => {
        const moves = draw();
        core.plan.faults[1] = 'lose after';
        core.plan.lostReads = [2, 3, 4];
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass(SETTLE_WAIT * 3);
        const lost = moves.current.toast?.flight;
        expect(moves.current.toast).toMatchObject({text: 'C12 UNKNOWN', failed: true, undo: false});
        act(() => moves.current.again(lost as NonNullable<typeof lost>));
        await pass(SETTLE_WAIT);
        expect(moves.current.toast).toMatchObject({said: 'C12 TO C2 2/2', undo: false, flight: null});
        expect([moves.current.undoable(), undoKey()]).toEqual([false, true]);
        expect(core.log.calls).toEqual(['parent 12 to 2']);
    });

    /**
     * Send a move whose answer and whose readings are lost.
     *
     * @returns {object} The moves.
     */
    const lose = async() => {
        const moves = draw();
        core.plan.faults[1] = 'lose';
        core.plan.lostReads = [2, 3, 4];
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass(SETTLE_WAIT * 3);
        return moves;
    };

    it('that never left says the reason it stopped for when it is read again', async() => {
        const moves = await lose();
        const lost = moves.current.toast?.flight;
        act(() => moves.current.again(lost as NonNullable<typeof lost>));
        await pass(SETTLE_WAIT);
        expect(moves.current.toast?.said).toBe('"C12" NOT MOVED: NO ANSWER');
    });

    it('is still read again after something else was written, until that gave it another place', async() => {
        const moves = await lose();
        act(() => moves.current.wrote());
        act(() => moves.current.wrote([13]));
        expect(moves.current.toast?.flight).toMatchObject({ask: {id: 12}});
        act(() => moves.current.wrote([13, 12]));
        expect(moves.current.toast).toMatchObject({text: 'C12 UNKNOWN', failed: true, flight: null});
    });
});

describe('what went wrong', () => {
    it('is there to be handed on from the moment it is told until it is closed', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, start(2, 21))));
        expect(moves.current.failure()).toBeNull();
        core.plan.faults[core.log.calls.length + 1] = 'refuse';
        let told: string | null = '';
        await act(async() => {
            const {failure} = moves.current;
            await moves.current.move(moveAsk(tree, 13, atTheEnd(2)));
            await moves.current.whenQuiet();
            // Before it is drawn: what waited for the lane runs now.
            told = failure();
        });
        expect(told).toBe('"C13" NOT MOVED: core says refused');
        act(() => moves.current.closeToast());
        expect(moves.current.failure()).toBeNull();
    });

    it('is told by a job of its own with the move that can be read again', async() => {
        const moves = draw();
        const lost = {ask: moveAsk(tree, 12, atTheEnd(2))} as unknown as Flight;
        act(() => moves.current.tell({text: 'T', said: 'S', failed: true}, lost));
        expect(moves.current.toast).toMatchObject({text: 'T', flight: lost, undo: false});
        act(() => moves.current.tell({text: 'T', said: 'S', failed: true}));
        expect(moves.current.toast?.flight).toBeNull();
    });
});

/** What is told after something went wrong, by its name, and what then stands in the message. */
type Told = [string, (moves: Moves) => void, string[]];

describe('what went wrong and what is told after it', () => {
    const lost = (id: number): Flight => ({ask: moveAsk(tree, id, atTheEnd(2)), rules: [],
        was: {parent: 1, index: 1, after: 11, before: null, total: 3}, position: 1});
    const notice = {undo: jest.fn(), back: jest.fn()};

    /**
     * What stands in the message: the words of each, what went wrong before first.
     *
     * @param {object} moves The hook's result.
     * @returns {Array} The words.
     */
    const lines = (moves: ReturnType<typeof draw>): string[] => {
        const {toast} = moves.current;
        return toast ? [...toast.standing, toast].map(({text}) => text) : [];
    };

    it.each<Told>([
        ['how far a run is', (moves) => moves.going('1 OF 2'), ['WRONG', '1 OF 2']],
        ['how a run ended', (moves) => {
            moves.going('1 OF 1');
            moves.notify({text: 'DONE', said: 'DONE', failed: false}, {...notice, undo: null});
        }, ['WRONG', 'DONE']],
        ['a run that ended with nothing to tell', (moves) => {
            moves.going('1 OF 1');
            moves.going(null);
        }, ['WRONG']],
        ['a clearing', (moves) => moves.notify({text: 'CLEARED', said: 'CLEARED', failed: false}, notice), ['WRONG', 'CLEARED']],
        ['something else that went wrong', (moves) => moves.tell({text: 'ALSO', said: 'ALSO', failed: true}), ['WRONG', 'ALSO']],
    ])('stays with its move under %s', (_, next, told) => {
        const moves = draw();
        const flight = lost(12);
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}, flight));
        act(() => next(moves.current));
        expect(lines(moves)).toEqual(told);
        const {toast} = moves.current;
        expect([...toast?.standing ?? [], toast][0]?.flight).toBe(flight);
        expect(moves.current.failure()).toContain('WRONG');
    });

    it('stays under a move that ended well while it was told', async() => {
        const moves = draw();
        const letgo = hold();
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
        });
        await pass();
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}));
        await letgo();
        expect(lines(moves)).toHaveLength(2);
        expect(moves.current.toast).toMatchObject({said: 'C12 TO C2 2/2', undo: true, failed: false, standing: [{text: 'WRONG'}]});
        // The move's own offer ends with another write, and what went wrong does not.
        act(() => moves.current.wrote());
        expect(lines(moves)).toEqual(['WRONG']);
    });

    it('is left alone once the time of what is told under it is up, and goes with it when the person closes both', () => {
        const moves = draw();
        const flight = lost(12);
        const clear = () => moves.current.notify({text: 'CLEARED', said: 'CLEARED', failed: false}, notice);
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}, flight));
        act(clear);
        act(() => moves.current.closeToast(false));
        expect(moves.current.toast).toMatchObject({text: 'WRONG', failed: true, undo: false, flight, standing: []});
        expect(moves.current.toast?.notice).toBeUndefined();
        act(clear);
        act(() => moves.current.closeToast());
        expect(moves.current.toast).toBeNull();
    });

    it('is closed over a run, which is still told', () => {
        const moves = draw();
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}));
        act(() => moves.current.going('1 OF 2'));
        act(() => moves.current.closeToast());
        expect(lines(moves)).toEqual(['1 OF 2']);
        expect(moves.current.failure()).toBeNull();
    });

    it('is told once when it is the same, and is read again without the others', async() => {
        const moves = draw();
        const [first, second] = [lost(12), lost(13)];
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}));
        act(() => moves.current.tell({text: 'WRONG', said: 'WRONG', failed: true}));
        act(() => moves.current.closeToast(false));
        expect(lines(moves)).toEqual(['WRONG']);
        act(() => moves.current.tell({text: 'FIRST', said: 'FIRST', failed: true}, first));
        act(() => moves.current.tell({text: 'SECOND', said: 'SECOND', failed: true}, second));
        // Another place for one of them: that one can be read no more.
        act(() => moves.current.wrote([12]));
        expect([...moves.current.toast?.standing ?? [], moves.current.toast].map((item) => item?.flight))
            .toEqual([null, null, second]);
        act(() => moves.current.again(second));
        expect(lines(moves)).toEqual(['WRONG', 'FIRST']);
        await pass(SETTLE_WAIT * 20);
        expect(lines(moves)).toHaveLength(3);
        // The next move is the person going on: it takes everything away.
        await act(() => moves.current.move(moveAsk(tree, 11, atTheEnd(2))));
        expect(lines(moves)).toHaveLength(1);
        expect(moves.current.toast).toMatchObject({undo: true});
    });
});

describe('a question and what else is open', () => {
    it('closes what was opened while the move was read, and nothing when there is no question', async() => {
        const moves = draw({rule: true});
        await act(() => moves.current.move(moveAsk(tree, 12, start(1, 11))));
        expect(host.cleared).toBe(0);
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        expect([moves.current.question !== null, host.cleared]).toEqual([true, 1]);
        act(() => moves.current.closeQuestion());
        expect(host.cleared).toBe(1);
    });

    it('tells a job whose turn comes under it, or with a dialogue on its way, that the person is not free', async() => {
        const moves = draw({rule: true});
        const seen: boolean[] = [];
        const job = async({free}: {free: () => boolean}) => {
            seen.push(free());
        };
        await act(async() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2)));
            await moves.current.run(job);
        });
        act(() => moves.current.closeQuestion());
        taken = true;
        await act(() => moves.current.run(job));
        taken = false;
        await act(() => moves.current.run(job));
        expect(seen).toEqual([false, false, true]);
    });

    it('holds an Undo back while a dialogue asked for is on its way', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        taken = true;
        const {serial} = moves.current.toast as {serial: number};
        act(() => moves.current.undo());
        await pass();
        expect(core.order(2)).toEqual([21, 12]);
        // It says why, to the eye as well, and keeps the button.
        expect(moves.current.toast).toMatchObject({text: 'HELD', said: 'HELD', tail: '', undo: true, failed: false});
        expect(moves.current.toast?.serial).not.toBe(serial);
        expect(host.said[host.said.length - 1]).toBe('HELD');
        // The key is the workspace's, and says the same.
        host.said = [];
        expect(undoKey()).toBe(false);
        expect(host.said).toEqual(['HELD']);
        taken = false;
        act(() => moves.current.undo());
        await pass();
        expect(core.order(2)).toEqual([21]);
    });

    it('says why a job is let go of under a dialogue on its way, and not over what went wrong', async() => {
        const moves = draw();
        const job = async({free}: {free: () => boolean}) => free();
        await act(() => moves.current.run(job));
        expect([host.said, moves.current.toast]).toEqual([[], null]);
        taken = true;
        await act(() => moves.current.run(job));
        expect([host.said, moves.current.toast?.text, moves.current.toast?.undo]).toEqual([['HELD'], 'HELD', false]);
        act(() => moves.current.tell({text: 'T', said: 'S', failed: true}));
        await act(() => moves.current.run(job));
        expect([host.said, moves.current.toast?.text]).toEqual([['HELD', 'S', 'HELD'], 'T']);
    });
});

describe('a message about something else than a move', () => {
    const notice = {undo: jest.fn(), back: jest.fn()};

    it('takes the place of the move\'s, whose offer ends with it', async() => {
        const moves = draw();
        await act(() => moves.current.move(moveAsk(tree, 12, atTheEnd(2))));
        expect(moves.current.undoable()).toBe(true);
        host.said = [];
        act(() => moves.current.notify({text: 'HIDDEN', said: 'HIDDEN', failed: false}, notice));
        expect(moves.current.toast).toMatchObject({text: 'HIDDEN', undo: true, notice, flight: null});
        expect([moves.current.undoable(), undoKey(), host.said]).toEqual([false, true, ['HIDDEN']]);
        // The next move takes it away in its turn.
        await act(() => moves.current.move(moveAsk(tree, 12, start(1, 11))));
        expect(moves.current.toast?.notice).toBeUndefined();
    });

    it('stays, with its way back, through another write, which is no part of what it undoes', () => {
        const moves = draw();
        act(() => moves.current.notify({text: 'HIDDEN', said: 'HIDDEN', failed: false}, notice));
        act(() => moves.current.wrote());
        expect(moves.current.toast).toMatchObject({text: 'HIDDEN', undo: true});
        act(() => moves.current.notify({text: 'SHOWN', said: 'SHOWN', failed: false}, {...notice, undo: null}));
        expect(moves.current.toast).toMatchObject({text: 'SHOWN', undo: false});
    });

    it('lends its Undo to no other words', async() => {
        const moves = draw();
        act(() => moves.current.notify({text: 'HIDDEN', said: 'HIDDEN', failed: false}, notice));
        taken = true;
        await act(() => moves.current.run(async({free}) => free()));
        expect(moves.current.toast).toMatchObject({text: 'HELD', undo: false});
        expect(moves.current.toast?.notice).toBeUndefined();
    });
});

describe('how far a run of several is', () => {
    it('is one message until it is told how it ended, and goes when nothing is', () => {
        const moves = draw();
        act(() => moves.current.going('1 OF 2'));
        const {serial} = moves.current.toast ?? {};
        act(() => moves.current.going('2 OF 2'));
        expect(moves.current.toast).toMatchObject({text: '2 OF 2', going: true, serial, failed: false, undo: false});
        expect(host.said).toEqual(['1 OF 2', '2 OF 2']);
        act(() => moves.current.going(null));
        expect(moves.current.toast).toBeNull();
        // What was told of its end stays.
        act(() => moves.current.going('1 OF 1'));
        act(() => moves.current.tell({text: 'NOT', said: 'NOT', failed: true}));
        act(() => moves.current.going(null));
        expect(moves.current.toast).toMatchObject({text: 'NOT', failed: true});
        expect(moves.current.toast?.going).toBeUndefined();
    });

    it('is not left standing by a page that comes back from memory, whose run nobody will hear of', () => {
        const moves = draw();
        act(() => moves.current.going('1 OF 2'));
        act(() => comeBack(true));
        expect(moves.current.toast).toBeNull();
    });
});

describe('a job of its own', () => {
    it('stands in the same line, and fails to whoever asked for it', async() => {
        const moves = draw();
        const letgo = hold();
        const order: string[] = [];
        act(() => {
            moves.current.move(moveAsk(tree, 12, atTheEnd(2))).then(() => order.push('the move')).catch(() => undefined);
            moves.current.run(async({fly}) => {
                order.push(`the job, ${tree.nodes[12].parentid}`);
                await fly(moveAsk(tree, 13, atTheEnd(2)));
                throw new Error('failed');
            }).catch((error: Error) => order.push(error.message));
        });
        await pass();
        expect(order).toEqual([]);
        await letgo();
        expect(order.slice().sort()).toEqual(['failed', 'the job, 2', 'the move']);
        expect(core.order(2)).toEqual([21, 12, 13]);
        expect([moves.current.busy(), asksToStay()]).toEqual([false, false]);
    });
});
