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
 * A press on an item of a pane while a press links two (uselinkmode.ts), for a hand that does not stay still: let go of on the item
 * it began on, or anywhere before QUICK has passed, it is a press on that item however far it went. Two presses are the way of
 * linking for whom a drag is hard.
 *
 * On the map one that leaves its card draws a line (useconnector.ts), and never before: a hand that trembles on a card would have
 * it flicker, and whoever was chosen let go of for a moment.
 *
 * It keeps the map where it is, which would go with the pointer from a card; a finger moves the map as ever, and its press is the
 * click the browser makes of it. A press that did not travel is that click too, so there is one way in for a mouse, a finger and
 * what presses for somebody.
 *
 * @module     local_dimensions/hubv2/uselinkpress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {ownsPress, withinReach} from './gestures';
import {hearPresses} from './mappress';
import type {Point} from './layout';
import {QUICK} from './usetreedrag';

/** What draws a line from an item the pointer left with the button down. */
export type LinkLine = {
    // Begin one, saying whether it was the item that went from under the pointer: answers whether there is one from this item.
    begin: (id: number, pointer: Point, moved: boolean) => boolean,
    follow: (pointer: Point) => void,
    // Whether letting go now is meant for nothing: what is under the pointer came there by itself, or the line is gone.
    strayed: (pointer: Point) => boolean,
    // It is let go of, away from the item it began on; or given up, which a press on that item is too.
    end: (pointer: Point) => void,
    drop: () => void,
};

/** The items of a pane. */
export type LinkItems = {
    // The CSS selector of one, and the item it draws, null for one that is no item of the tree.
    item: string,
    idOf: (element: HTMLElement) => number | null,
    // An item was pressed; with where and when it was let go of, by which the second press of a double click is known.
    press: (id: number, up: Point & {at: number}) => void,
    // How far round an item counts as the item, in pixels of the screen, and what draws lines; neither in the outline.
    round?: () => number,
    line?: LinkLine,
    // Have the items at their places, by which a line goes, with the one it is drawn from under the pointer.
    lands?: (item: HTMLElement) => void,
};

/**
 * Whether a point is in an element's box, or right beside it.
 *
 * @param {object} point The point, in the window.
 * @param {HTMLElement} element The element.
 * @param {number} round How far round it counts, in pixels.
 * @returns {boolean} Whether it is.
 */
const isIn = ({x, y}: Point, element: HTMLElement, round: number): boolean => {
    const {left, right, top, bottom} = element.getBoundingClientRect();
    return x >= left - round && x <= right + round && y >= top - round && y <= bottom + round;
};

/**
 * Hear the presses that tremble.
 *
 * @param {object} pane The pane's box.
 * @param {boolean} on Whether a press links, and the pane is drawn.
 * @param {object} items The pane's items.
 * @returns {void}
 */
export const useLinkPress = (pane: RefObject<HTMLElement | null>, on: boolean, items: LinkItems): void => {
    const latest = useRef(items);
    latest.current = items;
    useEffect(() => {
        const box = pane.current;
        if (!on || !box) {
            return undefined;
        }
        // Whether the pointer left the item of this press, and whether a line is drawn since then; and where the item was.
        let [left, draws] = [false, false];
        let stood = {left: 0, top: 0};

        /**
         * Whether the pointer is on the item its press began on.
         *
         * @param {object} pointer The pointer.
         * @param {HTMLElement} item The item.
         * @returns {boolean} Whether it is.
         */
        const isHome = (pointer: Point, item: HTMLElement): boolean => isIn(pointer, item, latest.current.round?.() ?? 0);

        /**
         * Be done with the line.
         *
         * @returns {boolean} Whether there was one.
         */
        const stop = (): boolean => {
            const was = draws;
            [left, draws] = [false, false];
            return was;
        };

        return hearPresses(box, {
            item: latest.current.item,
            /**
             * Take one on an item, by the main button of a mouse or a pen; what has a press of its own keeps it.
             *
             * @param {object} event The pointer event.
             * @param {object} press The press.
             * @returns {boolean} Whether it is one.
             */
            takes: ({pointerType, button, ctrlKey, metaKey}, {item, target}) => {
                stood = item?.getBoundingClientRect() ?? stood;
                return pointerType !== 'touch' && button === 0
                    && !ctrlKey && !metaKey && item !== null && latest.current.idOf(item) !== null && !ownsPress(target);
            },
            /**
             * Have the items at their places as the pointer sets out from one, or it would go from under it.
             *
             * @param {object} press The press.
             * @returns {void}
             */
            begins: ({item}) => {
                if (item) {
                    latest.current.lands?.(item);
                }
            },
            /**
             * Draw a line once the pointer is off the item.
             *
             * @param {object} pointer The pointer.
             * @param {object} press The press.
             * @returns {void}
             */
            follows: (pointer, {item}) => {
                const {line, idOf, lands} = latest.current;
                if (!line || item === null) {
                    return;
                }
                if (!left && !isHome(pointer, item)) {
                    // They may have set out again since.
                    lands?.(item);
                    const now = item.getBoundingClientRect();
                    left = true;
                    draws = line.begin(idOf(item) as number, pointer, !withinReach({x: stood.left, y: stood.top},
                        {x: now.left, y: now.top}));
                }
                if (draws) {
                    line.follow(pointer);
                }
            },
            /**
             * Press the item, when the press was meant for it, or end the line.
             *
             * @param {object} press The press.
             * @param {object} up Where and when it was let go of, and whether it travelled.
             * @returns {boolean} Whether its click is kept from everybody.
             */
            ends: ({item, at}, up) => {
                if (!up.travelled || item === null) {
                    return false;
                }
                const {line, idOf} = latest.current;
                const id = idOf(item);
                const drawn = stop();
                if (drawn && up.at - at >= QUICK && line?.strayed(up.pointer)) {
                    line.drop();
                } else if (id !== null && (up.at - at < QUICK || isHome(up.pointer, item))) {
                    // What was chosen before the line is chosen again first, or the press would be another.
                    if (drawn) {
                        line?.drop();
                    }
                    latest.current.press(id, {...up.pointer, at: up.at});
                } else if (drawn) {
                    line?.end(up.pointer);
                }
                return true;
            },
            /**
             * Give the line up.
             *
             * @returns {void}
             */
            drops: () => {
                if (stop()) {
                    latest.current.line?.drop();
                }
            },
        }).release;
    }, [pane, on]);
};
