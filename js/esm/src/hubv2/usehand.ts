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
 * Whether somebody has the map in their hand: a button or a finger down on it, or the wheel turning over it.
 *
 * Heard on the map's own box, and not from React Flow, which says nothing of a drag of the overview map.
 *
 * @module     local_dimensions/hubv2/usehand
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {RefObject} from 'react';

/** How long after the last of it the map is let go of, in milliseconds: a wheel says no end, and a drag ends after its button. */
const LET_GO = 200;

/**
 * Follow the hand on the map while it is drawn.
 *
 * @param {object} canvas The map's box.
 * @param {boolean} drawn Whether the map is drawn.
 * @param {Function} onRest Told each time the map is let go of; the latest one is called.
 * @returns {Function} Whether somebody has it now.
 */
export const useHand = (canvas: RefObject<HTMLElement | null>, drawn: boolean, onRest: () => void): (() => boolean) => {
    const held = useRef(false);
    const rest = useRef(onRest);
    rest.current = onRest;
    useEffect(() => {
        const box = canvas.current;
        if (!drawn || !box) {
            return undefined;
        }
        let pressed = false;
        let timer = 0;
        /**
         * Let go of the map after a while, unless it is taken again.
         *
         * @returns {void}
         */
        const letGo = (): void => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                held.current = false;
                rest.current();
            }, LET_GO);
        };
        /**
         * Take a press.
         *
         * @returns {void}
         */
        const press = (): void => {
            window.clearTimeout(timer);
            pressed = true;
            held.current = true;
        };
        /**
         * Take the end of a press, wherever it ends.
         *
         * @returns {void}
         */
        const release = (): void => {
            if (pressed) {
                pressed = false;
                letGo();
            }
        };
        /**
         * Take a turn of the wheel.
         *
         * @returns {void}
         */
        const turn = (): void => {
            held.current = true;
            if (!pressed) {
                letGo();
            }
        };
        const quiet = {capture: true, passive: true};
        box.addEventListener('pointerdown', press, quiet);
        box.addEventListener('wheel', turn, quiet);
        window.addEventListener('pointerup', release, quiet);
        window.addEventListener('pointercancel', release, quiet);
        return () => {
            window.clearTimeout(timer);
            held.current = false;
            box.removeEventListener('pointerdown', press, quiet);
            box.removeEventListener('wheel', turn, quiet);
            window.removeEventListener('pointerup', release, quiet);
            window.removeEventListener('pointercancel', release, quiet);
        };
    }, [canvas, drawn]);
    return useCallback(() => held.current, []);
};
