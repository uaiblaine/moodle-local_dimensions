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
 * Tests for bringing a row of the tree into sight: past its own list, the window's end, the site's bar and the bulk dock.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {bringIntoSight, overKeyboard, pageHead, pageSight, showInPart, showPane} from '../../src/hubv2/scroller';
import type {PageScroll} from '../../src/hubv2/scroller';

/** The window's height in this page. */
const WINDOW = 640;
/** Where the list begins and how tall it and a row are, and how tall all its rows are. */
let list = {top: 380, height: 400, content: 1000};
const ROW = 36;
let page: number;
let visible: boolean;

/**
 * Draw the workspace: a list, a row some way down it, and what stands over the page.
 *
 * @param {number} at How far down the list the row is.
 * @param {string} state The workspace's classes.
 * @param {object} over Where the site's bar ends, and the dock and what stands at the tree's foot begin.
 * @returns {object} The list and the row.
 */
const draw = (at: number, state: string = '', over: {bar?: number, dock?: number, legend?: number} = {}):
    {ul: HTMLElement, row: HTMLElement} => {
    document.body.innerHTML = `${over.bar ? '<nav class="navbar fixed-top"></nav>' : ''}
        <div class="local-dimensions-hubv2-layout ${state}"><ul><li tabindex="-1"></li></ul>
        ${over.legend ? '<div class="local-dimensions-hubv2-treestand"></div>' : ''}
        ${over.dock ? '<div class="local-dimensions-hubv2-dock"></div>' : ''}</div>`;
    const [ul, row] = [document.querySelector('ul') as HTMLElement, document.querySelector('li') as HTMLElement];
    let scrolled = 0;
    Object.defineProperties(ul, {
        clientHeight: {value: list.height}, scrollHeight: {value: list.content},
        scrollTop: {
            get: () => scrolled,
            set: (to: number) => {
                scrolled = Math.min(Math.max(0, to), Math.max(0, list.content - list.height));
            },
        },
    });
    Object.defineProperties(row, {offsetTop: {value: at}, offsetHeight: {value: ROW}, matches: {value: () => visible}});
    const rect = (top: number, height: number) => () => ({top: top - page, bottom: top - page + height}) as DOMRect;
    ul.getBoundingClientRect = () => rect(list.top, list.height)();
    row.getBoundingClientRect = () => rect(list.top + at - scrolled, ROW)();
    const [bar, dock] = [document.querySelector('nav'), document.querySelector('.local-dimensions-hubv2-dock')];
    if (bar) {
        bar.getBoundingClientRect = () => ({top: 0, bottom: over.bar}) as DOMRect;
    }
    if (dock) {
        dock.getBoundingClientRect = () => ({top: over.dock}) as DOMRect;
    }
    const legend = document.querySelector('.local-dimensions-hubv2-treestand');
    if (legend) {
        legend.getBoundingClientRect = () => ({top: over.legend, height: 40}) as DOMRect;
    }
    return {ul, row};
};

/**
 * Bring the row into sight.
 *
 * @param {object} drawn The list and the row.
 * @param {string} may Whether the page may scroll for it.
 * @param {number} covered How much of the list's foot is covered.
 * @returns {object} How far the list and the page have scrolled, and where the row ends in the window.
 */
const bring = ({ul, row}: {ul: HTMLElement, row: HTMLElement}, may: PageScroll = 'keys', covered: number = 0):
    {scrolled: number, page: number, end: number} => {
    bringIntoSight(ul, row, covered, may);
    return {scrolled: ul.scrollTop, page, end: row.getBoundingClientRect().bottom};
};

beforeEach(() => {
    list = {top: 380, height: 400, content: 1000};
    page = 0;
    visible = true;
    Object.defineProperty(window, 'innerHeight', {value: WINDOW, configurable: true});
    window.scrollBy = ((options: ScrollToOptions): void => {
        page += options.top ?? 0;
    }) as typeof window.scrollBy;
});

