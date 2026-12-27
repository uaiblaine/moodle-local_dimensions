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
 * Tests for the room the page's own floating buttons take at a narrow workspace's end: whose they are does not matter, what is no
 * button does, and one that comes as the page is scrolled is seen, and keeps its room.
 *
 * jsdom lays nothing out, so what floats is lent a box here, and what lies at a point is found among those.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {REST, floatsRoom, useFloats} from '../../src/hubv2/usefloats';

/** A phone's window, and the workspace in it. */
const [WIDE, TALL] = [390, 700];
const WORKSPACE = {left: 8, right: 382, top: 0, bottom: TALL};

type Lent = {left: number, right: number, top: number, bottom: number};
let boxes = new Map<Element, Lent>();
const real = {inner: window.innerHeight};

/**
 * Lend an element a box.
 *
 * @param {string} selector The element.
 * @param {object} box Its box.
 * @returns {void}
 */
const lend = (selector: string, box: Lent): void => {
    const element = document.querySelector(selector) as HTMLElement;
    boxes.set(element, box);
    element.getBoundingClientRect = () => box as DOMRect;
    Object.defineProperty(element, 'offsetWidth', {configurable: true, value: box.right - box.left});
};
const workspace = (): HTMLElement => document.querySelector('#workspace') as HTMLElement;

/**
 * Draw the page, with what is fixed to the window in it.
 *
 * @param {string} floating What floats, as the page has it.
 * @returns {void}
 */
const page = (floating: string): void => {
    document.body.innerHTML = `<div id="page"><div id="workspace"><button id="own"></button></div>${floating}</div>`;
    boxes = new Map();
    lend('#workspace', WORKSPACE);
};

/** The way back to the top as Boost Union draws it, in a box of its own; and Moodle's button for the blocks. */
const TOP = '<div id="float" style="position: fixed"><button id="top"><i></i></button></div>';
const BLOCKS = '<div id="toggles"><div id="float" style="position: fixed"><button id="blocks"></button></div></div>';

/**
 * Lend the way back to the top its place, or hide it.
 *
 * @param {boolean} there Whether it is drawn.
 * @returns {void}
 */
const top = (there: boolean = true): void => {
    const box = there ? {left: 326, right: 358, top: 636, bottom: 668} : {left: 358, right: 358, top: 668, bottom: 668};
    ['#float', '#top'].forEach((name) => lend(name, box));
};

beforeEach(() => {
    window.innerHeight = TALL;
    document.elementFromPoint = (x, y) => [...boxes].reverse()
        .find(([, box]) => x >= box.left && x < box.right && y >= box.top && y < box.bottom)?.[0] ?? null;
});
afterEach(() => {
    window.innerHeight = real.inner;
    Reflect.deleteProperty(document, 'elementFromPoint');
});

describe('the room of what floats at the end', () => {
    it('is that of the button farthest in, with a little beside it, whoever drew it', () => {
        page(TOP);
        top();
        expect(floatsRoom(workspace(), false)).toBe(382 - 326 + 8);
        page(BLOCKS);
        lend('#float', {left: 318, right: 390, top: 581, bottom: 621});
        lend('#blocks', {left: 334, right: 374, top: 581, bottom: 621});
        expect(floatsRoom(workspace(), false)).toBe(382 - 334 + 8);
    });

    it('is at the other end of a page written right to left', () => {
        page(TOP);
        ['#float', '#top'].forEach((name) => lend(name, {left: WIDE - 358, right: WIDE - 326, top: 636, bottom: 668}));
        expect(floatsRoom(workspace(), true)).toBe(382 - 326 + 8);
        expect(floatsRoom(workspace(), false)).toBe(0);
    });

    it('is none for a page that floats nothing, for a browser that does not say, and for what is no button there', () => {
        page('');
        expect(floatsRoom(workspace(), false)).toBe(0);
        // The workspace's own, one that scrolls with the page, a bar over the whole foot, and words.
        lend('#own', {left: 330, right: 374, top: 630, bottom: 674});
        expect(floatsRoom(workspace(), false)).toBe(0);
        page('<button id="top"></button>');
        lend('#top', {left: 326, right: 358, top: 636, bottom: 668});
        expect(floatsRoom(workspace(), false)).toBe(0);
        page(TOP);
        lend('#float', {left: 0, right: WIDE, top: 620, bottom: TALL});
        lend('#top', {left: 326, right: 358, top: 636, bottom: 668});
        expect(floatsRoom(workspace(), false)).toBe(0);
        page('<div id="float" style="position: fixed"></div>');
        lend('#float', {left: 326, right: 358, top: 636, bottom: 668});
        expect(floatsRoom(workspace(), false)).toBe(0);
        page(TOP);
        top();
        Reflect.deleteProperty(document, 'elementFromPoint');
        expect(floatsRoom(workspace(), false)).toBe(0);
    });
});

describe('the room it is given', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        page(TOP);
        top(false);
    });
    afterEach(() => {
        jest.useRealTimers();
    });

    /**
     * Scroll the page, and let it rest.
     *
     * @param {number} time For how long, in milliseconds.
     * @returns {void}
     */
    const scrolled = (time: number = REST): void => {
        act(() => {
            window.dispatchEvent(new Event('scroll'));
            jest.advanceTimersByTime(time);
        });
    };
    const drawn = (first: {stacked: boolean, width: number}) => renderHook(({stacked, width}) =>
        useFloats({current: workspace()}, stacked, width, false), {initialProps: first});

    it('comes with a button that comes as the page is scrolled, once that rests, and stays when it goes', () => {
        const {result, rerender} = drawn({stacked: true, width: 374});
        // Long after the page was drawn.
        act(() => jest.advanceTimersByTime(10 * REST));
        expect(result.current).toBe(0);
        top();
        scrolled(REST - 1);
        expect(result.current).toBe(0);
        scrolled();
        expect(result.current).toBe(64);
        top(false);
        scrolled();
        expect(result.current).toBe(64);
        // At another width the page may float it elsewhere.
        rerender({stacked: true, width: 500});
        expect(result.current).toBe(0);
    });

    it('comes with a button the page draws right after the workspace, without a scroll', () => {
        const {result} = drawn({stacked: true, width: 374});
        top();
        act(() => jest.advanceTimersByTime(REST));
        expect(result.current).toBe(64);
    });

    it('is there from the start for one that is, and on a wide workspace nobody asks', () => {
        top();
        expect(drawn({stacked: true, width: 374}).result.current).toBe(64);
        const {result, rerender} = drawn({stacked: false, width: 1200});
        scrolled();
        expect(result.current).toBe(0);
        rerender({stacked: true, width: 374});
        expect(result.current).toBe(64);
        rerender({stacked: false, width: 1200});
        expect(result.current).toBe(0);
    });
});
