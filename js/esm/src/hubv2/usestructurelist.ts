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
 * Reads the structures' list for the picker, a page at a time, and keeps it in step with what is done from it.
 *
 * An answer counts only while it is the last thing asked: one to an older text is thrown away, and so is one that was on its
 * way when a structure was hidden, which may be older than that. Rows read again are as many as there were, so what the
 * person is on stays under them. Each reading from the first row says what the structure shown is now (structurelist.ts
 * shownIn()): the bar, the tree and the card follow it.
 *
 * @module     local_dimensions/hubv2/usestructurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import {load, notifyError} from './amd';
import {track} from './pending';
import {listStructures} from './repository';
import {PAGE, PAGE_MOST, answers, begin, change, grow, left, nextFrom, shownIn} from './structurelist';
import type {StructureList, StructureQuery} from './structurelist';
import type {StructureItem, StructurePage, Structures} from './types';

/** The wait after the last key before the search runs, in milliseconds. */
export const DEBOUNCE_MS = 300;

/** What the list is of, and who is told of the structure shown. */
export type StructureListHost = {
    structures: Structures,
    currentid: number,
    // What is searched for as it opens.
    text: string,
    onShown: (item: StructureItem) => void,
    onGone: () => void,
};

/** The list as it is read. */
export type StructureListState = {
    text: string,
    // Whether hidden ones are listed; null until the saved choice is known, and nothing is asked before.
    withhidden: boolean | null,
    list: StructureList | null,
    // Whether the rows answer the text in the field.
    answered: boolean,
    reading: boolean,
    failed: boolean,
    search: (text: string) => void,
    showHidden: (on: boolean) => void,
    more: () => void,
    // Read the same rows again, and after a failure those that did not come.
    again: () => void,
    // A structure was hidden or shown: its row says so and stays.
    changed: (id: number, visible: boolean) => void,
};

/**
 * Read the list.
 *
 * @param {object} host What it is of.
 * @returns {object} The list, and what changes it.
 */
