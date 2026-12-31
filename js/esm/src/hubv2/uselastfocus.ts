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
 * Which card of the map had the focus last, once it has gone elsewhere too. A dialogue, the commands or the list of the keys give
 * it back to the element that had it as they opened: had a large map let go of that meanwhile, the selected card would have it, and
 * the next key would act on another competency.
 *
 * It is the one the focus is on still while the Tab stop waits for another card to be made: a key held meanwhile is heard there.
 *
 * @module     local_dimensions/hubv2/uselastfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {RefObject} from 'react';
import {CARD_NODE} from './usefingers';

/**
 * The card.
 *
 * @param {object} canvas The map's box.
 * @returns {string|null} Its key, null before any had it.
 */
export const useLastFocus = (canvas: RefObject<HTMLElement | null>): string | null => {
    const [last, setLast] = useState<string | null>(null);
    useEffect(() => {
        const box = canvas.current;
        /**
         * Take the focus coming to something on the map.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        const note = ({target}: FocusEvent): void => {
            const key = (target as Element).closest<HTMLElement>(CARD_NODE)?.dataset.id;
            if (key !== undefined) {
                setLast(key);
            }
        };
        box?.addEventListener('focusin', note);
        return () => box?.removeEventListener('focusin', note);
    }, [canvas]);
    return last;
};
