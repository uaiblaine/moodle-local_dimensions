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
 * Tests for the drag of the outline's rows: what never starts one, each beside the same press without the obstacle; what a
 * release means; what ends one without a word; what rests and edges do.
 *
 * jsdom has no layout and drops what a pointer event carries: the list and its rows are given boxes here, 36 pixels a row from
 * the top left corner of the window, and the events are mouse events of the pointer's types.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef} from 'react';
import {DWELL_MS, EDGE_EVERY, EDGE_PULL, EDGE_STEP, EDGE_WAIT} from '../../src/hubv2/droptarget';
import {outlineRows} from '../../src/hubv2/outlinerows';
import {ROOT, createTree, insertChildren, removeNode, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {QUICK, useTreeDrag} from '../../src/hubv2/usetreedrag';
import type {Bar, DragHost, TreeDrag} from '../../src/hubv2/usetreedrag';

const HEIGHT = 36;
const WIDTH = 360;

/**
 * A competency.
 *
 * @param {number} id The id.
 * @param {number} parentid Its parent.
 * @param {boolean} haschildren Whether it has children.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number, haschildren = false): StructureNode =>
    ({id, parentid, shortname: `C${id}`, idnumber: '', haschildren, canmanage: true} as StructureNode);

/**
 * A framework: 1 open with 11 and 12, 2 closed and never read, 3; the rows are f, c1, c11, c12, c2, c3.
 *
 * @returns {object} The tree.
 */
const sample = (): Tree => setExpanded(insertChildren(
    createTree({items: [node(1, ROOT, true), node(2, ROOT, true), node(3, ROOT)], total: 3}),
    1, {items: [node(11, 1), node(12, 1)], total: 2}
), 1, true);

let bar: Bar | null;
let drag: TreeDrag;
let clicks: number;
// How far the rows went by.
let scrolled: number;
const calls = {drop: jest.fn(), select: jest.fn(), open: jest.fn(), more: jest.fn(), began: jest.fn(), ended: jest.fn(),
    cancelled: jest.fn()};

/**
 * Give an element a box as wide as the list.
 *
 * @param {number} top Its top.
 * @param {number} height Its height.
 * @returns {Function} What takes the element, a ref.
 */
const boxed = (top: number, height: number) => (element: HTMLElement | null): void => {
    if (element) {
        element.getBoundingClientRect = () => ({left: 0, right: WIDTH, width: WIDTH, top, height, bottom: top + height}) as DOMRect;
    }
};

/**
 * The outline as the hook needs it.
 *
 * @param {object} props The tree, the direction of the text and whether a move is out.
 * @returns {object} The list and what follows the pointer.
 */
const Fixture = ({tree, rtl, working}: {tree: Tree, rtl: boolean, working: boolean}) => {
    const list = useRef<HTMLUListElement>(null);
    const ghost = useRef<HTMLDivElement>(null);
    const host = useRef<DragHost | null>(null);
    const rows = outlineRows(tree, 'F');
    drag = useTreeDrag(list, ghost, host, rows, working);
    host.current = {rows, tree, rtl, bar: () => bar, ...calls};
    return (
        <>
            <ul onClick={() => clicks++} ref={(element) => {
                list.current = element;
                boxed(0, HEIGHT * 8)(element);
            }}>
                {rows.map((row, index) => (
                    <li key={row.key} data-key={row.key} ref={boxed(index * HEIGHT - scrolled, HEIGHT)}
                        onPointerDown={(event) => drag.press(row.id, event)}>
                        <button type="button">+</button><span>{row.name}</span>
                    </li>
                ))}
            </ul>
            <div ref={ghost} />
        </>
    );
};

/**
 * Draw it.
 *
 * @param {object} options The direction of the text, and whether a move is out.
 * @returns {object} What draws it again with another tree, and with no move out.
 */
const draw = (options: {rtl?: boolean, working?: boolean} = {}) => {
    const {rtl = false, working = false} = options;
    const {rerender, unmount} = render(<Fixture tree={sample()} rtl={rtl} working={working} />);
    return {
        again: (tree: Tree) => rerender(<Fixture tree={tree} rtl={rtl} working={working} />),
        rest: () => rerender(<Fixture tree={sample()} rtl={rtl} working={false} />),
        unmount,
    };
};

/**
 * Let the list scroll.
 *
 * @returns {object} What each step is told to.
 */
const scrolls = (): jest.Mock => {
    const list = document.querySelector('ul') as HTMLUListElement;
    list.style.overflowY = 'auto';
    Object.defineProperty(list, 'scrollHeight', {value: 900});
    Object.defineProperty(list, 'clientHeight', {value: HEIGHT * 8});
    const steps = jest.fn();
    list.scrollBy = steps;
    return steps;
};

/**
 * A row's name.
 *
 * @param {string} key The row.
 * @returns {Element} Its element.
 */
const row = (key: string): Element => document.querySelector(`[data-key="${key}"] span`) as Element;

/**
 * Send a pointer event at a moment.
 *
 * @param {string} type Its type.
 * @param {Element} target Where.
 * @param {object} given The coordinates and the rest.
 * @returns {object} The event.
 */
const send = (type: string, target: Element, given: Record<string, unknown> = {}): Event => {
    const {pointerType = 'mouse', pointerId = 1, ...init} = given;
    const event = new MouseEvent(type, {bubbles: true, cancelable: true, button: 0, buttons: 1, ...init});
    Object.defineProperties(event, {
        pointerType: {value: pointerType}, pointerId: {value: pointerId},
        // The clock the browser gives an event, without the fraction the fake one adds up.
        timeStamp: {value: Math.round(performance.now())},
    });
    act(() => {
        target.dispatchEvent(event);
    });
    return event;
};

/**
 * The middle of a row, or another part of it.
 *
 * @param {number} index The row's index.
 * @param {number} ratio How far down it.
 * @returns {object} The coordinates.
 */
const on = (index: number, ratio = 0.5) => ({clientX: 150, clientY: HEIGHT * (index + ratio)});

/**
 * Let time pass.
 *
 * @param {number} time How long, in milliseconds.
 * @returns {void}
 */
const pass = (time: number): void => act(() => {
    jest.advanceTimersByTime(time);
});

/**
 * Press on a competency's row and pull it, long enough for a drag.
 *
 * @param {string} key The row.
 * @param {number} index Its index.
 * @param {object} given What the press carries.
 * @param {Element|null} target Where on the row, its name by default.
 * @returns {void}
 */
const pull = (key: string, index: number, given: Record<string, unknown> = {}, target: Element | null = null): void => {
    send('pointerdown', target ?? row(key), {...on(index), ...given});
    send('pointermove', document.body, {...on(index), clientX: 156, ...given});
    pass(QUICK);
};

/**
 * Let the button go.
 *
 * @param {object} where The coordinates.
 * @returns {void}
 */
const release = (where: object): void => {
    send('pointerup', document.body, {...where, buttons: 0});
    // The browser's click goes to what both ends of the press share.
    act(() => {
        document.querySelector('ul')?.dispatchEvent(new MouseEvent('click', {bubbles: true}));
    });
};

beforeEach(() => {
    jest.useFakeTimers();
    // React takes a timeStamp of 0 for none.
    jest.advanceTimersByTime(1000);
    bar = null;
    clicks = 0;
    scrolled = 0;
    Object.values(calls).forEach((call) => call.mockReset());
    // No scroll bar anywhere, and a window that ends well below the list.
    window.innerHeight = 1000;
});

afterEach(() => {
    // What swallows the click of a drag stays on the document until its timer runs.
    pass(1);
    jest.useRealTimers();
});

describe('a press that is no drag', () => {
    const refused: [string, () => void][] = [
        ['a finger', () => pull('c11', 2, {pointerType: 'touch'})],
        ['a pen', () => pull('c11', 2, {pointerType: 'pen'})],
        ['another button', () => pull('c11', 2, {button: 2})],
        ['Ctrl held', () => pull('c11', 2, {ctrlKey: true})],
        ['Cmd held', () => pull('c11', 2, {metaKey: true})],
        ['Shift held', () => pull('c11', 2, {shiftKey: true})],
        ['Alt held', () => pull('c11', 2, {altKey: true})],
        ['a control of the row\'s', () => pull('c11', 2, {}, document.querySelector('[data-key="c11"] button'))],
        ['no right, an open layer or a press that links two', () => {
            bar = 'silent';
            pull('c11', 2);
        }],
    ];
    it.each(refused)('is one with %s', (what, press) => {
        draw();
        press();
        send('pointermove', document.body, on(4));
        expect(drag.dragged).toBeNull();
        expect(drag.barred).toBeNull();
        release(on(4));
        expect(calls.drop).not.toHaveBeenCalled();
        // Its click is the browser's, and reaches the row.
        expect(clicks).toBe(1);
        // Control: the same press without the obstacle.
        bar = null;
        pull('c11', 2);
        send('pointermove', document.body, on(4));
        release(on(4));
        expect(calls.drop).toHaveBeenCalledWith(11, {parent: 2, position: 'last', after: null, before: null});
        expect(clicks).toBe(1);
    });

    it('is one when it is what closed the layer that was open', () => {
        draw();
        bar = 'silent';
        send('pointerdown', row('c11'), on(2));
        bar = null;
        send('pointermove', document.body, on(4));
        pass(QUICK);
        expect(drag.dragged).toBeNull();
    });

    it('is one within a hand\'s tremble, however long it is held', () => {
        draw();
        send('pointerdown', row('c11'), on(2));
        send('pointermove', document.body, {...on(2), clientX: 155});
        pass(2000);
        expect(drag.dragged).toBeNull();
        // Control: a pixel further.
        send('pointermove', document.body, {...on(2), clientX: 156});
        expect(drag.dragged?.id).toBe(11);
    });

    it('is a click on the row pressed when it is let go at once, however far it went', () => {
        draw();
        send('pointerdown', row('c11'), on(2));
        pass(QUICK - 1);
        send('pointermove', document.body, on(4));
        expect(drag.dragged).toBeNull();
        release(on(4));
        expect(calls.drop).not.toHaveBeenCalled();
        expect(calls.select).toHaveBeenCalledWith(11);
        // The browser's own click, on whatever both ends share, is not heard too.
        expect(clicks).toBe(0);
        pass(1000);
        expect(drag.dragged).toBeNull();
    });

    it.each(['picks', 'moves'] as const)('says why when it cannot be, and is still a click (%s)', (why) => {
        draw();
        bar = why;
        pull('c11', 2);
        expect(drag.barred).toBe(why);
        expect(drag.dragged).toBeNull();
        expect(calls.began).not.toHaveBeenCalled();
        send('pointermove', document.body, on(4));
        release(on(4));
        expect(drag.barred).toBeNull();
        expect(calls.drop).not.toHaveBeenCalled();
        expect(clicks).toBe(1);
    });
});

describe('a row held while a move is out', () => {
    it('is dragged from where the pointer is once that move has ended', () => {
        const {rest} = draw({working: true});
        bar = 'moves';
        pull('c11', 2);
        send('pointermove', document.body, on(4));
        expect([drag.barred, drag.dragged]).toEqual(['moves', null]);
        bar = null;
        rest();
        expect(drag.barred).toBeNull();
        expect(drag.dragged).toMatchObject({id: 11, target: {kind: 'place', place: {parent: 2}}});
        expect(calls.began).toHaveBeenCalledWith(11);
        // Gone on with, away and back.
        pass(QUICK + 1);
        send('pointermove', document.body, on(3));
        send('pointermove', document.body, on(4));
        release(on(4));
        expect(calls.drop).toHaveBeenCalledWith(11, {parent: 2, position: 'last', after: null, before: null});
    });

    /**
     * Hold a row over another branch while a move is out, and let that move end.
     *
     * @returns {object} What draws the outline again.
     */
    const wake = () => {
        const drawn = draw({working: true});
        bar = 'moves';
        pull('c11', 2);
        send('pointermove', document.body, on(4));
        bar = null;
        drawn.rest();
        expect(drag.dragged?.target.kind).toBe('place');
        return drawn;
    };

    const unmeant: [string, () => void, object][] = [
        ['at once', () => undefined, on(4)],
        ['long after, from a hand that did not go on', () => pass(QUICK * 5), {...on(4), clientX: 155}],
        ['at once, from one that did', () => send('pointermove', document.body, on(5)), on(5)],
    ];
    it.each(unmeant)('is dropped nowhere, and selects nothing, when it is let go %s', (when, before, where) => {
        wake();
        before();
        release(where);
        expect(drag.dragged).toBeNull();
        expect(calls.drop).not.toHaveBeenCalled();
        expect(calls.select).not.toHaveBeenCalled();
        expect(clicks).toBe(0);
        // Control: the next drag is one like any other.
        pass(1);
        pull('c11', 2);
        release(on(4));
        expect(calls.drop).toHaveBeenCalledTimes(1);
    });

    it('is dropped nowhere by a hand that stayed while the rows went by under it', () => {
        const {again} = wake();
        scrolled = HEIGHT;
        again(setExpanded(insertChildren(sample(), 2, {items: [node(21, 2)], total: 1}), 2, true));
        expect(drag.dragged?.target).toMatchObject({kind: 'place', place: {parent: 21}});
        pass(QUICK * 2);
        release(on(4));
        expect(calls.drop).not.toHaveBeenCalled();
    });

    it.each(['moves', 'picks'] as const)('is given up by Escape, with no word and no click (%s)', (why) => {
        const {rest} = draw({working: true});
        const heard = jest.fn();
        document.addEventListener('keydown', heard);
        bar = why;
        pull('c11', 2);
        send('pointermove', document.body, on(4));
        act(() => {
            row('c11').dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
        });
        expect(drag.barred).toBeNull();
        expect(calls.cancelled).not.toHaveBeenCalled();
        // What is picked is still for the workspace to clear.
        expect(heard).toHaveBeenCalledTimes(why === 'picks' ? 1 : 0);
        document.removeEventListener('keydown', heard);
        bar = null;
        rest();
        send('pointermove', document.body, on(5));
        expect(drag.dragged).toBeNull();
        pass(QUICK);
        release(on(5));
        expect(calls.drop).not.toHaveBeenCalled();
        expect(clicks).toBe(0);
    });

    it('is not when the button is up, nor when that move ended in a question', () => {
        const {rest, unmount} = draw({working: true});
        bar = 'moves';
        pull('c11', 2);
        release(on(2));
        bar = null;
        rest();
        expect(drag.dragged).toBeNull();
        unmount();
        const second = draw({working: true});
        bar = 'moves';
        pull('c11', 2);
        bar = 'silent';
        second.rest();
        expect([drag.barred, drag.dragged]).toEqual([null, null]);
        bar = null;
        send('pointermove', document.body, on(4));
        expect(drag.dragged).toBeNull();
    });
});

describe('a release', () => {
    it('asks for the place it is over, worked out from the release itself', () => {
        draw();
        pull('c11', 2);
        expect(calls.began).toHaveBeenCalledWith(11);
        expect(drag.active()).toBe(true);
        release(on(5, 0.1));
        expect(calls.drop).toHaveBeenCalledWith(11, {parent: ROOT, position: 2, after: 2, before: 3});
        expect(calls.select).not.toHaveBeenCalled();
        expect(calls.ended).toHaveBeenCalledTimes(1);
        expect(drag.active()).toBe(false);
        expect(drag.dragged).toBeNull();
        expect(clicks).toBe(0);
        // The next click is one again.
        pass(1);
        release(on(1));
        expect(clicks).toBe(1);
    });

    it('selects the row where it already is, on itself and on its neighbour\'s near edge', () => {
        draw();
        pull('c11', 2);
        release(on(2));
        pull('c11', 2);
        release(on(3, 0.1));
        expect(calls.select.mock.calls).toEqual([[11], [11]]);
        expect(calls.drop).not.toHaveBeenCalled();
        // Control: the neighbour's far edge is another place.
        pull('c11', 2);
        release(on(3, 0.9));
        expect(calls.drop).toHaveBeenCalledWith(11, {parent: 1, position: 1, after: 12, before: null});
    });

    it('asks for nothing inside the competency itself, nor outside the list', () => {
        draw();
        pull('c1', 1);
        send('pointermove', document.body, on(2));
        expect(drag.dragged?.target).toEqual({kind: 'refused'});
        release(on(2));
        pull('c11', 2);
        send('pointermove', document.body, {...on(4), clientX: WIDTH + 1});
        expect(drag.dragged?.target).toEqual({kind: 'none'});
        release({...on(4), clientX: WIDTH + 1});
        expect(calls.drop).not.toHaveBeenCalled();
        expect(calls.select).not.toHaveBeenCalled();
    });

    it('climbs towards the start of the text, whichever side that is', () => {
        const {unmount} = draw();
        pull('c11', 2);
        send('pointermove', document.body, on(3, 0.9));
        send('pointermove', document.body, {...on(3, 0.9), clientX: 134});
        expect(drag.dragged?.target).toMatchObject({kind: 'place', place: {parent: ROOT, after: 1}});
        release({...on(3, 0.9), clientX: 134});
        unmount();
        draw({rtl: true});
        pull('c11', 2);
        send('pointermove', document.body, on(3, 0.9));
        send('pointermove', document.body, {...on(3, 0.9), clientX: 134});
        expect(drag.dragged?.target).toMatchObject({kind: 'place', place: {parent: 1, after: 12}});
        send('pointermove', document.body, {...on(3, 0.9), clientX: 166});
        expect(drag.dragged?.target).toMatchObject({kind: 'place', place: {parent: ROOT, after: 1}});
    });
});

describe('a drag given up', () => {
    /**
     * Over another competency, with the button still down.
     *
     * @returns {void}
     */
    const over = (): void => {
        pull('c11', 2);
        send('pointermove', document.body, on(4));
        expect(drag.dragged?.target.kind).toBe('place');
    };
    const ends: [string, () => void][] = [
        ['the browser cancels the pointer', () => send('pointercancel', document.body)],
        ['something else takes the pointer', () => send('lostpointercapture', document.body)],
        ['the button came up outside the window', () => send('pointermove', document.body, {...on(4), buttons: 0})],
        ['a second button is pressed', () => send('pointermove', document.body, {...on(4), buttons: 3})],
    ];
    it.each(ends)('moves and says nothing when %s', (what, end) => {
        draw();
        over();
        end();
        expect(drag.dragged).toBeNull();
        expect(calls.ended).toHaveBeenCalledTimes(1);
        send('pointerup', document.body, {...on(4), buttons: 0});
        expect(calls.drop).not.toHaveBeenCalled();
        expect(calls.select).not.toHaveBeenCalled();
        expect(calls.cancelled).not.toHaveBeenCalled();
    });

    it('lets the release of the first button after a second one be no click', () => {
        draw();
        over();
        send('pointermove', document.body, {...on(4), buttons: 3});
        send('pointermove', document.body, on(4));
        expect(drag.dragged).toBeNull();
        release(on(4));
        expect(clicks).toBe(0);
    });

    it('is told on Escape, which nobody else hears, and its release is no click', () => {
        draw();
        const heard = jest.fn();
        document.addEventListener('keydown', heard);
        /**
         * Press a key on a row.
         *
         * @param {string} key The key.
         * @returns {object} The event.
         */
        const press = (key: string): KeyboardEvent => {
            const event = new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
            act(() => {
                row('c11').dispatchEvent(event);
            });
            return event;
        };
        over();
        expect(press('ArrowDown').defaultPrevented).toBe(true);
        expect(press('Escape').defaultPrevented).toBe(true);
        expect(heard).not.toHaveBeenCalled();
        expect(calls.cancelled).toHaveBeenCalledTimes(1);
        expect(drag.dragged).toBeNull();
        send('pointermove', document.body, on(5));
        expect(drag.dragged).toBeNull();
        release(on(5));
        expect(clicks).toBe(0);
        expect(calls.drop).not.toHaveBeenCalled();
        // Control: with the drag over the keys are the tree's.
        expect(press('Escape').defaultPrevented).toBe(false);
        expect(heard).toHaveBeenCalledTimes(1);
        document.removeEventListener('keydown', heard);
    });

    it('is over when its competency leaves the tree, and not when another does', () => {
        const {again} = draw();
        over();
        again(removeNode(sample(), 3));
        expect(drag.dragged?.id).toBe(11);
        again(removeNode(sample(), 11));
        expect(drag.dragged).toBeNull();
        release(on(4));
        expect(calls.drop).not.toHaveBeenCalled();
    });

    it('leaves nothing behind when the workspace goes', () => {
        const {unmount} = draw();
        over();
        unmount();
        pass(DWELL_MS);
        send('pointerup', document.body, {...on(4), buttons: 0});
        expect(calls.drop).not.toHaveBeenCalled();
        expect(calls.open).not.toHaveBeenCalled();
    });
});

describe('a pointer that rests', () => {
    it('opens a closed branch, once, and not from its edge', () => {
        draw();
        pull('c11', 2);
        send('pointermove', document.body, on(4, 0.9));
        pass(DWELL_MS);
        expect(calls.open).not.toHaveBeenCalled();
        send('pointermove', document.body, on(4));
        pass(DWELL_MS - 1);
        send('pointermove', document.body, {...on(4), clientX: 170});
        expect(calls.open).not.toHaveBeenCalled();
        pass(1);
        expect(calls.open).toHaveBeenCalledWith(2);
        pass(DWELL_MS * 3);
        expect(calls.open).toHaveBeenCalledTimes(1);
    });

    it('sees what opened under it', () => {
        const {again} = draw();
        pull('c11', 2);
        send('pointermove', document.body, on(5));
        expect(drag.dragged?.target).toMatchObject({place: {parent: 3}});
        again(setExpanded(insertChildren(sample(), 2, {items: [node(21, 2)], total: 1}), 2, true));
        expect(drag.dragged?.target).toMatchObject({place: {parent: 21}});
    });

    it('scrolls what scrolls near an edge, and stops away from it', () => {
        draw();
        const steps = scrolls();
        pull('c11', 2);
        send('pointermove', document.body, {clientX: 150, clientY: HEIGHT * 8 + 40});
        pass(EDGE_WAIT - 1);
        expect(steps).not.toHaveBeenCalled();
        pass(1 + EDGE_EVERY * 2);
        expect(steps.mock.calls).toEqual(Array(3).fill([{top: EDGE_STEP, behavior: 'instant'}]));
        send('pointermove', document.body, on(4));
        pass(EDGE_WAIT * 2);
        expect(steps).toHaveBeenCalledTimes(3);
        // Beside the list there is nothing to reach by scrolling.
        send('pointermove', document.body, {clientX: WIDTH + 20, clientY: HEIGHT * 8});
        pass(EDGE_WAIT * 2);
        expect(steps).toHaveBeenCalledTimes(3);
    });

    it('scrolls nothing under a press near the edge that trembles, which selects its row', () => {
        draw();
        const steps = scrolls();
        const foot = HEIGHT * 8;
        // The last row in sight, 14 pixels above the list's foot.
        boxed(foot - HEIGHT, HEIGHT)(document.querySelector('[data-key="c3"]'));
        send('pointerdown', row('c3'), {clientX: 150, clientY: foot - 14});
        send('pointermove', document.body, {clientX: 156, clientY: foot - 12});
        pass(QUICK);
        expect(drag.dragged).toEqual({id: 3, target: {kind: 'same'}});
        pass(700);
        expect(steps).not.toHaveBeenCalled();
        release({clientX: 156, clientY: foot - 12});
        expect(calls.select).toHaveBeenCalledWith(3);
        expect(calls.drop).not.toHaveBeenCalled();
        // Control: the same press pulled towards the edge.
        pass(1);
        send('pointerdown', row('c3'), {clientX: 150, clientY: foot - 14});
        send('pointermove', document.body, {clientX: 156, clientY: foot - 14 + EDGE_PULL});
        pass(QUICK + EDGE_WAIT);
        expect(steps).toHaveBeenCalled();
    });

    it.each([
        ['foot', HEIGHT * 8 - 34, 6],
        ['head', 34, -6],
    ])('scrolls nothing under a press just beside the zone of the %s that trembles into it, which selects its row', (
        edge, y, tremble
    ) => {
        // The last of the six rows, pressed at its middle.
        scrolled = HEIGHT * 5.5 - y;
        draw();
        const steps = scrolls();
        send('pointerdown', row('c3'), {clientX: 150, clientY: y});
        send('pointermove', document.body, {clientX: 150, clientY: y + tremble});
        pass(QUICK + 700);
        expect(steps).not.toHaveBeenCalled();
        release({clientX: 150, clientY: y + tremble});
        expect(calls.select).toHaveBeenCalledWith(3);
        expect(calls.drop).not.toHaveBeenCalled();
        // Control: the same press pulled as far as that means it.
        pass(1);
        send('pointerdown', row('c3'), {clientX: 150, clientY: y});
        send('pointermove', document.body, {clientX: 150, clientY: y + Math.sign(tremble) * EDGE_PULL});
        pass(QUICK + EDGE_WAIT);
        expect(steps).toHaveBeenCalledWith({top: Math.sign(tremble) * EDGE_STEP, behavior: 'instant'});
    });

    it.each([
        ['let go', () => send('pointerup', document.body, {clientX: 150, clientY: HEIGHT * 8, buttons: 0})],
        ['given up by Escape', () => act(() => {
            document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
        })],
    ])('leaves nothing scrolling nor drawn after a drag %s at the edge, and lets go of the pointer', (how, end) => {
        draw();
        const steps = scrolls();
        const list = document.querySelector('ul') as HTMLUListElement;
        const held = new Set<number>();
        list.setPointerCapture = (id) => held.add(id);
        list.hasPointerCapture = (id) => held.has(id);
        list.releasePointerCapture = (id) => held.delete(id);
        pull('c11', 2);
        expect([...held]).toEqual([1]);
        send('pointermove', document.body, {clientX: 150, clientY: HEIGHT * 8});
        pass(EDGE_WAIT);
        expect(steps).toHaveBeenCalledTimes(1);
        end();
        expect([...held]).toEqual([]);
        pass(EDGE_EVERY * 5);
        expect(steps).toHaveBeenCalledTimes(1);
        expect(drag.dragged).toBeNull();
    });

    it('scrolls the page where the list does not scroll', () => {
        draw();
        const page = document.createElement('div');
        Object.defineProperty(document, 'scrollingElement', {value: page, configurable: true});
        const steps = jest.fn();
        page.scrollBy = steps;
        window.innerHeight = HEIGHT * 6;
        pull('c11', 2);
        send('pointermove', document.body, on(5));
        pass(EDGE_WAIT);
        expect(steps).toHaveBeenCalledWith({top: EDGE_STEP, behavior: 'instant'});
        Reflect.deleteProperty(document, 'scrollingElement');
    });
});
