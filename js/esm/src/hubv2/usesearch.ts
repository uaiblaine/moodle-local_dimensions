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
 * The search for competencies by a text, for the search of the bar and for the commands' list: when the service is asked, and what
 * there is of its answer.
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text retires the answer that is on its way. What was found before stays until the next answer, so that a
 * list does not go and come at each letter; a search that found nothing, or that failed, says nothing of the next text.
 *
 * @module     local_dimensions/hubv2/usesearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {notifyError} from './amd';
import {isRefusal} from './moves';
import {searchable} from './paletteitems';
import {track} from './pending';
import {search} from './repository';
import type {PathItem} from './types';

/** The wait after the last key before the search runs, in milliseconds. */
const DEBOUNCE_MS = 300;

/** What was found, and for which text. */
export type Found = {query: string, items: PathItem[], total: number};

/** Where the search stands. */
export type SearchState = {
    // Nothing to search for; an answer waited for; an answer; none, since the request was lost.
    status: 'idle' | 'waiting' | 'found' | 'failed',
    // The last answer that found something, or this one's; null for none.
    found: Found | null,
};

/** Nothing searched for. */
const IDLE: SearchState = {status: 'idle', found: null};

/**
 * The search.
 *
 * @param {number} frameworkid The structure.
 * @param {string} query What is in the field.
 * @param {Function} onAnswer Told of each answer that counts, and of a search that failed.
 * @returns {object} Where it stands, and what makes it again.
 */
export const useSearch = (frameworkid: number, query: string, onAnswer?: () => void):
    SearchState & {again: () => void} => {
    const [state, setState] = useState<SearchState>(IDLE);
    const [tries, setTries] = useState(0);
    const text = query.trim();
    // A new function is no new search.
    const answered = useRef(onAnswer);
    answered.current = onAnswer;
    useEffect(() => {
        if (!searchable(text)) {
            setState(IDLE);
            return undefined;
        }
        let retired = false;
        setState(({found}) => ({status: 'waiting', found: found && found.items.length > 0 ? found : null}));
        const timer = window.setTimeout(() => {
            track('search', search(frameworkid, text)).then((answer): SearchState =>
                ({status: 'found', found: {query: text, ...answer}}), (error: unknown): SearchState => {
                // What the server says of a refusal is its own; that there is no answer is said where the hits would be.
                if (!retired && isRefusal(error)) {
                    notifyError(error);
                }
                return {status: 'failed', found: null};
            }).then((next) => {
                if (!retired) {
                    setState(next);
                    answered.current?.();
                }
                return null;
            }).catch(notifyError);
        }, DEBOUNCE_MS);
        return () => {
            retired = true;
            window.clearTimeout(timer);
        };
    }, [text, frameworkid, tries]);
    const again = useCallback((): void => setTries((count) => count + 1), []);
    return {...state, again};
};
