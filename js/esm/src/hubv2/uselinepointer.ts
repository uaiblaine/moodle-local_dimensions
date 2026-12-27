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
 * Which relation's line is under the pointer.
 *
 * No line hears the pointer (graph.ts EDGE): the map asks where it is, once a frame, and tells only a change. A finger points at
 * nothing before it presses.
 *
 * @module     local_dimensions/hubv2/uselinepointer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {ownsPress} from './gestures';
import type {Viewport} from './keynav';
import type {Point} from './layout';
import {REACH, linesAt} from './relationlines';
import type {PlacedLine} from './relationlines';

/** What draws and pans, and a card in it. */
const PANE = '.react-flow__renderer';
const CARD_NODE = '.react-flow__node';

/**
 * Whether an element of the map is its ground: no card, nothing that stands on the map, and no control.
 *
 * @param {Element} target The element.
 * @returns {boolean} Whether it is.
 */
export const isGround = (target: Element): boolean =>
    target.closest(PANE) !== null && target.closest(CARD_NODE) === null && !ownsPress(target);

/**
 * The lines at a point of the screen, the nearest first.
 *
 * @param {HTMLElement} canvas The map's box.
 * @param {object} at The point, as an event has it.
 * @param {object} view The map's view.
 * @param {Array} lines The lines.
 * @returns {Array} The lines' keys.
 */
export const linesUnder = (canvas: HTMLElement, at: Point, view: Viewport, lines: PlacedLine[]): string[] => {
    const box = (canvas.querySelector('.react-flow') ?? canvas).getBoundingClientRect();
    return linesAt({x: (at.x - box.left - view.x) / view.zoom, y: (at.y - box.top - view.y) / view.zoom}, lines, REACH / view.zoom);
};

/** What it needs of the map. */
export type PointerFacts = {lines: PlacedLine[], read: () => Viewport, may: () => boolean};

/**
 * The line under the pointer.
 *
 * @param {object} canvas The map's box.
 * @param {object} facts What it needs of the map.
 * @returns {string|null} The line's key, null for none.
 */
export const useLinePointer = (canvas: RefObject<HTMLElement | null>, facts: PointerFacts): string | null => {
    const [over, setOver] = useState<string | null>(null);
    const latest = useRef(facts);
    latest.current = facts;
    const heard = facts.lines.length > 0;
    useEffect(() => {
        const box = canvas.current;
        if (!heard || !box) {
            return undefined;
        }
        let frame = 0;
        let last: PointerEvent | null = null;
        /**
         * Look for the line where the pointer was last.
         *
         * @returns {void}
         */
        const look = (): void => {
            frame = 0;
            const {lines, read, may} = latest.current;
            const at = last;
            const free = at !== null && at.buttons === 0 && isGround(at.target as Element) && may();
            setOver(free ? linesUnder(box, {x: at.clientX, y: at.clientY}, read(), lines)[0] ?? null : null);
        };
        /**
         * Note where the pointer is.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            last = event.pointerType === 'touch' || event.type === 'pointerleave' ? null : event;
            frame = frame || window.requestAnimationFrame(look);
        };
        box.addEventListener('pointermove', onMove);
        box.addEventListener('pointerdown', onMove);
        box.addEventListener('pointerleave', onMove);
        return () => {
            box.removeEventListener('pointermove', onMove);
            box.removeEventListener('pointerdown', onMove);
            box.removeEventListener('pointerleave', onMove);
            window.cancelAnimationFrame(frame);
            setOver(null);
        };
    }, [canvas, heard]);
    return over;
};
