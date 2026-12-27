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
 * Runs a search once the text in its field has rested.
 *
 * @module     local_dimensions/hubv2/userested
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import {track} from './pending';

/** The wait after the last key before the search runs, in milliseconds. */
export const DEBOUNCE_MS = 300;

/**
 * Run a search once its text has rested. The page is busy until then, or nothing would say that a request is to come.
 *
 * @param {string} text The text.
 * @param {Function} find Looks for it.
 * @returns {void}
 */
export const useRested = (text: string, find: () => void): void => {
    const latest = useRef(find);
    latest.current = find;
    useEffect(() => {
        /**
         * Drop the wait; replaced once it begins.
         *
         * @returns {void}
         */
        let done = (): void => undefined;
        track('linkswindow', new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => {
                latest.current();
                resolve();
            }, text === '' ? 0 : DEBOUNCE_MS);
            /**
             * Drop the wait.
             *
             * @returns {void}
             */
            done = () => {
                window.clearTimeout(timer);
                resolve();
            };
        })).catch(() => null);
        return () => done();
    }, [text]);
};
