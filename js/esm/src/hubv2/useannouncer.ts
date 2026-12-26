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
 * What the workspace says to assistive technology, through its one live region.
 *
 * A live region is read when its text changes: the same words twice, as when the same field is set again on the same competencies,
 * would be heard once. They are taken away first then, and come back in the next frame.
 *
 * @module     local_dimensions/hubv2/useannouncer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';

/**
 * The announcer.
 *
 * @returns {object} The region's words, and what says something.
 */
export const useAnnouncer = (): {words: string, announce: (message: string) => void} => {
    const [words, setWords] = useState('');
    // What the region has, or is about to have.
    const last = useRef('');
    const frame = useRef(0);
    const announce = useCallback((message: string): void => {
        window.cancelAnimationFrame(frame.current);
        if (message !== '' && message === last.current) {
            setWords('');
            frame.current = window.requestAnimationFrame(() => setWords(message));
            return;
        }
        last.current = message;
        setWords(message);
    }, []);
    useEffect(() => () => window.cancelAnimationFrame(frame.current), []);
    return {words, announce};
};
