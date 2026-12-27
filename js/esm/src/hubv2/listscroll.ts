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
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet has the same rule, at the same height.
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The media query of a low window. */
export const LOW_WINDOW = '(max-height: 30rem)';

/**
 * What scrolls, asked when it is needed: the browser's window may have another height by then.
 *
 * @param {HTMLElement|null} list The list.
 * @returns {HTMLElement|null} It.
 */
export const scrollerOf = (list: HTMLElement | null): HTMLElement | null =>
    (typeof window.matchMedia === 'function' && window.matchMedia(LOW_WINDOW).matches
        ? list?.closest<HTMLElement>('[role="dialog"]') : null) ?? list;
