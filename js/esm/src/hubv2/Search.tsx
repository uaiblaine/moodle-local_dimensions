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
 * The tree's search: a field, and its hits in a list under it. Choosing a hit reveals it on the
 * canvas (its ancestors opened, loading as needed), selects it and centres it.
 *
 * It stands in the workspace's bar and, where the bar has no room for it, in the popover its button opens (Bar.tsx). While a press
 * links two it stands in a popover of its own (LinkSearch.tsx), where it stays as it is once a hit was chosen: the next one is
 * chosen from the same list, and what closes it is what closes the popover.
 *
 * @module     local_dimensions/hubv2/Search
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import type {FocusEvent, KeyboardEvent, ReactNode, RefObject} from 'react';
import {notifyError} from './amd';
import {track} from './pending';
import {search} from './repository';
import {fillCount} from './strings';
import type {Labels} from './strings';
import type {PathItem} from './types';

/** The wait after the last key before the search runs, in milliseconds. */
const DEBOUNCE_MS = 300;

/** The shortest text the service searches for (search_structure::MIN_QUERY_LENGTH). */
const MIN_QUERY = 2;

/** The search's props. */
export type SearchProps = {
    labels: Labels,
    frameworkid: number,
    onChoose: (item: PathItem) => void,
    // The field, for what opens the search with the focus on it.
    fieldRef?: RefObject<HTMLInputElement | null>,
    // Whether the hits stay after one was chosen, and until what is around the search is closed.
    stays?: boolean,
    // The competency that is no hit, and what is said at the end of one, '' for nothing.
    leaves?: number | null,
    note?: (id: number) => string,
};

/**
 * What stands under a hit's name: its ID number and where it is, whichever there is.
 *
 * @param {object} item The hit.
 * @returns {string} The words, empty for none.
 */
const underName = (item: PathItem): string => [item.idnumber, item.path].filter(Boolean).join(' · ');

/**
 * The search.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The field and its hits.
 */
const Search = ({labels, frameworkid, onChoose, fieldRef, stays = false, leaves = null, note}: SearchProps): ReactNode => {
    const [query, setQuery] = useState('');
    const [hits, setHits] = useState<{items: PathItem[], total: number} | null>(null);
    const [open, setOpen] = useState(false);
    const listid = useId();
    const fieldid = useId();
    const box = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const asked = useRef(0);
    // Escape closed the results: an answer still on its way keeps them closed until the next text or visit.
    const dismissed = useRef(false);

    useEffect(() => {
        const text = query.trim();
        // Every change of the text retires the answer still on its way, a cleared text included.
        const ask = ++asked.current;
        if (text.length < MIN_QUERY) {
            setHits(null);
            return undefined;
        }
        const timer = window.setTimeout(() => {
            track('search', search(frameworkid, text))
                .then((answer) => {
                    if (ask === asked.current) {
                        setHits(answer);
                        // A reader who left meanwhile finds the results on coming back to the field.
                        setOpen(!dismissed.current && (box.current?.contains(document.activeElement) ?? false));
                    }
                    return null;
                })
                .catch(notifyError);
        }, DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [query, frameworkid]);

    // A press outside the search closes the results.
    useEffect(() => {
        if (!open || stays) {
            return undefined;
        }
        /**
         * Close on a press outside.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            if (!box.current?.contains(event.target as Node | null)) {
                setOpen(false);
            }
        };
        document.addEventListener('pointerdown', onPointer, true);
        return () => document.removeEventListener('pointerdown', onPointer, true);
    }, [open, stays]);

    /**
     * Close the results when the focus goes to a control outside the search.
     *
     * Not when it goes to nothing: Safari gives a pressed button no focus, so a press on a result would close
     * the list before it lands.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    const onBlur = (event: FocusEvent): void => {
        if (!stays && event.relatedTarget && !box.current?.contains(event.relatedTarget)) {
            setOpen(false);
        }
    };

    /**
     * Take the Escape that closes the results: what is around the search has another use for one, the picks to release or the
     * popover to close. With no results there it is not the search's, nor where they stay.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const dismiss = (event: KeyboardEvent): void => {
        if (stays) {
            return;
        }
        if (open && hits !== null) {
            // A search field clears itself on it.
            event.preventDefault();
            event.stopPropagation();
        }
        dismissed.current = true;
        setOpen(false);
    };

    /**
     * Arrow down moves into the hits; Escape closes them.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
            dismiss(event);
        } else if (event.key === 'ArrowDown' && open && list.current) {
            event.preventDefault();
            list.current.querySelector('button')?.focus();
        }
    };

    /**
     * Move between hits with the arrows; Escape goes back to the field.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onListKeyDown = (event: KeyboardEvent<HTMLUListElement>): void => {
        const buttons = [...(list.current?.querySelectorAll('button') ?? [])];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = event.key === 'ArrowDown' ? Math.min(index + 1, buttons.length - 1) : index - 1;
            (next < 0 ? document.getElementById(fieldid) : buttons[next])?.focus();
        } else if (event.key === 'Escape' && !stays) {
            // The field opens the results when it takes the focus, so they are closed after it.
            document.getElementById(fieldid)?.focus();
            dismiss(event);
        }
    };

    const shown = open && hits !== null;
    const listed = hits?.items.filter(({id}) => id !== leaves) ?? [];
    return (
        <div ref={box} className="local-dimensions-hubv2-search" onBlur={onBlur}>
            <label className="visually-hidden" htmlFor={fieldid}>{labels.hubv2_search}</label>
            <i className="fa fa-magnifying-glass local-dimensions-hubv2-search-icon" aria-hidden="true" />
            <input
                ref={fieldRef}
                id={fieldid}
                type="search"
                className="local-dimensions-hubv2-search-field"
                placeholder={labels.managecompetencies_searchplaceholder}
                value={query}
                autoComplete="off"
                aria-expanded={shown}
                aria-controls={listid}
                onChange={(event) => {
                    dismissed.current = false;
                    setQuery(event.target.value);
                }}
                onFocus={() => {
                    dismissed.current = false;
                    setOpen(hits !== null);
                }}
                onKeyDown={onKeyDown}
            />
            <div className="visually-hidden" aria-live="polite">
                {hits !== null ? fillCount(labels, 'hubv2_searchresults', hits.total) : ''}
            </div>
            {shown ? (
                <div className="local-dimensions-hubv2-search-results">
                    {/* The one that is left out matched: it was chosen from here. */}
                    {hits.items.length === 0 ? <p className="text-muted small m-2">{labels.hubv2_searchnone}</p> : null}
                    <ul id={listid} ref={list} className="list-unstyled mb-0" onKeyDown={onListKeyDown}>
                        {listed.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className="local-dimensions-hubv2-search-hit"
                                    onClick={(event) => {
                                        // Where the list stays the second click of a double click would be another choice.
                                        if (stays && event.detail > 1) {
                                            return;
                                        }
                                        setOpen(stays);
                                        onChoose(item);
                                    }}
                                >
                                    <span className="local-dimensions-hubv2-search-name">{item.shortname}</span>
                                    {underName(item) ? (
                                        <span className="local-dimensions-hubv2-search-path">{underName(item)}</span>
                                    ) : null}
                                    {note?.(item.id) ? (
                                        <span className="local-dimensions-hubv2-search-note">{note(item.id)}</span>
                                    ) : null}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
};

export default Search;
