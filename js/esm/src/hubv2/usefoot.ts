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
 * The room under the tree's last row for the message about a move, which lies over it.
 *
 * It is given at once and taken back only as far as nobody stands in it: taken from under a list scrolled to its end, the
 * browser would pull the list down, and another row would be under a pointer that never moved.
 *
 * @module     local_dimensions/hubv2/usefoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useState} from 'react';
import type {RefObject} from 'react';
import {scrollerOf} from './scroller';

/**
 * The room to leave.
 *
 * @param {object} list The list's ref.
 * @param {number} covered How much of the list's foot is covered now, in pixels.
 * @returns {number} The room, in pixels: that much, or what was left before and is still in sight.
 */
export const useFoot = (list: RefObject<HTMLElement | null>, covered: number): number => {
    const [left, setLeft] = useState(covered);
    useLayoutEffect(() => {
        if (left <= covered) {
            // Before it is painted.
            setLeft(covered);
            return undefined;
        }
        /**
         * Take back what is below what is in sight.
         *
         * @returns {void}
         */
        const takeBack = (): void => {
            if (list.current) {
                const {scrollHeight, clientHeight, scrollTop} = scrollerOf(list.current);
                const below = Math.max(0, Math.floor(scrollHeight - clientHeight - scrollTop));
                setLeft((room) => Math.max(covered, room - below));
            }
        };
        takeBack();
        // Whatever scrolls the list, itself or the page: a scroll does not bubble.
        document.addEventListener('scroll', takeBack, true);
        return () => document.removeEventListener('scroll', takeBack, true);
    }, [list, covered, left]);
    return left;
};
