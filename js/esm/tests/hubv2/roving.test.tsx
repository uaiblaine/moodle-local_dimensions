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
 * Tests for when the keyboard's coming to a pane is told: from outside, and not for a press nor for the pane's own focus.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {navOrder} from '../../src/hubv2/keynav';
import {useRoving} from '../../src/hubv2/roving';
import type {Roving} from '../../src/hubv2/roving';
import {createTree, expandPath, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {treeOf} from './trees';

// How many things the page is busy with.
let mockBusy = 0;
jest.mock('../../src/hubv2/pending', () => ({
    track: (name: string, work: Promise<unknown>) => {
        mockBusy++;
        return work.finally(() => {
            mockBusy--;
        });
    },
}));

const tree = createTree({items: [{id: 1, parentid: 0} as StructureNode, {id: 2, parentid: 0} as StructureNode], total: 2});
const order = navOrder(tree);
const onEnter = jest.fn();
let stop: Roving;
// What is selected, for the next drawing.
let chosen: number | null = null;

/**
 * A pane of two items with a toolbar beside them, and a button before it.
 *
 * @param {object} props The tree it is over.
 * @returns {ReactNode} The pane.
 */
const Pane = ({over = tree}: {over?: Tree}): ReactNode => {
    const container = useRef<HTMLDivElement>(null);
    const walk = useMemo(() => (over === tree ? order : navOrder(over)), [over]);
    stop = useRoving({order: walk, tree: over, selected: chosen, container, item: '[data-id]',
        keyOf: (element) => element.dataset.id,
        find: (key) => container.current?.querySelector<HTMLElement>(`[data-id="${key}"]`) ?? null, onEnter});
    return (
        <>
            <button type="button">Before</button>
            <div ref={container} onFocus={stop.onFocus} onBlur={stop.onBlur}>
                <div data-id="f" tabIndex={-1}><button type="button">Inside</button></div>
                <div data-id="c1" tabIndex={-1} />
                <button type="button" className="tool">Toolbar</button>
            </div>
        </>
    );
};

/**
 * Focus an element, as the keyboard does or as a press does.
 *
 * @param {string} selector The element.
 * @param {boolean} keyboard Whether the browser shows the focus.
 * @returns {void}
 */
const focus = (selector: string, keyboard: boolean): void => {
    const element = document.querySelector<HTMLElement>(selector) as HTMLElement;
    const {matches} = Element.prototype;
    jest.spyOn(element, 'matches').mockImplementation((asked: string) =>
        (asked === ':focus-visible' ? keyboard : matches.call(element, asked)));
    act(() => element.focus());
};

beforeEach(() => {
    onEnter.mockClear();
    chosen = null;
});

describe('the focus that comes to a pane', () => {
    it('is told when the keyboard brings it from outside, and once', () => {
        render(<Pane />);
        focus('[data-id="f"]', true);
        expect(onEnter.mock.calls).toEqual([['f']]);
        focus('[data-id="c1"]', true);
        expect(onEnter).toHaveBeenCalledTimes(1);
        focus('button', true);
        focus('[data-id="c1"]', true);
        expect(onEnter).toHaveBeenCalledTimes(2);
    });

    it('is not told of a press, of a control in an item, nor of the pane\'s own walk', () => {
        render(<Pane />);
        focus('[data-id="f"]', false);
        focus('button', true);
        focus('[data-id="f"] button', true);
        focus('button', true);
        act(() => stop.focusKey('c1'));
        expect(document.activeElement).toHaveAttribute('data-id', 'c1');
        expect(onEnter).not.toHaveBeenCalled();
    });
});

describe('whom the pane gives the focus to', () => {
    it('is told with who had it, through as many as leave, and forgotten once somebody goes anywhere', () => {
        // Each hangs from the one before it, which is who it leaves the focus to.
        const three = expandPath(treeOf({'0': [1], '1': [2], '2': [3]}), [1, 2]);
        const Items = ({over}: {over: Tree}): ReactNode => {
            const container = useRef<HTMLDivElement>(null);
            const walk = useMemo(() => navOrder(over), [over]);
            stop = useRoving({order: walk, tree: over, selected: null, container, item: '[data-id]',
                keyOf: (element) => element.dataset.id,
                find: (key) => container.current?.querySelector<HTMLElement>(`[data-id="${key}"]`) ?? null});
            return (
                <div ref={container} onFocus={stop.onFocus} onBlur={stop.onBlur}>
                    {walk.map(({key}) => <div key={key} data-id={key} tabIndex={-1} />)}
                </div>
            );
        };
        const of = (key: string): HTMLElement => document.querySelector(`[data-id="${key}"]`) as HTMLElement;
        const {rerender} = render(<Items over={three} />);
        const first = of('c3');
        act(() => first.focus());
        expect(stop.handed.current).toBeNull();
        const two = removeNode(three, 3);
        rerender(<Items over={two} />);
        expect(document.activeElement).toBe(of('c2'));
        expect([stop.handed.current?.from === first, stop.handed.current?.to === of('c2')]).toEqual([true, true]);
        rerender(<Items over={removeNode(two, 2)} />);
        expect(document.activeElement).toBe(of('c1'));
        expect([stop.handed.current?.from === first, stop.handed.current?.to === of('c1')]).toEqual([true, true]);
        act(() => stop.focusKey('f'));
        expect(stop.handed.current).toBeNull();
    });
});

describe('an item that is not drawn yet', () => {
    const later = createTree({items: [{id: 1, parentid: 0} as StructureNode, {id: 3, parentid: 0} as StructureNode], total: 2});
    let frames: FrameRequestCallback[] = [];
    beforeEach(() => {
        frames = [];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
    });
    afterEach(() => jest.restoreAllMocks());
    /**
     * Ask for the third, and draw it a frame later.
     *
     * @param {string|null} took The element that took the focus meanwhile.
     * @returns {string|null} What has the focus once it is drawn.
     */
    const asked = (took: string | null): string | null => {
        render(<Pane over={later} />);
        // What had it went with the pane it was in: the focus is on nothing.
        act(() => stop.focusKey('c3'));
        if (took) {
            focus(took, true);
        }
        const item = document.createElement('div');
        item.dataset.id = 'c3';
        item.tabIndex = -1;
        document.querySelector('[data-id="c1"]')?.after(item);
        act(() => frames.splice(0).forEach((frame) => frame(0)));
        const now = document.activeElement as HTMLElement;
        return now.dataset.id ?? now.textContent;
    };

    it('keeps the page busy until it comes, and no longer once another is asked for or the pane is gone', async() => {
        mockBusy = 0;
        const {unmount} = render(<Pane />);
        act(() => stop.focusKey('c3'));
        expect(mockBusy).toBe(1);
        // One that is there has the focus at once, in the place of the one that was waited for.
        act(() => stop.focusKey('c1'));
        await act(async() => undefined);
        expect([mockBusy, document.activeElement?.getAttribute('data-id')]).toEqual([0, 'c1']);
        act(() => stop.focusKey('c3'));
        expect(mockBusy).toBe(1);
        unmount();
        await act(async() => undefined);
        expect(mockBusy).toBe(0);
    });

    it('has the focus as it comes, and not from what took it meanwhile', () => {
        expect(asked(null)).toBe('c3');
        document.body.replaceChildren();
        // A toolbar that opened in the pane, and is no item of it.
        expect(asked('.tool')).toBe('Toolbar');
    });
});

describe('the one stop of a pane', () => {
    let frames: FrameRequestCallback[] = [];
    beforeEach(() => {
        frames = [];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
    });
    afterEach(() => jest.restoreAllMocks());
    const pass = (times: number): void => {
        act(() => frames.splice(0).forEach((frame) => frame(0)));
        if (times > 1) {
            pass(times - 1);
        }
    };

    it('is where the pane is entered while it is asked for one that it has not, and for good once nobody waits for that', () => {
        chosen = 1;
        render(<Pane />);
        act(() => stop.focusKey('c9'));
        expect([stop.active, stop.activeRef.current]).toEqual(['c1', 'c9']);
        pass(40);
        expect([stop.active, stop.activeRef.current]).toEqual(['c1', 'c1']);
        act(() => stop.focusKey('c9'));
        focus('.tool', true);
        pass(1);
        expect(stop.activeRef.current).toBe('c1');
    });

    it('is the one that was asked for where the pane has it, drawn or not', () => {
        chosen = 1;
        render(<Pane />);
        // The second has no element here.
        act(() => stop.focusKey('c2'));
        pass(40);
        expect([stop.active, stop.activeRef.current]).toEqual(['c2', 'c2']);
    });
});

describe('an item of a pane that draws only what is in sight', () => {
    let frames: FrameRequestCallback[] = [];
    // What happened, in its order; what is in sight, and whether the third has a place yet.
    let seen: string[] = [];
    let sight = 'c1';
    let placed = true;

    /**
     * A pane of three items, with the one in sight drawn.
     *
     * @returns {ReactNode} The pane.
     */
    const Culled = (): ReactNode => {
        const container = useRef<HTMLDivElement>(null);
        const three = useMemo(() => createTree({items: [1, 2, 3].map((id) => ({id, parentid: 0}) as StructureNode), total: 3}), []);
        const walk = useMemo(() => navOrder(three), [three]);
        const [, draw] = useState(0);
        stop = useRoving({order: walk, tree: three, selected: null, container, item: '[data-id]',
            keyOf: (element) => element.dataset.id,
            find: (key) => container.current?.querySelector<HTMLElement>(`[data-id="${key}"]`) ?? null,
            beforeFocus: (key, flag) => {
                seen.push(`${flag ? 'to' : 'not to'} ${key}`);
                if (placed && flag) {
                    sight = key;
                    window.setTimeout(() => act(() => draw((now) => now + 1)), 0);
                }
                return placed;
            }});
        return (
            <div ref={container} onFocus={stop.onFocus} onBlur={stop.onBlur}>
                <div key={sight} data-id={sight} tabIndex={-1} onFocus={() => seen.push(`focus ${sight}`)} />
            </div>
        );
    };

    /**
     * Let the pane be drawn, and a frame go by.
     *
     * @returns {void}
     */
    const pass = (): void => {
        jest.runOnlyPendingTimers();
        act(() => frames.splice(0).forEach((frame) => frame(0)));
    };

    beforeEach(() => {
        jest.useFakeTimers();
        [frames, seen, sight, placed] = [[], [], 'c1', true];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
    });
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('that is not made yet is brought into sight, then focused', () => {
        render(<Culled />);
        act(() => stop.focusKey('c3'));
        // Nothing but the pane's going to it has it made, so that comes before it is looked for.
        expect(seen).toEqual(['to c3']);
        pass();
        expect(seen).toEqual(['to c3', 'focus c3']);
        expect(document.activeElement).toHaveAttribute('data-id', 'c3');
    });

    it('that is there is brought into sight and focused at once', () => {
        render(<Culled />);
        act(() => stop.focusKey('c1'));
        expect(seen).toEqual(['to c1', 'focus c1']);
        expect(frames).toEqual([]);
    });

    it('that has no place yet is brought there once it has one, and once', () => {
        placed = false;
        render(<Culled />);
        act(() => stop.focusKey('c3'));
        pass();
        expect(seen).toEqual(['to c3', 'to c3']);
        placed = true;
        pass();
        pass();
        expect(seen).toEqual(['to c3', 'to c3', 'to c3', 'focus c3']);
    });

    it('is brought nowhere for who asks that the map stays', () => {
        render(<Culled />);
        act(() => stop.focusKey('c1', false));
        expect(seen).toEqual(['not to c1', 'focus c1']);
    });
});

describe('a pane told where it is entered', () => {
    it('is entered there and not at the selection as the tree changes, until the focus comes or something is selected', () => {
        chosen = 2;
        const {rerender} = render(<Pane />);
        expect(stop.active).toBe('c2');
        act(() => stop.standAt('c1'));
        expect(stop.active).toBe('c1');
        const less = removeNode(tree, 2);
        rerender(<Pane over={less} />);
        expect([stop.active, stop.activeRef.current]).toEqual(['c1', 'c1']);
        // The focus has been there: what is entered next is the selection again.
        focus('[data-id="c1"]', true);
        focus('button', true);
        rerender(<Pane over={tree} />);
        expect(stop.active).toBe('c2');
        act(() => stop.standAt('f'));
        chosen = 1;
        rerender(<Pane over={tree} />);
        expect(stop.active).toBe('c1');
    });

    it('stays where it is while it has the focus', () => {
        render(<Pane />);
        focus('[data-id="f"]', true);
        act(() => stop.standAt('c1'));
        expect(stop.active).toBe('f');
    });
});
