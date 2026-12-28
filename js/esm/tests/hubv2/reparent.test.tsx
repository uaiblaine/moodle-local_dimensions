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
 * Tests for giving competencies another parent by two presses, over the fake core and as the workspace wires the mode to its moves:
 * what core has afterwards, what is asked before a rule goes, who is taken where as a move lands, and whose Escape is whose.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useRef} from 'react';
import {isTextField} from '../../src/hubv2/gestures';
import {landing} from '../../src/hubv2/landing';
import {placesIn} from '../../src/hubv2/linkview';
import {moveAsk} from '../../src/hubv2/moves';
import type {MoveAsk, ReadAsk} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {MoveCall} from '../../src/hubv2/movesteps';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT, createTree, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {useEscape} from '../../src/hubv2/useescape';
import {useLinkMode} from '../../src/hubv2/uselinkmode';
import type {Link, LinkHost} from '../../src/hubv2/uselinkmode';
import {dialogueKey, useMoves} from '../../src/hubv2/usemoves';
import type {Moves, MovesHost} from '../../src/hubv2/usemoves';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: (error: unknown) => {
    throw error;
}}));
let core: FakeCore;
// Whether the children of a competency can be read as a move lands.
let readable = true;
// Holds a request of core's calls until it is let go; null lets it through.
let gate: Promise<void> | null = null;
jest.mock('../../src/hubv2/repository', () => ({
    readForMove: (frameworkid: number, ask: ReadAsk) => core.deps.read(ask),
    sendMoves: async(id: number, calls: MoveCall[]) => {
        await gate;
        return core.deps.send(id, calls);
    },
}));

const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_moved_to': '{$a->name} TO {$a->parent} {$a->position}/{$a->total}', 'hubv2_moved_totop': '{$a->name} TO TOP',
    'hubv2_undo_key': '', 'hubv2_moving': '', 'hubv2_reparent_second': 'PARENT OF {$a}', 'hubv2_reparent_on': 'ON',
    'hubv2_reparent_off': 'OFF', 'hubv2_relate_on': 'RELATE', 'hubv2_reparent_child': 'CHILD OF {$a}', 'hubv2_drag_self': 'INSIDE',
    'hubv2_link_letgo': 'NOT {$a}', 'hubv2_move_not': '{$a} STAYED', 'hubv2_movedshort_to': 'TO {$a->parent}',
    'hubv2_move_elsewhere': '{$a} ELSEWHERE',
    'hubv2_moved_backtop': '{$a->name} BACK', 'hubv2_moved_back': '{$a->name} BACK IN {$a->parent}',
} as unknown as Labels;

let tree: Tree;
let link: Link;
let moves: Moves;
/** The item that has the focus, which the walk moves. */
let focused: string | null;
const seen = {said: [] as string[], landed: [] as number[], taken: [] as number[], places: [] as number[], released: 0,
    started: [] as (number | null)[], selected: [] as number[], cleared: 0};

/**
 * The mode and the moves as the workspace wires them, over 1 with 11, 12, 13 and 14, 2 with 21, 3 with none and 11 with 111.
 *
 * @returns {void}
 */
