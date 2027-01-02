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
 * Whether anything that was asked for is being written still: what draws the tab anew waits for it, or nobody would be told how it
 * ended.
 *
 * @module     local_dimensions/plans/useworking
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef, useState} from 'react';

/** Counts a task until it ended, whichever way, and answers with it. */
export type Hold = <T>(task: Promise<T>) => Promise<T>;

/**
 * What is being written.
 *
 * @returns {object} Whether anything is, as drawn and as of this moment, and what counts a task. But for `working` it is the same
 *     on every draw.
 */
export const useWorking = (): {working: boolean, busy: () => boolean, hold: Hold} => {
    const [count, setCount] = useState(0);
    const now = useRef(0);
    const ways = useMemo(() => {
        /**
         * Count one more, or one less.
         *
         * @param {number} step Which.
         * @returns {void}
         */
        const step = (step: 1 | -1): void => {
            now.current += step;
            setCount(now.current);
        };
        return {
            /**
             * Whether anything is being written.
             *
             * @returns {boolean} Whether it is.
             */
            busy: () => now.current > 0,
            /**
             * Count a task.
             *
             * @param {Promise} task It.
             * @returns {Promise} It.
             */
            hold: <T>(task: Promise<T>): Promise<T> => {
                step(1);
                return task.finally(() => step(-1));
            },
        };
    }, []);
    return {working: count > 0, ...ways};
};
