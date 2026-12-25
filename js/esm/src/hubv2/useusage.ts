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
 * Asks where the selected competency is used, and holds the answers (usage.ts).
 *
 * The courses and the plan templates are asked for at once, in one request. The activities wait until the selection has
 * rested: the server opens each of their courses, and somebody running through the tree with the arrows looks at none of
 * them. A failure is said in the panel, in its place, and never as an error of the page.
 *
 * Nothing is asked for while the panel is hidden or the checker fills it, as nothing else shows it: what the selection
 * wants is noted, and asked for once, when it can be seen. The requests leave from an effect, so that a selection that
 * itself closes the checker is already known to have done so.
 *
 * @module     local_dimensions/hubv2/useusage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useReducer, useRef} from 'react';
import {track} from './pending';
import {readUsage} from './repository';
import {FEW, failedKinds, offeredKinds, startUsage, usageReducer} from './usage';
import type {UsageState} from './usage';
import type {AccessWord, UsageAccess, UsageKind} from './types';

/** How long a selection rests before its activities are asked for, in milliseconds. */
export const REST_MS = 250;

/** The selection's usage, and what asks for it. */
export type UsageReader = {
    state: UsageState,
    // Ask for a competency's usage; the same one again keeps what is shown until the answers replace it.
    read: (competencyid: number) => void,
    // Ask again for what could not be read.
    retry: () => void,
    // Take the access word another reader of the service was given.
    tell: (kind: UsageKind, access: AccessWord) => void,
    // Nothing is selected.
    clear: () => void,
};

/** What is to be asked for: the kinds of a competency's usage, and for which selection. */
type Wanted = {ask: number, competencyid: number, kinds: UsageKind[]};

/**
 * The selection's usage.
 *
 * @param {object} access The viewer's words, from the page.
 * @param {boolean} shown Whether the panel is drawn and shows the selection.
 * @returns {object} The usage and what asks for it.
 */
export const useUsage = (access: UsageAccess, shown: boolean): UsageReader => {
    const [state, send] = useReducer(usageReducer, access, startUsage);
    const latest = useRef(state);
    latest.current = state;
    const asked = useRef(0);
    // What waits to be shown, and the activities that wait for the selection to rest, with what ends that wait.
    const wanted = useRef<Wanted | null>(null);
    const resting = useRef<{wanted: Wanted, end:() => void} | null>(null);

    /**
     * End the rest, nothing asked for.
     *
     * @returns {object|null} What it was for, null when nothing was resting.
     */
    const endRest = useCallback((): Wanted | null => {
        const rest = resting.current;
        resting.current = null;
        rest?.end();
        return rest?.wanted ?? null;
    }, []);

    const ask = useCallback(({ask: ticket, competencyid, kinds}: Wanted): void => {
        if (kinds.length === 0) {
            return;
        }
        track('usage', readUsage(kinds.map((kind) => ({competencyid, kind, limitnum: FEW}))).then((answers) => {
            answers.forEach((answer, position) =>
                send({type: 'answer', ask: ticket, kind: kinds[position], answer, origin: window.location.origin}));
            return null;
        })).catch(() => null);
    }, []);

    const askAll = useCallback((all: Wanted): void => {
        ask({...all, kinds: all.kinds.filter((kind) => kind !== 'activities')});
        if (!all.kinds.includes('activities')) {
            return;
        }
        const activities: Wanted = {...all, kinds: ['activities']};
        // Held on the page's pending counter: until then nothing else says that a request is to come.
        track('usage', new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => {
                resting.current = null;
                ask(activities);
                resolve();
            }, REST_MS);
            resting.current = {
                wanted: activities,
                /**
                 * End the rest.
                 *
                 * @returns {void}
                 */
                end: () => {
                    window.clearTimeout(timer);
                    resolve();
                },
            };
        })).catch(() => null);
    }, [ask]);

    // What the selection wants is asked for once it is drawn and shown; a panel hidden or covered during the rest takes the
    // activities back.
    useEffect(() => {
        if (!shown) {
            wanted.current = endRest() ?? wanted.current;
            return;
        }
        const now = wanted.current;
        wanted.current = null;
        if (now) {
            askAll(now);
        }
    }, [shown, state.ask, askAll, endRest]);

    const read = useCallback((competencyid: number): void => {
        const ticket = ++asked.current;
        endRest();
        wanted.current = {ask: ticket, competencyid, kinds: offeredKinds(latest.current.access)};
        send({type: 'select', ask: ticket, competencyid});
    }, [endRest]);

    const retry = useCallback((): void => {
        const {competencyid} = latest.current;
        const kinds = failedKinds(latest.current);
        if (competencyid !== null && kinds.length > 0) {
            send({type: 'retry', ask: asked.current});
            askAll({ask: asked.current, competencyid, kinds});
        }
    }, [askAll]);

    const tell = useCallback((kind: UsageKind, word: AccessWord): void => send({type: 'access', kind, access: word}), []);

    const clear = useCallback((): void => {
        endRest();
        wanted.current = null;
        send({type: 'clear', ask: ++asked.current});
    }, [endRest]);

    useEffect(() => () => {
        endRest();
    }, [endRest]);
    return useMemo(() => ({state, read, retry, tell, clear}), [state, read, retry, tell, clear]);
};
