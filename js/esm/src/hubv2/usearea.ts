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
 * The press is heard before React Flow hears it (mappress.ts), and the click that ends a rectangle reaches nobody, so nothing is
 * selected by it. A press that did not travel is what it always is, but on the empty map with the tool on, where it does nothing: a
 * rectangle that failed must not change what the panel describes.
 *
 * One that is drawn as the cards take other places is given up: what is under it is no longer what the person drew it round.
 *
 * The rectangle is placed past React, since it follows the pointer; what it touches is told only when that changes.
 *
 * @module     local_dimensions/hubv2/usearea
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {caught, heldTo, rectOf, startsArea} from './areapick';
import {ownsPress} from './gestures';
import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';
import {hearPresses} from './mappress';
import type {Presses} from './mappress';
import {pageSight} from './scroller';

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
    // How the map is arranged, another value whenever the cards have other places; the same always when not said.
    laid?: string,
    boxes: () => Record<string, Rect>,
    viewport: () => Viewport,
    // Have the cards at their places, by which it picks: a rectangle begins, on a card, by its key, or on none.
    lands?: (key: string | null) => void,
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
    const {laid} = host;
    const latest = useRef(host);
    latest.current = host;
    const layer = useRef<HTMLDivElement>(null);
    const presses = useRef<Presses | null>(null);
    // The rectangle's corners: where it was pressed and where the pointer is.
    const from = useRef<Point>({x: 0, y: 0});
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
        if (element && box) {
            const rect = rectOf(from.current, corner.current);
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
         * @returns {void}
         */
        const aim = (pointer: Point): void => {
            const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
            // What is not seen is not caught: the pointer may go on past the map, and the map past the window's end.
            corner.current = heldTo(pointer, {left: room.left, right: room.right,
                top: Math.max(room.top, sight.top), bottom: Math.min(room.bottom, sight.bottom)});
            const origin = box.querySelector('.react-flow')?.getBoundingClientRect() ?? room;
            const rect = rectOf(from.current, corner.current);
            const next = caught({...rect, x: rect.x - origin.left, y: rect.y - origin.top}, latest.current.boxes(),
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
            ids = [];
            setTouched(null);
        };

        const heard = hearPresses(box, {
            item: CARD_NODE,
            /**
             * Whether a press may begin a rectangle.
             *
             * @param {object} event The pointer event.
             * @param {object} press The press.
             * @returns {boolean} Whether it may.
             */
            takes: (event, press) => {
                from.current = press.from;
                return startsArea({
                    pointer: event.pointerType, button: event.button, shift: event.shiftKey,
                    other: event.ctrlKey || event.metaKey || event.altKey, tool: onRef.current, may: latest.current.may(),
                    onmap: press.target.closest(PANE) !== null && !ownsPress(press.target),
                });
            },
            /**
             * Draw one that touches nothing yet.
             *
             * @param {object} press The press.
             * @returns {void}
             */
            begins: ({item}) => {
                latest.current.lands?.(item?.dataset.id ?? null);
                setTouched([]);
            },
            follows: aim,
            /**
             * Pick what it touches. Nothing else hears of it, nor of a press on the empty map with the tool on.
             *
             * @param {object} press The press.
             * @param {object} up Where it was let go of, and whether it travelled.
             * @returns {boolean} Whether its click is kept from everybody.
             */
            ends: (press, up) => {
                if (!up.travelled) {
                    return onRef.current && press.item === null;
                }
                aim(up.pointer);
                const picked = ids;
                clear();
                if (picked.length > 0) {
                    latest.current.pick(picked);
                }
                return true;
            },
            drops: clear,
        });
        presses.current = heard;
        return heard.release;
    }, [map, drawn, laid, place]);

    const active = useCallback((): boolean => onRef.current || presses.current?.drawing() === true, []);
    return {offered, on, touched, turn: setWanted, active, layer, place};
};
