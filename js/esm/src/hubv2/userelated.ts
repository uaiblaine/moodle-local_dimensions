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
 * What the current competency is related to: its own list, for the panel and the map's lines.
 *
 * Only what was asked last counts, whether that is a later selection or what a write brought with it: a list that was read before a
 * relation was made, and comes after it, would take the relation away again. The service reads without the session's lock, so on a
 * site that has such sessions it does not wait for the write.
 *
 * @module     local_dimensions/hubv2/userelated
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useRef, useState} from 'react';
import {notifyError} from './amd';
import type {RelatedState} from './Panel';
import {track} from './pending';
import {relatedTo} from './repository';
import type {PathItem} from './types';

/** The list. */
export type Related = {
    state: RelatedState,
    // Read it. A failure is said in the panel.
    read: (id: number) => void,
    // Take it as it was read with a write.
    put: (items: PathItem[]) => void,
    // Another competency, or none, is current: what is shown and what is on its way are the last one's.
    clear: () => void,
};

/** The list before it is read. */
const WAITING: RelatedState = {status: 'loading', items: []};

/**
 * The current competency's list.
 *
 * @param {Function} told Told of a list that was read and counts, with the competency's id.
 * @returns {object} The list.
 */
export const useRelated = (told?: (id: number, items: PathItem[]) => void): Related => {
    const [state, setState] = useState<RelatedState>(WAITING);
    const latest = useRef(told);
    latest.current = told;
    const last = useRef(0);
    const read = useCallback((id: number): void => {
        const ticket = ++last.current;
        track('related', relatedTo(id)).then((items): RelatedState => ({status: 'ready', items}), (): RelatedState =>
            ({status: 'failed', items: []})).then((answer) => {
            if (ticket === last.current) {
                setState(answer);
                if (answer.status === 'ready') {
                    latest.current?.(id, answer.items);
                }
            }
            return null;
        }).catch(notifyError);
    }, []);
    const put = useCallback((items: PathItem[]): void => {
        last.current++;
        setState({status: 'ready', items});
    }, []);
    const clear = useCallback((): void => {
        last.current++;
        setState(WAITING);
    }, []);
    return {state, read, put, clear};
};