describe('a row that its list shows and the window does not', () => {
    it('comes up in the list, and the page stays', () => {
        // At 300 of the list it ends at 716 of a window of 640, in a list that ends at 780.
        expect(bring(draw(300))).toEqual({scrolled: 80, page: 0, end: 636});
        expect(bring(draw(100))).toEqual({scrolled: 0, page: 0, end: 516});
    });

    it('brings the page with it where the list goes no further, for who walks by keyboard', () => {
        list = {...list, content: 420};
        expect(bring(draw(380))).toEqual({scrolled: 20, page: 140, end: 636});
        list = {...list, content: 400};
        page = 0;
        expect(bring(draw(300))).toEqual({scrolled: 0, page: 80, end: 636});
    });

    it('leaves the page where it is under a mouse, and for a row that has no focus', () => {
        list = {...list, content: 420};
        visible = false;
        expect(bring(draw(380)).page).toBe(0);
        visible = true;
        expect(bring(draw(380), 'never').page).toBe(0);
        visible = false;
        expect(bring(draw(380), 'always').page).toBe(140);
    });

    it('has the page give the list the window first where less than a row of that is seen', () => {
        // The list begins at 380, and what stands at the window's foot at 400: a row brought over that would be over the list's
        // head.
        const over = {dock: 400};
        const {ul, row} = draw(300, '', over);
        const {end, page: moved} = bring({ul, row});
        expect([moved, end, row.getBoundingClientRect().top >= ul.getBoundingClientRect().top]).toEqual([380, 336, true]);
        // The next one needs the page no more; and under a mouse that stays.
        page = 0;
        visible = false;
        expect(bring(draw(300, '', over)).page).toBe(0);
        // With a row's height of it in sight the list does it alone.
        visible = true;
        expect(bring(draw(300, '', {dock: 424})).page).toBe(0);
    });

    it('stands over the bulk dock, and over the message about a move', () => {
        expect(bring(draw(300, '', {dock: 580})).end).toBe(576);
        expect(bring(draw(300), 'keys', 56).end).toBe(580);
        // A lens's legend goes up over the rows with the dock.
        expect(bring(draw(300, '', {dock: 580, legend: 530})).end).toBe(530);
    });

    it('comes out from under the site\'s bar, which an expanded workspace covers', () => {
        page = 400;
        expect(bring(draw(20, '', {bar: 60}))).toMatchObject({page: 336});
        page = 380;
        expect(bring(draw(20, 'local-dimensions-hubv2-expanded', {bar: 60})).page).toBe(380);
    });
});

describe('what of the page is in sight', () => {
    it('ends at the dock only while the dock is over the window\'s end', () => {
        expect(pageSight(draw(0, '', {bar: 60, dock: 900}).ul)).toEqual({top: 60, bottom: WINDOW});
        expect(pageSight(draw(0, '', {dock: 580}).ul)).toEqual({top: 0, bottom: 580});
    });
});

describe('a pane that somebody is led to', () => {
    /**
     * Draw a narrow workspace with a map, its bar and the peek, over a page scrolled somewhere.
     *
     * @param {object} at Where the map begins on the page and how tall it is; whether the bar stays; how far the page is scrolled.
     * @returns {HTMLElement} The map.
     */
    const drawMap = ({top = 380, height = 500, stays = true, scrolled = 0}): HTMLElement => {
        page = scrolled;
        // The page itself is what scrolls round the map.
        document.documentElement.scrollBy = window.scrollBy;
        document.body.innerHTML = `<nav class="navbar fixed-top"></nav><div class="local-dimensions-hubv2-layout">
            <div class="local-dimensions-hubv2-bar-stacked" style="position: ${stays ? 'sticky' : 'static'}; top: 12px"></div>
            <p></p><aside class="local-dimensions-hubv2-peek"></aside></div>`;
        const [site, bar, map, peek] = ['nav', '.local-dimensions-hubv2-bar-stacked', 'p', 'aside']
            .map((selector) => document.querySelector(selector) as HTMLElement);
        Object.defineProperty(site, 'offsetHeight', {value: 60});
        Object.defineProperty(bar, 'offsetHeight', {value: 105});
        site.getBoundingClientRect = () => ({top: 0, bottom: 60}) as DOMRect;
        bar.getBoundingClientRect = () => {
            const flows = top - page;
            return {bottom: stays ? Math.max(flows, 117) : flows} as DOMRect;
        };
        map.getBoundingClientRect = () => ({top: top - page, bottom: top - page + height, height}) as DOMRect;
        peek.getBoundingClientRect = () => ({top: WINDOW - 112}) as DOMRect;
        return map;
    };

    it('comes up under the workspace\'s own bar, where little of it is in sight', () => {
        const map = drawMap({});
        // From 380 to the peek at 528.
        showPane(map);
        expect([page, map.getBoundingClientRect().top]).toEqual([263, 117]);
    });

    it('comes under the site\'s bar in a low window, where nothing of the workspace\'s stays', () => {
        const map = drawMap({stays: false});
        showPane(map);
        expect(map.getBoundingClientRect().top).toBe(60);
    });

    it('is told what will stand at the page\'s head, with the bar still in its place over the pane or gone with the page', () => {
        const map = drawMap({});
        expect([pageHead(map), pageSight(map).top]).toEqual([117, 380]);
        expect(pageHead(drawMap({stays: false}))).toBe(60);
        // What says over both panes that a press links two stays there as the bar does.
        const strip = document.querySelector('.local-dimensions-hubv2-bar-stacked') as HTMLElement;
        strip.className = 'local-dimensions-hubv2-capsule--strip';
        [strip.style.position, strip.style.top] = ['sticky', '60px'];
        expect(pageHead(document.querySelector('p') as HTMLElement)).toBe(165);
        strip.remove();
        document.querySelector('.local-dimensions-hubv2-layout')?.classList.add('local-dimensions-hubv2-expanded');
        expect(pageHead(document.querySelector('p') as HTMLElement)).toBe(0);
    });

    it('stays where enough of it is in sight, or all there is', () => {
        showPane(drawMap({scrolled: 100}));
        expect(page).toBe(100);
        showPane(drawMap({height: 100}));
        expect(page).toBe(0);
    });

    it('ends for the eye at the peek, as at the dock, and begins under the bar that stays', () => {
        expect(pageSight(drawMap({scrolled: 300}))).toEqual({top: 117, bottom: WINDOW - 112});
    });

    it('ends at what says that a press links two, and begins under it where it stands over both panes', () => {
        const at = (place: string, box: Partial<DOMRect>): {top: number, bottom: number} => {
            document.body.innerHTML = `<div class="local-dimensions-hubv2-layout"><p></p>
                <div class="local-dimensions-hubv2-capsule--${place}"></div></div>`;
            const capsule = document.querySelector(`.local-dimensions-hubv2-capsule--${place}`) as HTMLElement;
            capsule.getBoundingClientRect = () => box as DOMRect;
            return pageSight(document.querySelector('p') as HTMLElement);
        };
        expect(at('foot', {top: WINDOW - 90, bottom: WINDOW})).toEqual({top: 0, bottom: WINDOW - 90});
        expect(at('strip', {top: 40, bottom: 90})).toEqual({top: 90, bottom: WINDOW});
        // Over the map it stands on that, and takes nothing of the page.
        expect(at('map', {top: 40, bottom: 90})).toEqual({top: 0, bottom: WINDOW});
    });
});

