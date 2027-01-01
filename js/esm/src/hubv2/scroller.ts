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
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where one pane is shown
 * at a time and the list is as tall as its rows. And what of the page is in sight: under the site's own bar and over the window's
 * end, or the bulk dock or the peek that stands there. The panes are taller than that while the page's header is over them.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {pageShift, scrollToShow} from './outlinerows';
import {inSight} from './visibleheight';

/**
 * What scrolls when the page does.
 *
 * @returns {Element} The scroller.
 */
export const pageScroller = (): Element => document.scrollingElement ?? document.documentElement;

/**
 * What scrolls the list: itself, else the nearest element around it that does, else the page.
 *
 * @param {HTMLElement} list The list.
 * @returns {Element} The scroller.
 */
export const scrollerOf = (list: HTMLElement): Element => {
    let element: HTMLElement | null = list;
    while (element && element !== document.body) {
        if (element.scrollHeight > element.clientHeight && (/auto|scroll/).test(window.getComputedStyle(element).overflowY)) {
            return element;
        }
        element = element.parentElement;
    }
    return pageScroller();
};

/** What stands over the page at its head and at its foot, and over the tree at its own. */
const SITE_BAR = '.navbar.fixed-top';
const COVERS = '.local-dimensions-hubv2-dock, .local-dimensions-hubv2-peek, .local-dimensions-hubv2-capsule--foot';
const BAR = '.local-dimensions-hubv2-bar-stacked';
const STRIP = '.local-dimensions-hubv2-capsule--strip';
const STAND = '.local-dimensions-hubv2-treestand';

/**
 * The part of the window where the page can be seen.
 *
 * @param {HTMLElement} inside An element of the workspace, whose dock or peek it is, and whose bar, which stays at the page's head
 *     on a narrow one, or what says over both panes that a press links two.
 * @returns {object} Where it begins and ends, in pixels from the window's top.
 */
export const pageSight = (inside: HTMLElement): {top: number, bottom: number} => {
    const workspace = inside.closest('.local-dimensions-hubv2-layout');
    // Expanded, the workspace lies over the site's bar.
    const bar = workspace?.classList.contains('local-dimensions-hubv2-expanded') ? null : document.querySelector(SITE_BAR);
    const cover = workspace?.querySelector(COVERS);
    const own = workspace?.querySelector(`${BAR}, ${STRIP}`);
    return {
        top: Math.max(0, bar?.getBoundingClientRect().bottom ?? 0, own?.getBoundingClientRect().bottom ?? 0),
        bottom: Math.min(window.innerHeight, cover?.getBoundingClientRect().top ?? window.innerHeight),
    };
};

/**
 * How tall the site's bar is: what stays at the page's head stands under it.
 *
 * @returns {number} The height, in pixels, 0 for a page without one.
 */
export const siteBarHeight = (): number => document.querySelector<HTMLElement>(SITE_BAR)?.offsetHeight ?? 0;

/**
 * How much of the window is taken at its head once the page has been scrolled to a pane: by the workspace's bar or by what says
 * over both panes that a press links two, where those stay there, else by the site's. pageSight() says what is taken as the page
 * is now, with the bar still in its place over the panes: who scrolls by that stops before the page has moved.
 *
 * @param {HTMLElement} pane The pane.
 * @returns {number} The height, in pixels.
 */
export const pageHead = (pane: HTMLElement): number => {
    const workspace = pane.closest('.local-dimensions-hubv2-layout');
    const own = workspace?.querySelector<HTMLElement>(`${BAR}, ${STRIP}`);
    const {position, top} = own ? window.getComputedStyle(own) : {position: 'static', top: ''};
    if (own && position === 'sticky') {
        // As tall as it is, less how far over the window's top it sticks.
        return own.offsetHeight + (parseFloat(top) || 0);
    }
    // In a low window the workspace's bar goes with the page, and an expanded workspace lies over the site's.
    return workspace?.classList.contains('local-dimensions-hubv2-expanded') ? 0 : siteBarHeight();
};

/** How much of a pane is enough to be led somewhere on it: a card, its toolbar, the map's tools and their margins, in pixels. */
const ENOUGH = 240;

/**
 * Bring a pane into the window by the page, for a person who is led to something on it, where little of it is in sight: its top
 * right under the workspace's bar, or under the site's in a low window, whose height is all for the pane. A press on the pane never
 * does this.
 *
 * @param {HTMLElement} pane The pane.
 * @returns {void}
 */
export const showPane = (pane: HTMLElement): void => {
    const [sight, box] = [pageSight(pane), pane.getBoundingClientRect()];
    if (Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) >= Math.min(ENOUGH, box.height)) {
        return;
    }
    // At once: core's pages scroll smoothly, and the map is placed by where the page is.
    (scrollerOf(pane) as HTMLElement).scrollBy({top: box.top - pageHead(pane), behavior: 'instant'});
};

/** How far from the edges of the window, or of what stands there, a row stays, in pixels. */
const SIGHT_MARGIN = 4;

/** Whether the page may scroll for a row: never; for the person who walks by keyboard, whose focus is on it; or for anybody. */
export type PageScroll = 'never' | 'keys' | 'always';

