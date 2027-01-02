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
 * What is open over the workspace and its own: a list of the bar, a menu, the list of the keys, the window of where a competency is
 * used, or the one of its position. One of them at a time: what opens closes the one before, and what closes closes itself alone,
 * since another may have been opened by the same press.
 *
 * A width that changes takes the menus and the lists of the bar away with what they hang from.
 *
 * The questions (PlaceQuestion.tsx, usequestion.ts) and a narrow page's sheet are layers besides these, each its own.
 *
 * @module     local_dimensions/plans/uselayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {BarLayer} from '../hubv2/Bar';
import type {UsageKind} from '../hubv2/types';
import type {ListMenu} from './List';
import type {MenuAsk} from './Work';

/** What is open. */
export type Layer = {kind: 'bar', bar: BarLayer} | {kind: 'list', menu: ListMenu} | {kind: 'work', menu: MenuAsk}
    | {kind: 'keys'} | {kind: 'usage', of: UsageKind}
    // Which competency of which template, and what it is called, for when it is gone.
    | {kind: 'position', templateid: number, id: number, name: string};

/** The layers. */
export type Layers = {
    layer: Layer | null,
    open: (layer: Layer) => void,
    // Close what is open when it is of this kind; whatever it is when none is said.
    close: (kind?: Layer['kind']) => void,
    // Whether anything is open, as of this moment.
    isOpen: () => boolean,
};

/**
 * The layers.
 *
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {object} others Closes what else is open, as one opens; it is asked as of that moment.
 * @returns {object} They.
 */
export const useLayers = (stacked: boolean, others: RefObject<() => void>): Layers => {
    const [layer, setLayer] = useState<Layer | null>(null);
    const now = useRef<Layer | null>(null);
    const ways = useMemo((): Omit<Layers, 'layer'> => {
        /**
         * Have something open, or nothing.
         *
         * @param {object|null} next It.
         * @returns {void}
         */
        const put = (next: Layer | null): void => {
            now.current = next;
            setLayer(next);
        };
        return {
            /**
             * Open one.
             *
             * @param {object} next It.
             * @returns {void}
             */
            open: (next) => {
                others.current();
                put(next);
            },
            /**
             * Close one.
             *
             * @param {string} kind Of which kind, any when not said.
             * @returns {void}
             */
            close: (kind) => {
                if (now.current !== null && (kind === undefined || now.current.kind === kind)) {
                    put(null);
                }
            },
            /**
             * Whether one is open.
             *
             * @returns {boolean} Whether it is.
             */
            isOpen: () => now.current !== null,
        };
    }, [others]);
    const was = useRef(stacked);
    useEffect(() => {
        if (was.current !== stacked) {
            was.current = stacked;
            (['bar', 'list', 'work'] as const).forEach(ways.close);
        }
    }, [stacked, ways]);
    return useMemo(() => ({layer, ...ways}), [layer, ways]);
};
