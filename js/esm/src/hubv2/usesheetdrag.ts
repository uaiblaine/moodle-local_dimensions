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
 * A finger, or a pen, that drags the peek up or the panel's sheet down (sheetdrag.ts). A mouse has the buttons, and whatever a
 * drag does a button does too (WCAG 2.5.7).
 *
 * The sheet follows the finger downwards, by a transform that React is not asked for at each frame. The click that ends a drag is
 * nobody's: it would press what the finger stopped on. A drag further than a few pixels has none, so what is waited for is that
 * one click, right after the finger went up, and never the next press or key.
 *
 * @module     local_dimensions/hubv2/usesheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {MouseEvent, PointerEvent} from 'react';
import {SLOP, endOf} from './sheetdrag';
import type {Dragged} from './sheetdrag';

/** What hears the finger, for the element that is dragged by. */
export type DragHandlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => void,
    onPointerMove: (event: PointerEvent<HTMLElement>) => void,
    onPointerUp: (event: PointerEvent<HTMLElement>) => void,
    onPointerCancel: () => void,
    onClickCapture: (event: MouseEvent) => void,
};

/** What the hook needs. */
export type SheetDragOptions = {
    from: Dragged['from'],
    // What of the element it is dragged by, a selector; the whole of it when left out.
    by?: string,
    // What follows the finger down, null for nothing.
    follows: () => HTMLElement | null,
    // The sheet rises, or goes down.
    onEnd: () => void,
};

/** How long after the finger went up its own click may come, in milliseconds. */
const CLICK_COMES = 300;

/**
 * Follow a finger.
 *
 * @param {object} options What it needs.
 * @returns {object} What hears the finger.
 */
export const useSheetDrag = ({from, by, follows, onEnd}: SheetDragOptions): DragHandlers => {
    const press = useRef<{id: number, y: number, at: number, drags: boolean} | null>(null);
    // When a drag ended whose click may be still to come, null for none.
    const spent = useRef<number | null>(null);

    /**
     * Put what follows the finger somewhere.
     *
     * @param {number} dy How far down, in pixels.
     * @returns {void}
     */
    const follow = (dy: number): void => {
        const element = follows();
        if (element) {
            element.style.transform = dy > 0 ? `translateY(${dy}px)` : '';
        }
    };

    return {
        /**
         * Take a press of a finger. Wherever it is, a click that comes from here on is its own. A second finger ends no drag of the
         * first, which would leave the sheet where that had it.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        onPointerDown: (event) => {
            if (press.current?.drags) {
                return;
            }
            spent.current = null;
            const drags = by === undefined || (event.target as Element).closest(by) !== null;
            press.current = event.pointerType === 'mouse' || !event.isPrimary || !drags ? null
                : {id: event.pointerId, y: event.clientY, at: event.timeStamp, drags: false};
        },
        /**
         * Follow it, once it goes further than a press does.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        onPointerMove: (event) => {
            const down = press.current;
            if (!down || down.id !== event.pointerId) {
                return;
            }
            const dy = event.clientY - down.y;
            if (!down.drags && Math.abs(dy) >= SLOP) {
                down.drags = true;
                event.currentTarget.setPointerCapture?.(event.pointerId);
            }
            if (down.drags) {
                follow(dy);
            }
        },
        /**
         * End it.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        onPointerUp: (event) => {
            const down = press.current;
            if (!down || down.id !== event.pointerId) {
                return;
            }
            press.current = null;
            if (!down.drags) {
                return;
            }
            spent.current = event.timeStamp;
            follow(0);
            if (endOf({from, dy: event.clientY - down.y, dt: event.timeStamp - down.at}) !== 'stays') {
                onEnd();
            }
        },
        /**
         * Give it up: the browser took the finger for something else.
         *
         * @returns {void}
         */
        onPointerCancel: () => {
            press.current = null;
            follow(0);
        },
        /**
         * Let nobody have the click that ends a drag.
         *
         * @param {object} event The click.
         * @returns {void}
         */
        onClickCapture: (event) => {
            const ended = spent.current;
            spent.current = null;
            if (ended !== null && event.timeStamp - ended < CLICK_COMES) {
                event.preventDefault();
                event.stopPropagation();
            }
        },
    };
};
