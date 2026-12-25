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
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where the panes stand
 * one under the other and the list is as tall as its rows.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {scrollToShow} from './outlinerows';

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

/**
 * Bring a row into sight, above what lies over the list's foot.
 *
 * @param {HTMLElement} list The list.
 * @param {HTMLElement} row The row.
 * @param {number} covered How much of the list's foot is covered, in pixels; the stylesheet gives the rows the same as a scroll
 *     margin, for the page.
 * @param {boolean} page Whether the page may scroll for it where the list does not.
 * @returns {void}
 */
export const bringIntoSight = (list: HTMLElement, row: HTMLElement, covered: number, page: boolean): void => {
    if (list.scrollHeight > list.clientHeight) {
        // The list is positioned (styles.css), so a row's offsetTop is measured from the list's top.
        const next = scrollToShow(row.offsetTop, row.offsetHeight, list.scrollTop, list.clientHeight - covered);
        list.scrollTop = next ?? list.scrollTop;
    } else if (page) {
        row.scrollIntoView?.({block: 'nearest'});
    }
};