const useStage = (): void => {
    const moveshost = useRef<MovesHost | null>(null);
    moves = useMoves(labels, 9, false, moveshost);
    const host = useRef<LinkHost | null>(null);
    link = useLinkMode(labels, host);
    // The tree has the names, as in the workspace.
    const nameOf = (id: number): string => (id === ROOT || tree.nodes[id] ? `C${id}` : '');
    moveshost.current = {
        tree: () => tree, nameOf, say: (words: string) => seen.said.push(words.trim()),
        land: async(placed: Parameters<MovesHost['land']>[0]) => {
            const {id} = placed.node;
            const {tree: next, lost} = await landing(() => tree, placed,
                (other) => link.holds().includes(other) || moves.holds(other), async(parent, from) => {
                    if (!readable) {
                        throw new Error('');
                    }
                    return core.browse(parent, from, 1);
                });
            link.lost(lost);
            tree = next;
            seen.landed.push(id);
            if (!link.wentOn(id)) {
                focused = `c${id}`;
                seen.taken.push(id);
            }
        },
        drop: () => undefined, focus: (id: number) => {
            focused = `c${link.goesOnFrom(id)}`;
        }, focusPlace: () => 'map', layerOpen: () => false, taken: () => false,
        clear: () => link.closed(), changed: () => undefined, names: () => link.kindNow() === 'parent',
    } as unknown as MovesHost;
    host.current = {
        facts: () => ({...placesIn(tree), may: true, moving: moves.holds, related: () => false}),
        nameOf, way: () => 'press', pane: () => 'map', say: (words) => seen.said.push(words), afterwards: moves.afterwards,
        clear: () => {
            seen.cleared++;
        },
        start: (first) => {
            seen.started.push(first);
            focused = first === null ? 'f' : `c${first}`;
        },
        select: (id) => seen.selected.push(id), write: () => undefined, open: () => false,
        move: (id, parent) => {
            moves.move(moveAsk(tree, id, atTheEnd(parent)) as MoveAsk);
        },
        places: (id) => seen.places.push(id), focused: () => focused,
        release: () => {
            seen.released++;
        },
    };
    useEscape(link.mode !== null, {
        uses: () => ({layer: false, field: document.activeElement !== null && isTextField(document.activeElement), line: false,
            first: link.first() !== null, mode: link.on(), area: false, picks: false}),
        ends: {first: link.back, mode: link.back},
    });
};

/**
 * Let what waits for nothing settle.
 *
 * @returns {Promise} Resolves then.
 */
const settle = (): Promise<void> => act(async() => {
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
});

/**
 * Press an item, which has the focus then.
 *
 * @param {number} id The item.
 * @returns {void}
 */
const press = (id: number): void => act(() => {
    focused = id === ROOT ? 'f' : `c${id}`;
    link.press(id, 'map');
});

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
    return async() => {
        gate = null;
        open();
        await settle();
    };
};
const escape = (at: Element = document.body): void => act(() => {
    at.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
});

/**
 * Draw it, 2 with a rule or without.
 *
 * @param {boolean} rule Whether 2 has one.
 * @returns {void}
 */
const draw = (rule: boolean = false): void => {
    core = fakeCore([{id: 1}, {id: 2, rule}, {id: 3}, ...[11, 12, 13, 14].map((id) => ({id, parent: 1})), {id: 21, parent: 2},
        {id: 111, parent: 11}]);
    tree = [1, 2, 11].reduce((next, parent) => insertChildren(next, parent, core.browse(parent, 0, 25)),
        createTree(core.browse(0, 0, 25)));
    renderHook(() => useStage());
};

beforeEach(() => {
    gate = null;
    readable = true;
    focused = null;
    Object.assign(seen, {said: [], landed: [], taken: [], places: [], released: 0, started: [], selected: [], cleared: 0});
    document.body.innerHTML = '<input type="search">';
});

/**
 * Agree to what is asked, as the dialogue does: the question goes, and its answer is another move.
 *
 * @returns {void}
 */
const answer = (): void => act(() => {
    const {ask, rules} = moves.question as NonNullable<Moves['question']>;
    moves.closeQuestion('answered');
    link.placed(ask.id);
    moves.move({...ask, agreed: rules.map(({id}) => id)});
});

