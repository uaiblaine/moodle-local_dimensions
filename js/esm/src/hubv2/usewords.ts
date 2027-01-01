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
 * Whether the words of the map's tools have room beside their icons (the Design System's canvas toolbar): they go together, once
 * the toolbar with them is wider than the map.
 *
 * It is the toolbar that is measured, with its words in it, since how wide those are is the language's, the arrangement's and the
 * size of text the person reads with. That is before it is painted, so nobody sees it over the map's edge. Where they had no
 * room, how much they take is kept in the text's own measure, and they are tried again as soon as there is as much.
 *
 * @module     local_dimensions/hubv2/usewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';

/** The toolbar in the foot. */
const TOOLS = '.local-dimensions-hubv2-maptools';

/**
 * How large the page's text is.
 *
 * @returns {number} The root's font size, in pixels.
 */
const textSize = (): number => parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;

/**
 * How much wider what is in the toolbar is than the toolbar. By the buttons' own boxes: its scroll width has their tooltips in it.
 *
 * @param {Element} tools The toolbar.
 * @returns {number} The width, in pixels; nothing or less where it holds them.
 */
const overflowOf = (tools: Element): number => {
    const boxes = [...tools.children].map((child) => child.getBoundingClientRect());
    const {paddingLeft, paddingRight} = window.getComputedStyle(tools);
    return Math.max(...boxes.map(({right}) => right)) - Math.min(...boxes.map(({left}) => left))
        + (parseFloat(paddingLeft) || 0) + (parseFloat(paddingRight) || 0) - tools.clientWidth;
};

/**
 * Whether they have room.
 *
 * @param {object} foot The foot, in a box as wide as the map, with the toolbar in it.
 * @param {boolean} low Whether the window is a low one, where the toolbars share one line and no word has room.
 * @param {string} words What tells one set of words from another.
 * @returns {boolean} Whether they have.
 */
export const useWords = (foot: RefObject<HTMLElement | null>, low: boolean, words: string): boolean => {
    const [fits, setFits] = useState(true);
    // How wide a map has to be for these words, in the page's text sizes; 0 while they were not found too wide.
    const needs = useRef({words, room: 0});

    /**
     * Measure the toolbar.
     *
     * @returns {void}
     */
    const measure = (): void => {
        const tools = foot.current?.querySelector(TOOLS);
        const room = foot.current?.parentElement?.clientWidth ?? 0;
        if (low || !tools || room === 0) {
            return;
        }
        if (needs.current.words !== words) {
            needs.current = {words, room: 0};
        }
        // A pixel, which a width in rem may be over by.
        const over = overflowOf(tools);
        if (fits && over > 1) {
            needs.current.room = (room + over) / textSize();
            setFits(false);
        } else if (!fits && room / textSize() >= needs.current.room) {
            setFits(true);
        }
    };
    const latest = useRef(measure);
    latest.current = measure;

    // After each drawing by which what is in the toolbar is another, and no other: to measure it makes the browser work out the
    // styles of the whole page there and then. Its size and its buttons' are watched below.
    const held = useRef('');
    useLayoutEffect(() => {
        const tools = foot.current?.querySelector(TOOLS);
        const holds = [words, low, fits, tools?.children.length, tools?.textContent].join('\n');
        if (held.current !== holds) {
            held.current = holds;
            latest.current();
        }
    });
    useEffect(() => {
        const [box, tools] = [foot.current?.parentElement, foot.current?.querySelector(TOOLS)];
        if (!box || !tools) {
            return undefined;
        }
        // The buttons too: a toolbar that is as wide as it may be stays so while the letters in it grow, or come with their font.
        const observer = new ResizeObserver(() => latest.current());
        [box, tools, ...tools.children].forEach((element) => observer.observe(element));
        return () => observer.disconnect();
    }, [foot, words, low]);
    return !low && fits;
};
