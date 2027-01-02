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
/**
 * Tests for the open template's row as the list is first drawn. Jsdom has no layout: the list's pane begins at 200 pixels and is
 * taller than a window of 500, and every row lies 300 pixels down it, under the window's end.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import Workspace from '../../src/plans/Workspace';
import {give, hold} from './server';
import {LABELS, Tab, become, openTab, propsOf, resetTab} from './tab';
import {settle} from './workspace';

jest.mock('../../src/hubv2/amd', () => ({load: (name: string) => jest.requireActual('./tab').amd.load(name),
    notifyError: (error: unknown) => jest.requireActual('./tab').amd.notifyError(error)}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
jest.mock('../../src/hubv2/repository', () => jest.requireActual('../../src/hubv2/repository'));

const PANE = {top: 200, height: 800};
const ROW = 50;
/** How far down the pane every row is, how tall all its rows are, and how far it is scrolled. */
let at: number;
let content: number;
let scrolled: number;

const isPane = (element: Element): boolean => element.classList.contains('local-dimensions-plans-scroll');

/**
 * A member of the DOM as a stub that answers by the element it is asked of.
 *
 * @param {Function} read Answers for one.
 * @returns {Function} The stub.
 */
const byElement = <T, >(read: (element: Element) => T) =>
    /**
     * Answer for the element asked.
     *
     * @this {Element}
     * @returns {*} What it is told.
     */
    function(this: Element): T {
        return read(this);
    };

const ofPane = (value: () => number) => byElement((element) => (isPane(element) ? value() : 0));

/**
 * Where an element is in the window, and how tall.
 *
 * @param {Element} element It.
 * @returns {Array} Its top and height.
 */
const boxOf = (element: Element): [number, number] => {
    if (isPane(element)) {
        return [PANE.top, PANE.height];
    }
    return element.getAttribute('role') === 'treeitem' ? [PANE.top + at - scrolled, ROW] : [0, 0];
};

beforeEach(() => {
    resetTab();
    [at, content, scrolled] = [300, 1200, 0];
    window.innerHeight = 500;
    window.scrollBy = jest.fn();
    jest.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(ofPane(() => PANE.height));
    jest.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(ofPane(() => content));
    jest.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(ofPane(() => scrolled));
    jest.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(
        /**
         * Scroll the pane as far as its rows go.
         *
         * @this {Element}
         * @param {number} to Where.
         */
        function(this: Element, to: number) {
            if (isPane(this)) {
                scrolled = Math.min(Math.max(0, to), content - PANE.height);
            }
        });
    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(() => at);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => ROW);
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(byElement((element) => {
        const [top, height] = boxOf(element);
        return {top, height, bottom: top + height} as DOMRect;
    }));
});
afterEach(() => jest.restoreAllMocks());

describe('the open template\'s row as the list is first drawn', () => {
    it('is brought above the window\'s end by the list\'s pane', async() => {
        await openTab();
        // Its foot at the window's end, less the margin of four pixels.
        expect(scrolled).toBe(PANE.top + 300 + ROW - (500 - 4));
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });

    it('is left where it is when the whole of it is in sight', async() => {
        at = 100;
        await openTab();
        expect(scrolled).toBe(0);
    });

    it('never scrolls the page, where the pane cannot go far enough', async() => {
        content = PANE.height + 20;
        await openTab();
        expect([scrolled, (window.scrollBy as jest.Mock).mock.calls]).toEqual([20, []]);
    });

    it('is brought no more on a later drawing', async() => {
        await openTab();
        scrolled = 0;
        await become(1300);
        expect(scrolled).toBe(0);
    });

    it.each([
        ['nothing', () => undefined, 54],
        ['scrolled', () => fireEvent.wheel(window), 0],
        ['pressed', () => fireEvent.pointerDown(document.body), 0],
        ['taken the focus somewhere', () => act(() => screen.getByRole('button', {name: /^context_button/}).focus()), 0],
    ])('that comes after the person has done %s', async(what, does, to) => {
        // As openTab() draws it, with the list's answer kept back from what the workspace asks and not from what the page did.
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => 1400);
        const props = await propsOf({unread: true});
        hold('list');
        render(<Tab><Workspace {...props} labels={LABELS} room={1400} /></Tab>);
        await settle();
        does();
        await act(async() => give('list'));
        await settle();
        expect([document.querySelector('[data-region="plans-list"] [data-key]') !== null, scrolled]).toEqual([true, to]);
    });
});
