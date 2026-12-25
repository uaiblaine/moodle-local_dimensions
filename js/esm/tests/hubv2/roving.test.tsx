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
import {createTree} from '../../src/hubv2/tree';

const tree = createTree({items: [], total: 0});
const order = navOrder(tree);
const onEnter = jest.fn();
let stop: Roving;

/**
 * A pane of two items, and a button before it.
 *
 * @returns {ReactNode} The pane.
 */
const Pane = (): ReactNode => {
    const container = useRef<HTMLDivElement>(null);
    stop = useRoving({order, tree, selected: null, container, item: '[data-id]', keyOf: (element) => element.dataset.id,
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

beforeEach(() => onEnter.mockClear());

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
