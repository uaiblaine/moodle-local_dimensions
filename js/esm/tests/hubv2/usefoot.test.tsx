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
 * Tests for the room the message about a move leaves under the tree: given at once, taken back only where nobody stands in it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useFoot} from '../../src/hubv2/usefoot';

/** The list's own rows are 400 pixels tall, in a list of 100. */
const CONTENT = 400;
const SEEN = 100;

let list: HTMLUListElement;
let foot: {current: number};

/**
 * Draw the hook over a list whose height follows the room.
 *
 * @param {number} covered How much is covered at first.
 * @returns {Function} Draws it again with another number.
 */
const draw = (covered: number): ((next: number) => void) => {
    list = document.createElement('ul');
    list.style.overflowY = 'auto';
    document.body.append(list);
    foot = {current: covered};
    Object.defineProperties(list, {
        clientHeight: {get: () => SEEN},
        scrollHeight: {get: () => CONTENT + foot.current},
    });
    const ref = {current: list};
    const {result, rerender} = renderHook(({now}) => {
        foot.current = useFoot(ref, now);
        return foot.current;
    }, {initialProps: {now: covered}});
    expect(result.current).toBe(covered);
    return (next) => rerender({now: next});
};

/**
 * Scroll the list.
 *
 * @param {number} top Where to.
 * @returns {void}
 */
const scroll = (top: number): void => act(() => {
    list.scrollTop = top;
    list.dispatchEvent(new Event('scroll'));
});

describe('the room under the tree', () => {
    afterEach(() => document.body.replaceChildren());

    it('is there at once, and goes at once when the list is above it', () => {
        const again = draw(0);
        again(56);
        expect(foot.current).toBe(56);
        again(0);
        expect(foot.current).toBe(0);
    });

    it('stays while the list is scrolled to its end, or another row would come under the pointer', () => {
        const again = draw(56);
        list.scrollTop = CONTENT + 56 - SEEN;
        again(0);
        expect(foot.current).toBe(56);
        // What was scrolled past is taken back, and no more.
        scroll(CONTENT + 56 - SEEN - 20);
        expect(foot.current).toBe(36);
        scroll(0);
        expect(foot.current).toBe(0);
    });

    it('goes where the page scrolls only once the list ends below the window, or what follows it would move', () => {
        const again = draw(56);
        // The list is as tall as its rows, and the page has more after it.
        list.style.overflowY = 'visible';
        const page = {scrollHeight: 2000, clientHeight: window.innerHeight, scrollTop: 0};
        Object.defineProperty(document, 'scrollingElement', {value: page, configurable: true});
        let top = window.innerHeight - 100 - 56;
        list.getBoundingClientRect = () => ({bottom: top + foot.current}) as DOMRect;
        again(0);
        expect(foot.current).toBe(56);
        /**
         * Scroll the page until the list ends at a height.
         *
         * @param {number} to The height.
         * @returns {void}
         */
        const scrollTo = (to: number): void => act(() => {
            top = to - foot.current;
            document.dispatchEvent(new Event('scroll'));
        });
        // Above the window, what is taken would pull up what is in it.
        scrollTo(-200);
        expect(foot.current).toBe(56);
        scrollTo(window.innerHeight + 20);
        expect(foot.current).toBe(36);
        scrollTo(window.innerHeight + 300);
        expect(foot.current).toBe(0);
        Reflect.deleteProperty(document, 'scrollingElement');
    });

    it('goes in one step where the list ends a little below the window whatever it is given, as beside the map', () => {
        const again = draw(114);
        list.style.overflowY = 'visible';
        list.getBoundingClientRect = () => ({bottom: window.innerHeight + 1}) as DOMRect;
        // The control is a list as tall as its rows, which the tests over this one have.
        expect(() => again(0)).not.toThrow();
        expect(foot.current).toBe(113);
    });

    it('grows with a taller message, and shrinks no further than one that is shorter', () => {
        const again = draw(56);
        again(90);
        expect(foot.current).toBe(90);
        again(56);
        expect(foot.current).toBe(56);
    });
});