describe('something in a part of the workspace that scrolls', () => {
    it('comes into sight by that part, over the window\'s end, and never by the page', () => {
        const {ul, row} = draw(300);
        ul.style.overflowY = 'auto';
        showInPart(row);
        expect([ul.scrollTop, page]).toEqual([80, 0]);
        showInPart(row);
        expect(ul.scrollTop).toBe(80);
        // Where the page is what scrolls, as under stacked panes, it stays.
        ul.style.overflowY = 'visible';
        ul.scrollTop = 0;
        showInPart(row);
        expect([ul.scrollTop, page]).toEqual([0, 0]);
    });
});

describe('something of the list under a phone\'s keyboard', () => {
    /**
     * Let a keyboard cover the window's foot.
     *
     * @param {number} height How much of the window it leaves.
     * @param {number} moved How far down the page the browser has moved what is in sight.
     * @returns {void}
     */
    const keyboard = (height: number, moved: number = 0): void => {
        Object.defineProperty(window, 'visualViewport', {configurable: true,
            value: {height, scale: 1, offsetTop: moved, pageTop: window.scrollY + moved}});
    };
    afterEach(() => {
        Reflect.deleteProperty(window, 'visualViewport');
    });

    it('comes out to the middle by the page where the list is as tall as its rows, and stays there', () => {
        list = {top: 80, height: 1000, content: 1000};
        const {ul, row} = draw(460, 'local-dimensions-hubv2-stacked');
        keyboard(300);
        overKeyboard(ul, row);
        expect(row.getBoundingClientRect().top).toBe((300 - ROW) / 2);
        // Wherever it is in sight it is left.
        page -= 100;
        overKeyboard(ul, row);
        expect(row.getBoundingClientRect().top).toBe(100 + (300 - ROW) / 2);
        // The browser scrolled for it as well, and too far.
        page += 400;
        overKeyboard(ul, row);
        expect(row.getBoundingClientRect().top).toBe((300 - ROW) / 2);
    });

    it('comes out from behind the dock too, which goes up with what is in sight', () => {
        list = {top: 80, height: 1000, content: 1000};
        const {ul, row} = draw(460, 'local-dimensions-hubv2-stacked', {dock: 250});
        keyboard(300);
        overKeyboard(ul, row);
        expect(row.getBoundingClientRect().top).toBe((250 - ROW) / 2);
    });

    it('comes out by the list first, where that scrolls', () => {
        const {ul, row} = draw(300);
        keyboard(500);
        overKeyboard(ul, row);
        expect([ul.scrollTop, page]).toEqual([680 - (500 - ROW) / 2, 0]);
    });

    it('is looked for where the browser has moved what is in sight', () => {
        list = {top: 80, height: 1000, content: 1000};
        const {ul, row} = draw(460, 'local-dimensions-hubv2-stacked');
        keyboard(300, 200);
        overKeyboard(ul, row);
        expect(row.getBoundingClientRect().top).toBe(200 + (300 - ROW) / 2);
    });

    it('is left alone where nothing covers the window, in a browser that does not say too', () => {
        list = {top: 80, height: 1000, content: 1000};
        const {ul, row} = draw(700, 'local-dimensions-hubv2-stacked');
        overKeyboard(ul, row);
        keyboard(WINDOW);
        overKeyboard(ul, row);
        expect([ul.scrollTop, page]).toEqual([0, 0]);
    });
});
