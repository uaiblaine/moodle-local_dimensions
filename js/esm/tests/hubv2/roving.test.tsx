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
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {navOrder} from '../../src/hubv2/keynav';
import {useRoving} from '../../src/hubv2/roving';
import type {Roving} from '../../src/hubv2/roving';
import {createTree, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

const tree = createTree({items: [{id: 1, parentid: 0} as StructureNode, {id: 2, parentid: 0} as StructureNode], total: 2});
const order = navOrder(tree);
const onEnter = jest.fn();
let stop: Roving;
// What is selected, for the next drawing.
let chosen: number | null = null;

/**
 * A pane of two items, and a button before it.
 *
 * @param {object} props The tree it is over.
 * @returns {ReactNode} The pane.
 */
const Pane = ({over = tree}: {over?: Tree}): ReactNode => {
    const container = useRef<HTMLDivElement>(null);
    stop = useRoving({order: over === tree ? order : navOrder(over), tree: over, selected: chosen, container, item: '[data-id]',
        keyOf: (element) => element.dataset.id,
        find: (key) => container.current?.querySelector<HTMLElement>(`[data-id="${key}"]`) ?? null, onEnter});
    return (
        <>
            <button type="button">Before</button>
            <div ref={container} onFocus={stop.onFocus} onBlur={stop.onBlur}>
                <div data-id="f" tabIndex={-1}><button type="button">Inside</button></div>
                <div data-id="c1" tabIndex={-1} />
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