describe('two presses', () => {
    it('give the first the second as its parent, last among its children, and the mode goes on with nobody chosen', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        press(12);
        press(2);
        await settle();
        expect([core.order(2), core.order(1)]).toEqual([[21, 12], [11, 13, 14]]);
        expect([link.kind, link.first(), link.again, seen.selected]).toEqual(['parent', null, null, [12]]);
        expect(seen.said.filter(Boolean)).toEqual(['ON', 'PARENT OF C12', 'C12 TO C2 2/2']);
    });

    it('on the structure put it at the top level', async() => {
        draw();
        act(() => link.begin(12, 'parent'));
        press(ROOT);
        await settle();
        expect(core.order(ROOT)).toEqual([1, 2, 3, 12]);
    });

    it('of whom the last is the button of the top level leave the focus on the competency, which goes with it', async() => {
        draw();
        act(() => link.begin(12, 'parent'));
        // On the button, which goes once nobody is chosen: the next that can have the focus is the choice of the kind.
        focused = null;
        const go = hold();
        act(() => link.toRoot());
        expect([focused, link.first()]).toEqual(['c12', null]);
        await settle();
        await go();
        expect([core.order(ROOT), seen.taken, focused]).toEqual([[1, 2, 3, 12], [12], 'c12']);
        // Who went on meanwhile stays where they are.
        act(() => link.begin(11, 'parent'));
        const next = hold();
        act(() => link.toRoot());
        focused = 'c14';
        await settle();
        await next();
        expect([core.order(ROOT), seen.taken, focused]).toEqual([[1, 2, 3, 12, 11], [12], 'c14']);
        // For one that is there already it does nothing, and takes the focus nowhere.
        act(() => link.begin(3, 'parent'));
        focused = null;
        act(() => link.toRoot());
        expect([focused, link.first()]).toEqual([null, 3]);
    });

    it('on the parent it has, or in its own branch, send nothing and say why, where another competency is a parent', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        press(11);
        press(1);
        expect([link.refused, link.first()]).toEqual(['CHILD OF C1', 11]);
        press(111);
        expect([link.refused, link.first(), seen.said.at(-1)]).toEqual(['INSIDE', 11, 'INSIDE']);
        await settle();
        expect([core.order(1), core.order(111)]).toEqual([[11, 12, 13, 14], []]);
        press(3);
        await settle();
        expect([core.order(3), core.order(11)]).toEqual([[11], [111]]);
    });
});

describe('a parent with a rule', () => {
    it('asks first and nothing is sent, where one without a rule is given the child at once', async() => {
        draw(true);
        act(() => link.begin(null, 'parent'));
        press(12);
        press(2);
        await settle();
        expect([core.order(1), core.order(2), moves.question?.rules.map(({id}) => id)]).toEqual([[11, 12, 13, 14], [21], [2]]);
        // The mode is on under the question, with nobody chosen.
        expect([link.on(), link.first()]).toEqual([true, null]);
        answer();
        // The dialogue gives the focus back to its competency, which is no going on to another.
        focused = 'c12';
        await settle();
        expect([core.order(2), core.ruleOf(2), seen.taken]).toEqual([[21, 12], false, [12]]);
        press(13);
        press(3);
        await settle();
        expect([core.order(3), moves.question]).toEqual([[13], null]);
    });

    it('holds the next one back until its question is answered, and both are moved then', async() => {
        draw(true);
        act(() => link.begin(null, 'parent'));
        [12, 2, 13, 2, 14, 3].forEach(press);
        await settle();
        await settle();
        // The first question is still the first one's, with nothing written behind it; and who waits is no parent, nor chosen.
        expect([moves.question?.ask.id, moves.holds(13), moves.holds(14), moves.busy()]).toEqual([12, true, true, false]);
        expect([core.order(1), core.order(2), core.order(3)]).toEqual([[11, 12, 13, 14], [21], []]);
        answer();
        await settle();
        await settle();
        // The rule is gone with the first, so there is nothing to ask of the second; and the order is that of the presses.
        expect([core.order(2), core.order(3), moves.question, seen.landed]).toEqual([[21, 12, 13], [14], null, [12, 13, 14]]);
    });

    it('let go of, says who was not moved, and the next one has its own question', async() => {
        draw(true);
        act(() => link.begin(null, 'parent'));
        [12, 2, 13, 2].forEach(press);
        await settle();
        const before = dialogueKey(moves.question);
        act(() => moves.closeQuestion('unanswered'));
        expect([moves.toast?.text, moves.toast?.failed, seen.said.at(-1)]).toEqual(['C12 STAYED', false, 'C12 STAYED']);
        await settle();
        expect([moves.question?.ask.id, moves.question?.name]).toEqual([13, 'C13']);
        // Of the same rule, and yet another dialogue: its title and what its button moves are not the first one's.
        expect(dialogueKey(moves.question)).not.toBe(before);
        answer();
        await settle();
        expect([core.order(1), core.order(2), moves.question]).toEqual([[11, 12, 14], [21, 13], null]);
        // Going on to pick another parent is no end of it: the child is chosen again.
        expect(seen.said.filter((words) => words === 'C12 STAYED')).toHaveLength(1);
    });

    it('left for the panes says nothing of who stayed: that one is chosen there', async() => {
        draw(true);
        act(() => link.begin(null, 'parent'));
        [12, 2].forEach(press);
        await settle();
        act(() => {
            moves.closeQuestion('picked');
            link.pick(12);
        });
        expect([moves.question, moves.toast, link.first()]).toEqual([null, null, 12]);
    });
});

