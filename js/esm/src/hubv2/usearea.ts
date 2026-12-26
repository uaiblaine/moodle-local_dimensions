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
 * Picking by area on the map: the tool that turns it on, and the rectangle while it is drawn (areapick.ts decides what it means).
 *
 * The press is heard on the map's box before React Flow hears it: what pans the map is stopped, and the click that ends a
 * rectangle reaches nobody, so nothing is selected by it. A press that did not travel is what it always is, but on the empty map
 * with the tool on, where it does nothing: a rectangle that failed must not change what the panel describes.
 *
 * The rectangle is placed past React, since it follows the pointer; what it touches is told only when that changes.
 *
 * @module     local_dimensions/hubv2/usearea
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {caught, heldTo, rectOf, startsArea, travelled} from './areapick';
import {ownsPress} from './gestures';
import type {Viewport} from './keynav';
import type {Point} from './layout';
import {pageSight} from './scroller';
import {swallowClick} from './usetreedrag';

/** What draws and pans: the pane and the cards. What stands on the map is outside it. */
const PANE = '.react-flow__renderer';

/** A card, whose press gives it the focus. */
const CARD_NODE = '.react-flow__node';

/** Where a mouse or a pen points: only there is the tool offered. */
const POINTS = '(any-pointer: fine)';

/** What the area needs of the workspace, read when it is needed. */
export type AreaHost = {
    // Whether the person may pick now.
    may: () => boolean,
    positions: () => Record<string, Point>,
    viewport: () => Viewport,
    // The rectangle was let go of over these.
    pick: (ids: number[]) => void,
};

/** Picking by area. */
export type Area = {
    // Whether a mouse or a pen is there to draw with, and whether the tool is on.
    offered: boolean,
    on: boolean,
    // The competencies under the rectangle while one is drawn, null for none.
    touched: number[] | null,
    turn: (on: boolean) => void,
    // Whether an Escape has something to end here, as of now.
    active: () => boolean,
    // The rectangle's element, and what puts it where it is.
    layer: RefObject<HTMLDivElement | null>,
    place: () => void,
};

/**
 * Whether a mouse or a pen is there, as devices come and go.
 *
 * @returns {boolean} Whether one is.
 */
const usePointer = (): boolean => {
    const [fine, setFine] = useState(() => window.matchMedia(POINTS).matches);
    useEffect(() => {
        const query = window.matchMedia(POINTS);
        /**
         * Take the answer.
         *
         * @returns {void}
         */
        const take = (): void => setFine(query.matches);
        query.addEventListener('change', take);
        return () => query.removeEventListener('change', take);
    }, []);
    return fine;
};

/** A press: where, by which pointer, and what of it is over. */
type Press = {pointerid: number, from: Point, oncard: boolean, phase: 'pressed' | 'drawing' | 'spent'};

/**
 * Picking by area.
 *
 * @param {object} map The map's box.
 * @param {boolean} drawn Whether the map is drawn.
 * @param {object} host What it needs.
 * @returns {object} The tool and the rectangle.
 */