/**
 * Bring a row that its list shows into the part of the window where the page can be seen: by the list as far as it goes, and
 * then by the page. With a mouse the page stays, or what the person presses next would be elsewhere.
 *
 * @param {HTMLElement} list The list.
 * @param {HTMLElement} row The row.
 * @param {number} covered How much of the list's foot is covered, in pixels; what covers it goes up with the window's end.
 * @param {string} page Whether the page may scroll for it.
 * @returns {void}
 */
const intoWindow = (list: HTMLElement, row: HTMLElement, covered: number, page: PageScroll): void => {
    const stand = list.parentElement?.querySelector(STAND);
    const may = page === 'always' || (page === 'keys' && row.matches(':focus-visible'));
    /**
     * Where what is seen of the page ends over the list.
     *
     * @returns {number} It, in pixels from the window's top.
     */
    const endOf = (): number => {
        // A legend goes up with the dock, over the rows; without one nothing of them is covered there.
        const legend = stand?.getBoundingClientRect();
        return Math.min(pageSight(list).bottom - SIGHT_MARGIN, list.getBoundingClientRect().bottom,
            legend && legend.height > 0 ? legend.top : Infinity) - covered;
    };
    /**
     * How far the row is from what is in sight.
     *
     * @returns {number} The distance, in pixels, 0 when it is in it.
     */
    const away = (): number => {
        const {top, bottom} = row.getBoundingClientRect();
        return pageShift(top, bottom, pageSight(list).top + SIGHT_MARGIN, endOf());
    };
    const {top: head} = list.getBoundingClientRect();
    if (may && endOf() - head < row.offsetHeight && head > pageHead(list)) {
        // In a low window less than a row of the list is seen, and the list would hide over its own head what it brings up. The
        // page gives it the window first.
        window.scrollBy({top: head - pageHead(list), behavior: 'instant'});
    }
    const first = away();
    if (first === 0) {
        return;
    }
    list.scrollTop += first;
    const left = away();
    if (left !== 0 && may) {
        // At once: core's pages scroll smoothly, and the map is placed by where the page is.
        window.scrollBy({top: left, behavior: 'instant'});
    }
};

/**
 * Bring a row into sight, above what lies over the list's foot.
 *
 * @param {HTMLElement} list The list.
 * @param {HTMLElement} row The row.
 * @param {number} covered How much of the list's foot is covered, in pixels; the stylesheet gives the rows the same as a scroll
 *     margin, for the page.
 * @param {string} page Whether the page may scroll for it. On a narrow workspace nothing else shows it, so there it does for
 *     whoever has the focus on it.
 * @returns {void}
 */
export const bringIntoSight = (list: HTMLElement, row: HTMLElement, covered: number, page: PageScroll): void => {
    if (list.scrollHeight > list.clientHeight) {
        // The list is positioned (styles.css), so a row's offsetTop is measured from the list's top.
        const next = scrollToShow(row.offsetTop, row.offsetHeight, list.scrollTop, list.clientHeight - covered);
        list.scrollTop = next ?? list.scrollTop;
    } else if (list.closest('.local-dimensions-hubv2-stacked')) {
        if (page !== 'never') {
            row.scrollIntoView?.({block: 'nearest'});
        }
        return;
    }
    intoWindow(list, row, covered, page);
};

/**
 * Bring something of the list out from under a phone's keyboard, by the list as far as it goes and then by the page. What the
 * browser takes to be in the window reaches down behind the keyboard, and it moves the page only for a field that was pressed: one
 * that is given the focus stays where it is. What has to move goes to the middle, as the browser's own do: Safari at times counts
 * as in sight what lies under the bar of buttons over its keyboard.
 *
 * @param {HTMLElement} list The list.
 * @param {HTMLElement} element What is brought.
 * @returns {void}
 */
export const overKeyboard = (list: HTMLElement, element: HTMLElement): void => {
    const [view, {height}] = [window.visualViewport, inSight()];
    if (!view || height >= window.innerHeight) {
        return;
    }
    /**
     * How far it is from what is in sight.
     *
     * @returns {number} The distance, in pixels, 0 when it is in it.
     */
    const away = (): number => {
        const [{top, bottom}, sight] = [element.getBoundingClientRect(), pageSight(list)];
        // Where what is in sight begins, in the measure of a box: a browser may have moved it down the page.
        const from = view.pageTop - window.scrollY;
        const [head, foot] = [Math.max(from, sight.top) + SIGHT_MARGIN, Math.min(from + height, sight.bottom) - SIGHT_MARGIN];
        return pageShift(top, bottom, head, foot) === 0 ? 0 : top - Math.max(head, (head + foot - (bottom - top)) / 2);
    };
    list.scrollTop += away();
    const left = away();
    if (left !== 0) {
        window.scrollBy({top: left, behavior: 'instant'});
    }
};

/**
 * Bring something into sight in the part of the workspace that scrolls round it, by the least. The page stays: where it is what
 * scrolls, what the person is at would leave the window for it.
 *
 * @param {HTMLElement} element The element.
 * @returns {void}
 */
export const showInPart = (element: HTMLElement): void => {
    const part = scrollerOf(element);
    if (part === pageScroller()) {
        return;
    }
    const [sight, room, box] = [pageSight(element), part.getBoundingClientRect(), element.getBoundingClientRect()];
    part.scrollTop += pageShift(box.top, box.bottom, Math.max(room.top, sight.top) + SIGHT_MARGIN,
        Math.min(room.bottom, sight.bottom) - SIGHT_MARGIN);
};
