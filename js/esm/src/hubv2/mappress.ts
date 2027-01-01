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
 * A press on a pane that may become more than a click, heard before whoever else hears it: a rectangle over the map (usearea.ts),
 * or the press that relates two items (uselinkpress.ts).
 *
 * It is heard on the pane's box as it goes down, before React Flow and before React; what pans the map is stopped, and the click
 * that ends one that travelled can be kept from everybody. One that did not travel is what it always is: the click is its own. The
 * pointer is followed from the document, as the tree's drag does, and not by a capture: that can end with the button still down
 * (under ChromeDriver it does, between two moves), and what was begun with it.
 *
 * @module     local_dimensions/hubv2/mappress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {withinReach} from './gestures';
import type {Point} from './layout';
import {swallowClick} from './usetreedrag';

/** A press: where and when it went down (an event's timeStamp), what it is on, and the item that is part of, null for none. */
export type MapPress = {from: Point, at: number, target: Element, item: HTMLElement | null};

/** What hears the presses. */
export type PressHost = {
    // The CSS selector of an item, whose press gives it the focus: the empty pane takes that from nobody.
    item: string,
    // Whether a press that goes down is one to follow.
    takes: (event: PointerEvent, press: MapPress) => boolean,
    // It went further than a click does, and where it is, then and at each move after.
    begins?: (press: MapPress) => void,
    follows?: (pointer: Point, press: MapPress) => void,
    // It is over: where, when and whether it travelled. Answers whether the click that ends it is kept from everybody.
    ends: (press: MapPress, up: {pointer: Point, at: number, travelled: boolean}) => boolean,
    // What it had begun is given up, by Escape, by the browser or because its pane goes.
    drops?: () => void,
};

/** What was begun: whether a press is one now, and what stops hearing them. */
export type Presses = {drawing: () => boolean, release: () => void};

/**
 * Hear the presses on a pane.
 *
 * @param {HTMLElement} box The pane's box.
 * @param {object} host What hears them.
 * @returns {object} Whether one is being followed, and what ends the hearing.
 */
export const hearPresses = (box: HTMLElement, host: PressHost): Presses => {
    let press: MapPress | null = null;
    let pointerid = 0;
    // Pressed, gone further than a click, or given up with the button still down.
    let phase: 'pressed' | 'drawing' | 'spent' = 'pressed';

    /**
     * Give up what was begun with the button still down: what comes until it is up is no click.
     *
     * @returns {void}
     */
    const spend = (): void => {
        if (press) {
            phase = 'spent';
            host.drops?.();
        }
    };

    /**
     * Follow the pointer.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onMove = (event: PointerEvent): void => {
        const pointer = {x: event.clientX, y: event.clientY};
        if (!press || pointerid !== event.pointerId || phase === 'spent') {
            return;
        }
        if (phase === 'pressed' && !withinReach(press.from, pointer)) {
            phase = 'drawing';
            host.begins?.(press);
        }
        if (phase === 'drawing') {
            host.follows?.(pointer, press);
        }
    };

    /**
     * Take the release.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onUp = (event: PointerEvent): void => {
        if (!press || pointerid !== event.pointerId) {
            return;
        }
        const [held, was] = [press, phase];
        stop();
        const up = {pointer: {x: event.clientX, y: event.clientY}, at: event.timeStamp, travelled: was === 'drawing'};
        if (was === 'spent' || host.ends(held, up)) {
            swallowClick();
        }
    };

    /**
     * Let the browser's own end of a pointer give it up.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onCancel = (event: PointerEvent): void => {
        if (press && pointerid === event.pointerId) {
            spend();
            stop();
        }
    };

    /**
     * Keep Escape from the page while something is drawn: it gives that up, and nothing else.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKey = (event: KeyboardEvent): void => {
        if (press && phase === 'drawing' && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            spend();
        }
    };

    const heard: [string, (event: never) => void][] = [
        ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onCancel], ['keydown', onKey],
    ];

    /**
     * Be done with the press.
     *
     * @returns {void}
     */
    const stop = (): void => {
        press = null;
        phase = 'pressed';
        heard.forEach(([type, listener]) => document.removeEventListener(type, listener as EventListener, true));
    };

    /**
     * Take a press.
     *
     * @param {object} event The pointer event.
     * @returns {void}
     */
    const onDown = (event: PointerEvent): void => {
        const target = event.target as Element;
        const next: MapPress = {
            from: {x: event.clientX, y: event.clientY}, at: event.timeStamp, target, item: target.closest<HTMLElement>(host.item),
        };
        if (press || !host.takes(event, next)) {
            return;
        }
        press = next;
        pointerid = event.pointerId;
        heard.forEach(([type, listener]) => document.addEventListener(type, listener as EventListener, true));
    };

    /**
     * Keep from the pane what it pans by: a mouse's press, and a pen's, which some browsers send as a touch. The empty pane takes
     * the focus from nobody, and a press with Shift extends no selection of the page's text.
     *
     * @param {object} event The mouse or touch event.
     * @returns {void}
     */
    const onPan = (event: Event): void => {
        if (!press) {
            return;
        }
        event.stopPropagation();
        if (event.type === 'mousedown' && (press.item === null || (event as MouseEvent).shiftKey)) {
            event.preventDefault();
        }
    };

    box.addEventListener('pointerdown', onDown, true);
    box.addEventListener('mousedown', onPan, true);
    box.addEventListener('touchstart', onPan, {capture: true, passive: true});
    return {
        /**
         * Whether a press went further than a click does and was not given up.
         *
         * @returns {boolean} Whether one did.
         */
        drawing: () => press !== null && phase === 'drawing',
        /**
         * Stop hearing them, and give up what was begun.
         *
         * @returns {void}
         */
        release: () => {
            stop();
            host.drops?.();
            box.removeEventListener('pointerdown', onDown, true);
            box.removeEventListener('mousedown', onPan, true);
            box.removeEventListener('touchstart', onPan, true);
        },
    };
};
