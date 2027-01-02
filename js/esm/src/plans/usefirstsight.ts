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
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
/**
 * The open template's row as the list is first drawn: the list's pane may be taller than what the window shows, and the row under
 * the window's end, or cut by it. The pane alone scrolls for it, never the page, once, and not for whoever has done anything
 * meanwhile.
 *
 * @module     local_dimensions/plans/usefirstsight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {bringIntoSight} from '../hubv2/scroller';

/** What says that the person scrolled, pressed or took the focus somewhere. */
const DOES = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'focusin'] as const;

/** The list. */
export type FirstSightHost = {
    // The tree of the rows, inside the pane that scrolls.
    list: RefObject<HTMLElement | null>,
    // The open template, and how many rows are drawn.
    open: number,
    rows: number,
};

/**
 * Bring the open template's row into sight with the first rows that are drawn.
 *
 * @param {object} host The list.
 * @returns {void}
 */
export const useFirstSight = ({list, open, rows}: FirstSightHost): void => {
    const done = useRef(false);
    useEffect(() => {
        /**
         * Leave the list as the person has it.
         *
         * @returns {void}
         */
        const leave = (): void => {
            done.current = true;
        };
        const options = {capture: true, passive: true};
        DOES.forEach((type) => window.addEventListener(type, leave, options));
        return () => DOES.forEach((type) => window.removeEventListener(type, leave, options));
    }, []);
    useEffect(() => {
        if (done.current || rows === 0) {
            return;
        }
        done.current = true;
        const row = list.current?.querySelector<HTMLElement>(`[role="treeitem"][data-key="${open}"]`);
        const pane = list.current?.parentElement;
        if (row && pane) {
            bringIntoSight(pane, row, 0, 'never');
        }
    });
};