export const useStructureList = (host: StructureListHost): StructureListState => {
    const {structures: {contextid, children}, currentid} = host;
    const latest = useRef(host);
    latest.current = host;
    const [text, setText] = useState(host.text);
    const [withhidden, setWithhidden] = useState<boolean | null>(null);
    const [list, setList] = useState<StructureList | null>(null);
    const listRef = useRef<StructureList | null>(null);
    const [reading, setReading] = useState(true);
    const readingRef = useRef(true);
    const [failed, setFailed] = useState(false);
    // Another reading of the same question, how many rows it is to bring, and how long the next one waits for another key.
    const [turn, setTurn] = useState(0);
    const wanted = useRef(PAGE);
    const pace = useRef(0);
    const asks = useRef(0);
    const query = text.trim();

    /**
     * Say whether something is on its way.
     *
     * @param {boolean} on Whether it is.
     * @returns {void}
     */
    const setBusy = (on: boolean): void => {
        readingRef.current = on;
        setReading(on);
    };

    /**
     * Change the list.
     *
     * @param {object} next The list.
     * @returns {void}
     */
    const commit = (next: StructureList): void => {
        listRef.current = next;
        setList(next);
    };

    /**
     * Read the same question again, once.
     *
     * @param {number} rows How many rows are wanted.
     * @returns {void}
     */
    const readAgain = (rows: number): void => {
        wanted.current = Math.max(PAGE, rows);
        pace.current = 0;
        asks.current++;
        setBusy(true);
        setFailed(false);
        setTurn((count) => count + 1);
    };

    useEffect(() => {
        load('local_dimensions/central/preferences')
            .then((preferences) => setWithhidden(preferences.getDisplay().structure.showhidden === true))
            .catch((error: unknown) => {
                setWithhidden(false);
                return notifyError(error);
            });
    }, []);

    useEffect(() => {
        if (withhidden === null) {
            return undefined;
        }
        const ask = ++asks.current;
        const asked: StructureQuery = {text: query, withhidden, currentid};
        // A question of its own starts from one page.
        const rows = answers(listRef.current, asked) ? wanted.current : PAGE;
        /**
         * Ask the service for some rows.
         *
         * @param {number} limitfrom How many to pass over.
         * @param {number} missing How many are wanted.
         * @returns {Promise} Resolves with the page.
         */
        const page = (limitfrom: number, missing: number): Promise<StructurePage> => listStructures({
            contextid, children, query, showhidden: withhidden, currentid, limitfrom, limitnum: Math.min(missing, PAGE_MOST),
        });
        /**
         * Read the rows.
         *
         * @returns {Promise} Resolves once they are in the list, or are no longer wanted.
         */
        const read = async(): Promise<void> => {
            const first = await page(0, rows);
            let next = begin(asked, first);
            while (ask === asks.current && next.items.length < rows && left(next) > 0) {
                const longer = grow(next, await page(nextFrom(next), rows - next.items.length));
                if (!longer) {
                    break;
                }
                next = longer;
            }
            if (ask !== asks.current) {
                return;
            }
            commit(next);
            setBusy(false);
            setFailed(false);
            const shown = shownIn(asked, first);
            if (shown === 'gone') {
                latest.current.onGone();
            } else if (shown) {
                latest.current.onShown(shown);
            }
        };
        setBusy(true);
        const timer = window.setTimeout(() => {
            track('structures', read()).catch(() => {
                if (ask === asks.current) {
                    setBusy(false);
                    setFailed(true);
                }
            });
        }, pace.current);
        return () => {
            asks.current++;
            window.clearTimeout(timer);
        };
    }, [query, withhidden, contextid, children, currentid, turn]);

    return {
        text, withhidden, list, reading, failed,
        answered: withhidden !== null && answers(list, {text: query, withhidden, currentid}),
        /**
         * Search for a text, once the person has stopped typing.
         *
         * @param {string} next The text.
         * @returns {void}
         */
        search: (next) => {
            pace.current = next.trim() === '' ? 0 : DEBOUNCE_MS;
            setText(next);
        },
        /**
         * Show the hidden structures or leave them out, and keep the choice, which the classic list shares.
         *
         * @param {boolean} on Whether they are shown.
         * @returns {void}
         */
        showHidden: (on) => {
            pace.current = 0;
            setWithhidden(on);
            load('local_dimensions/central/preferences')
                .then((preferences) => preferences.saveDisplay({structure: {showhidden: on}})).catch(notifyError);
        },
        /**
         * Bring the next page. When the list is not the one it was, its rows are read again with those that were asked for.
         *
         * @returns {void}
         */
        more: () => {
            const rows = listRef.current;
            if (readingRef.current || !rows || left(rows) === 0) {
                return;
            }
            wanted.current = rows.items.length + PAGE;
            const ask = ++asks.current;
            const {text: said, withhidden: all} = rows.asked;
            setBusy(true);
            setFailed(false);
            track('structures', listStructures({
                contextid, children, query: said, showhidden: all, currentid, limitfrom: nextFrom(rows), limitnum: PAGE,
            })).then((answer) => {
                if (ask !== asks.current) {
                    return null;
                }
                const longer = grow(rows, answer);
                if (longer) {
                    commit(longer);
                    setBusy(false);
                } else {
                    readAgain(wanted.current);
                }
                return null;
            }, () => {
                if (ask === asks.current) {
                    setBusy(false);
                    setFailed(true);
                }
                return null;
            }).catch(notifyError);
        },
        /**
         * Read the rows again, with those a failure kept away.
         *
         * @returns {void}
         */
        again: () => readAgain(failed ? wanted.current : listRef.current?.items.length ?? 0),
        /**
         * Take a structure's new visibility.
         *
         * @param {number} id The structure.
         * @param {boolean} visible Whether it is visible now.
         * @returns {void}
         */
        changed: (id, visible) => {
            if (listRef.current) {
                commit(change(listRef.current, id, visible));
            }
            if (readingRef.current) {
                // What is on its way may have been read before this was written.
                readAgain(listRef.current?.items.length ?? 0);
            }
        },
    };
};