export const useArea = (map: RefObject<HTMLElement | null>, drawn: boolean, host: AreaHost): Area => {
    const offered = usePointer();
    const [wanted, setWanted] = useState(false);
    const [touched, setTouched] = useState<number[] | null>(null);
    // Without its map, or a mouse, the tool is off: nothing would show that it takes the Escape.
    const on = wanted && drawn && offered;
    const onRef = useRef(on);
    onRef.current = on;
    const latest = useRef(host);
    latest.current = host;
    const layer = useRef<HTMLDivElement>(null);
    const press = useRef<Press | null>(null);
    const corner = useRef<Point>({x: 0, y: 0});

    useEffect(() => {
        if (!drawn || !offered) {
            setWanted(false);
        }
    }, [drawn, offered]);

    /**
     * Put the rectangle where the press and the pointer have it.
     *
     * @returns {void}
     */
    const place = useCallback((): void => {
        const [element, box] = [layer.current, map.current?.getBoundingClientRect()];
        if (element && box && press.current) {
            const rect = rectOf(press.current.from, corner.current);
            // The map is left to right in every language, and so is this.
            element.style.left = `${rect.x - box.left}px`;
            element.style.top = `${rect.y - box.top}px`;
            element.style.width = `${rect.width}px`;
            element.style.height = `${rect.height}px`;
        }
    }, [map]);

    useEffect(() => {
        const box = map.current;
        if (!drawn || !box) {
            return undefined;
        }
        let ids: number[] = [];

        /**
         * Work out what the rectangle touches, and draw it.
         *
         * @param {object} pointer Where the pointer is.
         * @param {object} from Where it was pressed.
         * @returns {void}
         */
        const aim = (pointer: Point, from: Point): void => {
            const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
            // What is not seen is not caught: the pointer may go on past the map, and the map past the window's end.
            corner.current = heldTo(pointer, {left: room.left, right: room.right,
                top: Math.max(room.top, sight.top), bottom: Math.min(room.bottom, sight.bottom)});
            const origin = box.querySelector('.react-flow')?.getBoundingClientRect() ?? room;
            const rect = rectOf(from, corner.current);
            const next = caught({...rect, x: rect.x - origin.left, y: rect.y - origin.top}, latest.current.positions(),
                latest.current.viewport());
            place();
            if (next.join() !== ids.join()) {
                ids = next;
                setTouched(next);
            }
        };

        /**
         * Take the rectangle away.
         *
         * @returns {void}
         */
        const clear = (): void => {
            const held = press.current;
            ids = [];
            setTouched(null);
            if (held && box.hasPointerCapture?.(held.pointerid)) {
                box.releasePointerCapture(held.pointerid);
            }
        };

        /**
         * Give the rectangle up with the button still down: what comes until it is up is no click.
         *
         * @returns {void}
         */
        const spend = (): void => {
            if (press.current) {
                press.current.phase = 'spent';
                clear();
            }
        };

        /**
         * Follow the pointer.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            const held = press.current;
            const pointer = {x: event.clientX, y: event.clientY};
            if (!held || held.pointerid !== event.pointerId || held.phase === 'spent') {
                return;
            }
            if (held.phase === 'pressed' && travelled(held.from, pointer)) {
                held.phase = 'drawing';
                box.setPointerCapture?.(event.pointerId);
                setTouched([]);
            }
            if (held.phase === 'drawing') {
                aim(pointer, held.from);
            }
        };

        /**
         * Take the release: a rectangle picks what it touches, and nothing else hears of it.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onUp = (event: PointerEvent): void => {
            const held = press.current;
            if (!held || held.pointerid !== event.pointerId) {
                return;
            }
            const {phase, oncard} = held;
            if (phase === 'drawing') {
                aim({x: event.clientX, y: event.clientY}, held.from);
            }
            const picked = ids;
            // Before the capture is let go of, whose end would otherwise be taken for a loss.
            held.phase = 'spent';
            clear();
            stop();
            if (phase !== 'pressed' || (onRef.current && !oncard)) {
                swallowClick();
            }
            if (phase === 'drawing' && picked.length > 0) {
                latest.current.pick(picked);
            }
        };

        /**
         * Let the browser's own end of a pointer, or its loss, give the rectangle up.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onLost = (event: PointerEvent): void => {
            if (press.current?.pointerid !== event.pointerId) {
                return;
            }
            spend();
            if (event.type === 'pointercancel') {
                stop();
            }
        };

        /**
         * Keep the keys from the page while a rectangle is drawn; Escape gives it up, and nothing else.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onKey = (event: KeyboardEvent): void => {
            if (press.current?.phase === 'drawing' && event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                spend();
            }
        };

        const heard: [string, (event: never) => void][] = [
            ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onLost], ['lostpointercapture', onLost],
            ['keydown', onKey],
        ];

        /**
         * Be done with the press.
         *
         * @returns {void}
         */
        const stop = (): void => {
            press.current = null;
            heard.forEach(([type, listener]) => document.removeEventListener(type, listener as EventListener, true));
        };

        /**
         * Take a press that may begin a rectangle.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onDown = (event: PointerEvent): void => {
            const target = event.target as Element;
            if (press.current || !startsArea({
                pointer: event.pointerType, button: event.button, shift: event.shiftKey,
                other: event.ctrlKey || event.metaKey || event.altKey, tool: onRef.current, may: latest.current.may(),
                onmap: target.closest(PANE) !== null && !ownsPress(target),
            })) {
                return;
            }
            press.current = {
                pointerid: event.pointerId, from: {x: event.clientX, y: event.clientY}, oncard: target.closest(CARD_NODE) !== null,
                phase: 'pressed',
            };
            heard.forEach(([type, listener]) => document.addEventListener(type, listener as EventListener, true));
        };

        /**
         * Keep from React Flow what it pans by: a mouse's press, and a pen's, which some browsers send as a touch. The empty map
         * takes the focus from nobody, and a press with Shift extends no selection of the page's text.
         *
         * @param {object} event The mouse or touch event.
         * @returns {void}
         */
        const onPan = (event: Event): void => {
            if (!press.current) {
                return;
            }
            event.stopPropagation();
            if (event.type === 'mousedown' && (!press.current.oncard || (event as MouseEvent).shiftKey)) {
                event.preventDefault();
            }
        };

        box.addEventListener('pointerdown', onDown, true);
        box.addEventListener('mousedown', onPan, true);
        box.addEventListener('touchstart', onPan, {capture: true, passive: true});
        return () => {
            stop();
            setTouched(null);
            box.removeEventListener('pointerdown', onDown, true);
            box.removeEventListener('mousedown', onPan, true);
            box.removeEventListener('touchstart', onPan, true);
        };
    }, [map, drawn, place]);

    const active = useCallback((): boolean => onRef.current || press.current?.phase === 'drawing', []);
    return {offered, on, touched, turn: setWanted, active, layer, place};
};