describe('one that is chosen below another that moves', () => {
    it('stays chosen as that one lands, and as its move is undone, and is moved by the next press', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        const go = hold();
        [11, 3, 111].forEach(press);
        await settle();
        await go();
        await settle();
        expect([core.order(3), link.first(), tree.nodes[111]?.parentid, tree.expanded]).toEqual([[11], 111, 11, [3, 11]]);
        await act(async() => moves.undo());
        await settle();
        expect([core.order(1).includes(11), link.first(), link.name, tree.nodes[111]?.parentid]).toEqual([true, 111, 'C111', 11]);
        press(2);
        await settle();
        expect([core.order(2), moves.toast?.failed, seen.said.at(-1)]).toEqual([[21, 111], false, 'C111 TO C2 2/2']);
        // Control: whoever nobody waits for is forgotten, since its depth changed.
        press(1);
        press(2);
        await settle();
        expect([core.order(2), tree.nodes[12], tree.expanded.includes(1)]).toEqual([[21, 111, 1], undefined, false]);
    });

    it('is moved after it, by its name, when it was given its own parent meanwhile', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        const go = hold();
        [11, 3, 111, 2].forEach(press);
        await settle();
        await go();
        await settle();
        await settle();
        expect([core.order(3), core.order(2), seen.said.filter((words) => words.includes(' TO '))])
            .toEqual([[11], [21, 111], ['C11 TO C3 1/1', 'C111 TO C2 2/2']]);
    });

    it('is let go of by its name when it cannot be read there', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        const go = hold();
        [11, 3, 111].forEach(press);
        await settle();
        readable = false;
        await go();
        await settle();
        expect([link.first(), link.on(), seen.said.includes('NOT C111')]).toEqual([null, true, true]);
        press(12);
        press(2);
        await settle();
        expect(core.order(2)).toEqual([21, 12]);
    });

    it('is told of by the name it had, when it waited for its own move and cannot be read there', async() => {
        draw(true);
        act(() => link.begin(null, 'parent'));
        const go = hold();
        [11, 3, 111, 2].forEach(press);
        await settle();
        readable = false;
        await go();
        await settle();
        await settle();
        expect([tree.nodes[111], moves.question?.name]).toEqual([undefined, 'C111']);
        // There is no dialogue to draw for it, so the workspace closes the question (useClosedOver()).
        act(() => moves.closeQuestion('unanswered'));
        expect(moves.toast?.text).toBe('C111 STAYED');
        // And of one that somebody else took meanwhile.
        draw();
        act(() => link.begin(null, 'parent'));
        const next = hold();
        [11, 3, 111, 2].forEach(press);
        await settle();
        core.others.setParent(111, 1);
        await next();
        await settle();
        await settle();
        expect(moves.toast?.text).toBe('C111 ELSEWHERE');
    });

    it('opens no "Move to" and moves nobody while the tree has it not', async() => {
        draw();
        act(() => link.begin(111, 'parent'));
        const whole = tree;
        const nodes = {...tree.nodes};
        delete nodes[111];
        tree = {...tree, nodes};
        act(() => link.search());
        expect([seen.places, link.searching, link.first()]).toEqual([[], null, 111]);
        press(3);
        await settle();
        expect([core.log.calls, link.first(), moveAsk(tree, 111, atTheEnd(3))]).toEqual([[], 111, null]);
        tree = whole;
        act(() => link.search());
        expect(seen.places).toEqual([111]);
    });
});

