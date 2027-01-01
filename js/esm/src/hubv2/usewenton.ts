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
/**
 * Whoever waits for something that will take the focus, and goes elsewhere meanwhile: it is theirs no more from then on, however
 * long it takes and wherever the focus is by the time it comes. What they type is for where they are, and on a card its letters
 * are commands.
 *
 * A layer that closes as the wait begins gives the focus back first: who waits is where they are once that is drawn.
 *
 * @module     local_dimensions/hubv2/usewenton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';

/**
 * Tell as soon as the person takes the focus elsewhere while something waits.
 *
 * @param {Function} waits Whether anything does, as of now.
 * @param {Function} went What is done once they went.
 * @returns {void}
 */
export const useWentOn = (waits: () => boolean, went: () => void): void => {
    const latest = useRef({waits, went});
    latest.current = {waits, went};
    // What had the focus as the wait began, null while nothing waits.
    const from = useRef<{had: Element | null} | null>(null);
    useEffect(() => {
        /**
         * Take the focus that comes to anything else.
         *
         * @param {object} event The event.
         * @returns {void}
         */
        const onFocus = ({target}: FocusEvent): void => {
            if (from.current && target !== from.current.had && latest.current.waits()) {
                from.current = null;
                latest.current.went();
            }
        };
        document.addEventListener('focusin', onFocus);
        return () => document.removeEventListener('focusin', onFocus);
    }, []);
    useEffect(() => {
        from.current = waits() ? from.current ?? {had: document.activeElement} : null;
    });
};
