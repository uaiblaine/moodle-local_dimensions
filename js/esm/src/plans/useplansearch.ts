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
 * The search of the bar: when the service is asked, and what there is of its answer (as hubv2/usesearch.ts).
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text, or of where it is searched, retires the answer that is on its way. Enter pressed before the answer
 * waits for it, and is for that text alone.
 *
 * @module     local_dimensions/plans/useplansearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import {isRefusal} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import {searchTemplates} from './repository';
import {placeOf} from './store';
import type {Asked, SearchAnswer} from './types';

/** The wait after the last key before the search runs, in milliseconds. */
export const DEBOUNCE_MS = 300;

/** The shortest text the service looks for (template_list::QUERY_LEAST). */
export const QUERY_LEAST = 2;

/** What was found, and for which text. */
export type PlansFound = SearchAnswer & {query: string};

/** Where the search stands. */
export type PlanSearchState = {
    // Nothing to search for; an answer waited for; an answer; none, since the request was lost or refused.
    status: 'idle' | 'waiting' | 'found' | 'failed',
    // The last answer that found something, or this one's; null for none.
    found: PlansFound | null,
};

/** The search, and what is asked of it. */
export type PlanSearch = PlanSearchState & {
    again: () => void,
    // Enter was pressed: its work is done with the answer to this very text, now or as it comes.
    enter: (run: (found: PlansFound) => void) => void,
    // The person left the field: an Enter that waits is given up.
    leave: () => void,
};

/** Nothing searched for. */
const IDLE: PlanSearchState = {status: 'idle', found: null};

/**
 * Whether an answer found anything.
 *
 * @param {object|null} found The answer.
 * @returns {boolean} Whether it did.
 */
const hasHits = (found: PlansFound | null): boolean =>
    found !== null && found.templates.length + found.competencies.length > 0;

/**
 * The search.
 *
 * @param {object} asked What the list is asked for: the search is of the same place, with the hidden ones or without.
 * @param {string} query What is in the field.
 * @returns {object} Where it stands, and what is asked of it.
 */
export const usePlanSearch = ({scope, withhidden}: Pick<Asked, 'scope' | 'withhidden'>, query: string): PlanSearch => {
    const [state, setState] = useState<PlanSearchState>(IDLE);
    const [tries, setTries] = useState(0);
    const entered = useRef<((found: PlansFound) => void) | null>(null);
    const text = query.trim();
    const contextid = placeOf(scope);
    const children = scope.kind === 'locked';
    useEffect(() => {
        entered.current = null;
        if ([...text].length < QUERY_LEAST) {
            setState(IDLE);
            return undefined;
        }
        let retired = false;
        setState(({found}) => ({status: 'waiting', found: hasHits(found) ? found : null}));
        const timer = window.setTimeout(() => {
            track('plansearch', searchTemplates({contextid, children, query: text, showhidden: withhidden})).then((answer) => {
                if (!retired) {
                    const found = {...answer, query: text};
                    setState({status: 'found', found});
                    const run = entered.current;
                    entered.current = null;
                    run?.(found);
                }
                return null;
            }, (error: unknown) => {
                if (!retired) {
                    setState({status: 'failed', found: null});
                    // What the server says of a refusal is its own; that there is no answer is said where the hits would be.
                    if (isRefusal(error)) {
                        notifyError(error);
                    }
                }
                return null;
            }).catch(notifyError);
        }, DEBOUNCE_MS);
        return () => {
            retired = true;
            window.clearTimeout(timer);
        };
    }, [text, contextid, children, withhidden, tries]);
    const again = useCallback((): void => setTries((count) => count + 1), []);
    const leave = useCallback((): void => {
        entered.current = null;
    }, []);
    /**
     * Do what Enter does with the answer to the text, once there is one.
     *
     * @param {Function} run What it does.
     * @returns {void}
     */
    const enter = (run: (found: PlansFound) => void): void => {
        if (state.status === 'found' && state.found?.query === text) {
            run(state.found);
        } else if (state.status === 'waiting') {
            entered.current = run;
        }
    };
    return {...state, again, enter, leave};
};
