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
 * What is worth saying of a wait: its words, once it has lasted a while. An answer that comes at once is not announced, or whoever
 * listens would hear of every branch that opens.
 *
 * @module     local_dimensions/hubv2/useslowly
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';

/** How long a wait lasts before it is told, in milliseconds. */
export const SLOW = 500;

/**
 * The words of a wait once it has lasted.
 *
 * @param {string} words What is said of it now, empty while nothing is waited for. Other words are another wait.
 * @returns {string} The words to say, empty for none.
 */
export const useSlowly = (words: string): string => {
    const [said, setSaid] = useState('');
    useEffect(() => {
        if (words === '') {
            return undefined;
        }
        const timer = window.setTimeout(() => setSaid(words), SLOW);
        return () => {
            window.clearTimeout(timer);
            setSaid('');
        };
    }, [words]);
    return said === words ? said : '';
};
