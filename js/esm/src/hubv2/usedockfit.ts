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
 * Whether the bulk dock's actions have room on one line.
 *
 * No width is written anywhere, since the words of two languages differ: what the whole row takes is measured while it is drawn,
 * before it is painted, and kept to know when there is room for it again.
 *
 * @module     local_dimensions/hubv2/usedockfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';

/**
 * Whether the actions are to be folded.
 *
 * @param {object} row The ref of what holds the buttons, which has no more room than the dock itself.
 * @param {boolean} asked Whether it is asked: a dock that is one line whatever its room has nothing to measure.
 * @returns {boolean} Whether they have no room on one line.
 */
export const useDockFit = (row: RefObject<HTMLElement | null>, asked: boolean = true): boolean => {
    const [narrow, setNarrow] = useState(false);
    // What the whole row takes; measured anew each time it is drawn whole.
    const whole = useRef(0);
    useLayoutEffect(() => {
        const element = row.current;
        const box = element?.parentElement;
        if (!asked || !element || !box) {
            return undefined;
        }
        /**
         * See whether they have room.
         *
         * @returns {void}
         */
        const fit = (): void => {
            const [style, around] = [window.getComputedStyle(element), window.getComputedStyle(box)];
            if (!narrow) {
                const buttons = [...element.children] as HTMLElement[];
                whole.current = buttons.reduce((sum, button) => sum + button.offsetWidth, 0)
                    + (parseFloat(style.columnGap) || 0) * Math.max(0, buttons.length - 1);
            }
            const room = box.clientWidth - (parseFloat(around.paddingLeft) || 0) - (parseFloat(around.paddingRight) || 0);
            setNarrow(whole.current > room);
        };
        fit();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
        observer?.observe(box);
        return () => observer?.disconnect();
    }, [row, narrow, asked]);
    return narrow;
};
