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
 * The imports whose window was closed while they went on.
 *
 * An import is one request, which ends with the page or with the server's answer, whatever the person looks at meanwhile: the tab
 * may be drawn again over another structure, so this is the page's and not a workspace's.
 *
 * What it made is told by the workspace that is on the page as it ends, which knows what it shows, and by the page when none is.
 *
 * Core never settles some requests. One is taken for lost after OUT_FOR, and said to be: its line would stay up for good.
 *
 * @module     local_dimensions/hubv2/importing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useSyncExternalStore} from 'react';
import {tellOnceFree} from './untold';

/** How long an import may stay without an answer, in milliseconds: 3,000 rows take about one minute. */
export const OUT_FOR = 600000;

/** How many are out, and who is told when that changes. */
let out = 0;
const listeners = new Set<() => void>();

/**
 * Count one more, or one less.
 *
 * @param {number} by The difference.
 * @returns {void}
 */
const count = (by: number): void => {
    out += by;
    listeners.forEach((listener) => listener());
};

/**
 * An import goes on without its window.
 *
 * @param {Function} lost Run once it was waited for in vain.
 * @returns {Function} Call it once the server has answered, or cannot any more.
 */
export const leaveImport = (lost: () => void): (() => void) => {
    let over = false;
    let timer = 0;
    /**
     * Take it out, once.
     *
     * @returns {void}
     */
    const end = (): void => {
        if (!over) {
            over = true;
            window.clearTimeout(timer);
            count(-1);
        }
    };
    timer = window.setTimeout(() => {
        end();
        lost();
    }, OUT_FOR);
    count(1);
    return end;
};

/**
 * Hear of each change.
 *
 * @param {Function} listener Told of it.
 * @returns {Function} Stops telling.
 */
const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

/**
 * Whether an import goes on that no window tells of.
 *
 * @returns {boolean} Whether one does.
 */
export const useImporting = (): boolean => useSyncExternalStore(subscribe, () => out > 0);

/** What an import made or updated: the structure, how many competencies it wrote, and the context it was sent to, with its name. */
export type Imported = {frameworkid: number, count: number, contextid: number, place: string};

/** A workspace that can tell of one, while it is on the page. */
type Teller = {here: () => boolean, tell: (made: Imported) => void};

/** The workspaces, the last one drawn at the end. */
const tellers = new Set<Teller>();

/**
 * Tell what an import made whose window was closed, by whichever workspace is on the page once it can be told.
 *
 * @param {object} made What it made.
 * @param {Function} elsewhere Tells it where there is no workspace.
 * @returns {void}
 */
export const tellImported = (made: Imported, elsewhere: () => void): void => tellOnceFree(() => {
    const teller = [...tellers].filter(({here}) => here()).pop();
    if (teller) {
        teller.tell(made);
    } else {
        elsewhere();
    }
});

/**
 * Tell of the imports that end while this workspace is on the page, whichever asked for them.
 *
 * @param {object} teller Whether it is on the page, and what tells of one; read again each time.
 * @returns {void}
 */
export const useImported = (teller: Teller): void => {
    const latest = useRef(teller);
    latest.current = teller;
    useEffect(() => {
        const mine: Teller = {
            /**
             * Whether this workspace is on the page.
             *
             * @returns {boolean} Whether it is.
             */
            here: () => latest.current.here(),
            /**
             * Tell of one.
             *
             * @param {object} made What it made.
             * @returns {void}
             */
            tell: (made) => latest.current.tell(made),
        };
        tellers.add(mine);
        return () => {
            tellers.delete(mine);
        };
    }, []);
};