describe('what is told of a move', () => {
    it('names who moved while parents are changed, and gives the short words once that is over', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        [12, 3].forEach(press);
        await settle();
        expect([moves.toast?.text, moves.toast?.whole]).toEqual(['C12 TO C3 1/1', true]);
        expect(moves.toast?.parts?.filter(({name}) => name).map(({text}) => text)).toEqual(['C12', 'C3']);
        await act(async() => moves.undo());
        await settle();
        expect(moves.toast?.text).toBe('C12 BACK IN C1');
        act(() => link.end(true));
        act(() => link.begin(12, 'parent', true));
        press(3);
        await settle();
        expect([moves.toast?.text, moves.toast?.parts]).toEqual(['TO C3', undefined]);
    });
});

describe('several in a row', () => {
    it('are moved in the order they were asked for, each chosen while the one before is on its way', async() => {
        draw();
        const go = hold();
        act(() => link.begin(null, 'parent'));
        [11, 12, 13, 14].forEach((id) => {
            press(id);
            press(3);
        });
        await settle();
        // One that waits its turn is chosen no more, nor is it a parent; and the next is.
        press(12);
        expect([link.first(), link.refused]).toEqual([null, '']);
        press(21);
        expect(link.first()).toBe(21);
        await go();
        await settle();
        expect([core.order(3), core.order(1)]).toEqual([[11, 12, 13, 14], []]);
        press(3);
        await settle();
        expect(core.order(3)).toEqual([11, 12, 13, 14, 21]);
    });

    it('take nobody back who chose the next, or walked on, as one lands, where who waits is taken to it', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        // Who stays on the parent is taken to what moved.
        let go = hold();
        press(11);
        press(3);
        await settle();
        await go();
        expect([seen.landed, seen.taken, focused]).toEqual([[11], [11], 'c11']);
        // Who chose the next one is not: the next Enter is for its parent.
        go = hold();
        press(12);
        press(3);
        await settle();
        press(13);
        await go();
        expect([seen.landed, seen.taken, focused, link.first()]).toEqual([[11, 12], [11], 'c13', 13]);
        // Nor who walked on with the arrows and chose nobody yet.
        go = hold();
        press(3);
        await settle();
        focused = 'c14';
        await go();
        expect([seen.landed, seen.taken, focused]).toEqual([[11, 12, 13], [11], 'c14']);
        // Nor who draws a line from the next one, which gives no item the focus.
        go = hold();
        press(21);
        press(3);
        await settle();
        act(() => {
            link.draw(2);
        });
        await go();
        expect([seen.landed, seen.taken, focused, link.first()]).toEqual([[11, 12, 13, 21], [11], 'c3', 2]);
        act(() => link.giveUp());
        // Once it is over a move lands as any other does.
        go = hold();
        press(14);
        press(3);
        await settle();
        act(() => link.end());
        await go();
        expect(seen.taken).toEqual([11, 14]);
    });

    it('leave who chose the next one there as the last is undone, where who has nobody chosen is taken to it', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        press(11);
        press(3);
        await settle();
        press(12);
        await act(async() => moves.undo());
        await settle();
        expect([core.order(1).includes(11), seen.taken, focused, link.first()]).toEqual([true, [11], 'c12', 12]);
        press(3);
        await settle();
        await act(async() => moves.undo());
        await settle();
        expect([core.order(1).includes(12), seen.taken, focused, link.first()]).toEqual([true, [11, 12, 12], 'c12', null]);
    });
});

describe('one that was begun for a single move', () => {
    it('ends with it, and with no other word than the move\'s own', async() => {
        draw();
        act(() => link.begin(12, 'parent', true));
        expect([link.first(), seen.said]).toEqual([12, ['ON PARENT OF C12']]);
        seen.said = [];
        press(2);
        expect(link.on()).toBe(false);
        await settle();
        expect([core.order(2), seen.said.filter(Boolean), seen.taken]).toEqual([[21, 12], ['C12 TO C2 2/2'], [12]]);
    });

    it('gives the focus somewhere as it goes, once: what had it goes too', async() => {
        draw();
        act(() => link.begin(12, 'parent', true));
        act(() => link.toRoot());
        expect([link.on(), seen.released]).toEqual([false, 1]);
        await settle();
        // Control: one that goes on keeps what has it.
        act(() => link.begin(13, 'parent'));
        act(() => link.toRoot());
        await settle();
        expect([core.order(ROOT), seen.released]).toEqual([[1, 2, 3, 12, 13], 1]);
    });

    it('is given up by one Escape, and moves nobody', async() => {
        draw();
        act(() => link.begin(12, 'parent', true));
        escape();
        expect([link.on(), seen.said.at(-1), seen.released]).toEqual([false, 'OFF', 1]);
        await settle();
        expect(core.order(1)).toEqual([11, 12, 13, 14]);
    });
});

