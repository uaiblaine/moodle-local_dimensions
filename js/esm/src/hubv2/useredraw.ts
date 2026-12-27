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
 * Whoever is on the page answers when the tab is about to draw itself again: at once, or when what is open is closed.
 *
 * The tab asks by an event (selection.REDRAW_EVENT), since the one that asked for the drawing may be gone. The workspace over
 * a structure and the one with none (EmptyHub.tsx) both listen, each with what it may have open: with nobody listening the tab
 * draws at once, over a form being filled in or a list being read.
 *
 * @module     local_dimensions/hubv2/useredraw
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {REDRAW_EVENT} from './selection';
import {whenFree} from './whenfree';

/** What holds a drawing back, and what is done before it. */
export type RedrawHost = {
    // Whether something is open that the drawing would throw away, asked each time.
    busy: () => boolean,
    // Run right before the tab is drawn again, for what would go with this workspace.
    before?: () => void,
};

/**
 * Listen for the tab, and look again whenever something may have closed.
 *
 * @param {object} host What holds a drawing back.
 * @param {Array} open Everything that may be open, as it is now: a change of any of them is when to look again.
 * @returns {boolean} Whether a drawing waits.
 */
export const useRedraw = (host: RedrawHost, open: unknown[]): boolean => {
    const latest = useRef(host);
    latest.current = host;
    const [waits, setWaits] = useState(false);
    const redraw = useMemo(() => whenFree(() => latest.current.busy()), []);
    useEffect(() => redraw.settle(), [redraw, ...open]);
    useEffect(() => {
        /**
         * Take what the tab is about to draw, whoever asked for it: this workspace, one shown before it, or the tab.
         *
         * @param {object} event The event, its detail {task}.
         * @returns {void}
         */
        const onRedraw = (event: Event): void => {
            event.preventDefault();
            const {task} = (event as CustomEvent<{task: () => void}>).detail;
            let [done, waited] = [false, false];
            redraw.run(() => {
                done = true;
                if (waited) {
                    setWaits(false);
                }
                latest.current.before?.();
                task();
            });
            if (!done) {
                waited = true;
                setWaits(true);
            }
        };
        document.addEventListener(REDRAW_EVENT, onRedraw);
        return () => document.removeEventListener(REDRAW_EVENT, onRedraw);
    }, [redraw]);
    return waits;
};