describe('"Move to"', () => {
    it('is asked for the one chosen, who stays chosen while nothing is moved', () => {
        draw();
        act(() => link.begin(null, 'parent'));
        act(() => link.search());
        expect(seen.places).toEqual([]);
        press(12);
        act(() => link.search());
        expect([seen.places, link.searching]).toEqual([[12], 'button']);
        act(() => link.closed());
        expect([link.first(), link.searching]).toEqual([12, null]);
    });

    it('waits for a move that is out, and does not come once its competency was let go of', async() => {
        draw();
        act(() => link.begin(null, 'parent'));
        const go = hold();
        press(11);
        press(3);
        press(12);
        act(() => link.search());
        expect(seen.places).toEqual([]);
        await go();
        await settle();
        expect(seen.places).toEqual([12]);
        act(() => link.closed());
        const next = hold();
        press(3);
        press(13);
        act(() => link.search());
        escape();
        escape();
        await next();
        await settle();
        expect([seen.places, link.first()]).toEqual([[12], null]);
    });

    it('leads back to the panes with its competency, for one move where the mode was not on', () => {
        draw();
        act(() => link.pick(12));
        expect([link.kind, link.first(), link.mode?.once, seen.started]).toEqual(['parent', 12, true, [12]]);
        act(() => link.end(true));
        act(() => link.begin(null, 'parent'));
        press(13);
        act(() => link.search());
        act(() => link.pick(13));
        expect([link.first(), link.mode?.once, link.searching, seen.started.at(-1), seen.said.at(-1)])
            .toEqual([13, undefined, null, 13, 'PARENT OF C13']);
    });
});

it('selects whom a line was drawn from once it ends on nothing and opens "Move to"', () => {
    draw();
    act(() => link.begin(null, 'parent'));
    act(() => {
        link.draw(2);
    });
    expect(seen.selected).toEqual([]);
    act(() => link.drop(null));
    expect([seen.selected, seen.places, link.searching]).toEqual([[2], [2], 'line']);
});

it('leaves the focus to who was undone while two are related, whoever is chosen', () => {
    draw();
    act(() => link.begin(12, 'relate'));
    expect([link.first(), link.goesOnFrom(11)]).toEqual([12, 11]);
    act(() => link.turn('parent'));
    press(12);
    expect(link.goesOnFrom(11)).toBe(12);
});

it('goes over to relating with nobody chosen, says so, and moves nobody by the next two presses', async() => {
    draw();
    act(() => link.begin(null, 'parent'));
    press(12);
    seen.cleared = 0;
    act(() => link.turn('relate'));
    // What lay over the panes for the other kind, a relation's line among it, is closed once.
    expect(seen.cleared).toBe(1);
    act(() => link.turn('relate'));
    expect(seen.cleared).toBe(1);
    expect([link.kind, link.first(), seen.said.at(-1), seen.started]).toEqual(['relate', null, 'RELATE', [null]]);
    press(12);
    press(2);
    await settle();
    expect(core.order(1)).toEqual([11, 12, 13, 14]);
    act(() => link.turn('parent'));
    expect([link.kind, link.first(), seen.said.at(-1)]).toEqual(['parent', null, 'ON']);
});

it('an Escape in a search\'s field leaves the mode on, where the same one on a card lets go of the child', () => {
    draw();
    act(() => link.begin(12, 'parent', true));
    const field = document.querySelector('input') as HTMLInputElement;
    field.focus();
    escape(field);
    expect([link.on(), link.first()]).toEqual([true, 12]);
    field.blur();
    escape();
    expect(link.on()).toBe(false);
});
