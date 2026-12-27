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

import {useEffect, useId, useMemo, useRef, useState} from 'react';
import type {FocusEvent, KeyboardEvent, ReactNode, RefObject} from 'react';
import {heldKey} from './gestures';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {PathItem} from './types';
import {useSearch} from './usesearch';
import type {Found} from './usesearch';
import {useSlowly} from './useslowly';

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
    // What is in the field at first, and what is told of each change, for whoever keeps it while the search is drawn anew.
    text?: string,
    onText?: (text: string) => void,
};

/**
 * What stands under a hit's name: its ID number and where it is, whichever there is.
 *
 * @param {object} item The hit.
 * @returns {string} The words, empty for none.
 */
const underName = (item: PathItem): string => [item.idnumber, item.path].filter(Boolean).join(' · ');

/** What stands where the hits would be: a picture, words, and what can be done. */
type NoHitsProps = {
    icon: string,
    title: string,
    text?: string,
    button: string,
    onPress: () => void,
};

/**
 * A search that found nothing, or was not made. The search says it to a screen reader in a line of its own.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The empty state.
 */
const NoHits = ({icon, title, text, button, onPress}: NoHitsProps): ReactNode => (
    <div className="local-dimensions-hubv2-oempty" data-region="search-empty">
        <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true"><i className={`fa ${icon}`} /></span>
        <p className="local-dimensions-hubv2-oempty-title">{title}</p>
        {text ? <p className="local-dimensions-hubv2-oempty-text">{text}</p> : null}
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onPress}>{button}</button>
    </div>
);

/**
 * The search.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The field and its hits.
 */
const Search = (props: SearchProps): ReactNode => {
    const {labels, frameworkid, onChoose, fieldRef, stays = false, leaves = null, note, text = '', onText} = props;
    const [query, setQuery] = useState(text);
    const [open, setOpen] = useState(false);
    const listid = useId();
    const fieldid = useId();
    const box = useRef<HTMLDivElement>(null);
    const results = useRef<HTMLDivElement>(null);
    // Escape closed the results: an answer still on its way keeps them closed until the next text or visit.
    const dismissed = useRef(false);

    const {status, found, again} = useSearch(frameworkid, query, () => {
        // A reader who left meanwhile finds the results on coming back to the field, and at once where they stay.
        setOpen(stays || (!dismissed.current && (box.current?.contains(document.activeElement) ?? false)));
    });
    const waiting = status === 'waiting';
    const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : '');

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
        if (open && status !== 'idle') {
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
        } else if (event.key === 'ArrowDown' && open && results.current) {
            event.preventDefault();
            results.current.querySelector('button')?.focus();
        }
    };

    /**
     * Take what is in the field now.
     *
     * @param {string} next The text.
     * @returns {void}
     */
    const write = (next: string): void => {
        setQuery(next);
        onText?.(next);
    };

    /**
     * Move between hits with the arrows; Escape goes back to the field. Where the hits stay a key held on one presses it once.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (stays && heldKey(event)) {
            return;
        }
        const buttons = [...(results.current?.querySelectorAll('button') ?? [])];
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

    const listed = found?.items.filter(({id}) => id !== leaves) ?? [];

    /**
     * Give the focus to the field: what was pressed goes with what it stood in.
     *
     * @returns {void}
     */
    const toField = (): void => document.getElementById(fieldid)?.focus();

    /**
     * What the search has to say where the hits are drawn, in the order it comes to be known. A text that finds only the one
     * that is no hit found something: nothing is said of it.
     *
     * @param {object|null} hits The hits, those of the text before while the next ones are waited for.
     * @returns {ReactNode} It.
     */
    const told = (hits: Found | null): ReactNode => {
        if (status === 'failed') {
            return (
                <NoHits icon="fa-triangle-exclamation" title={labels.hubv2_search_failed} button={labels.hubv2_insights_retry}
                    onPress={() => {
                        toField();
                        again();
                    }} />
            );
        }
        if (hits === null || (waiting && listed.length === 0)) {
            return <p className="local-dimensions-hubv2-search-wait">{labels.hubv2_search_waiting}</p>;
        }
        return hits.items.length > 0 ? null : (
            <NoHits icon="fa-magnifying-glass" title={fill(labels.hubv2_search_none, hits.query)}
                text={labels.hubv2_search_nonehelp} button={labels.hubv2_search_clear} onPress={() => {
                    write('');
                    toField();
                }} />
        );
    };

    // Counted as the answer comes and not again: whoever chooses one of the hits did not ask how many are left.
    const counted = useMemo((): string => {
        const hits = found?.items.filter(({id}) => id !== leaves).length ?? 0;
        return found === null || (hits === 0 && found.items.length > 0) ? ''
            : fillCount(labels, 'hubv2_searchresults', found.total - found.items.length + hits);
    }, [found, labels]);

    /**
     * What is said to a screen reader: a wait that lasts, what was found, or that there is no answer.
     *
     * @returns {string} The words, empty for none.
     */
    const said = (): string => {
        if (waiting) {
            return slowly;
        }
        return status === 'failed' ? labels.hubv2_search_failed : counted;
    };

    const words = told(found);
    const shown = open && status !== 'idle' && (words !== null || listed.length > 0);
    return (
        <div ref={box} className="local-dimensions-hubv2-search" onBlur={onBlur}>
            <label className="visually-hidden" htmlFor={fieldid}>{labels.hubv2_search}</label>
            {waiting ? (
                <span className="local-dimensions-hubv2-search-spin" aria-hidden="true">
                    <span className="spinner-border spinner-border-sm" />
                </span>
            ) : <i className="fa fa-magnifying-glass local-dimensions-hubv2-search-icon" aria-hidden="true" />}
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
                    setOpen(true);
                    write(event.target.value);
                }}
                onFocus={() => {
                    dismissed.current = false;
                    setOpen(status !== 'idle');
                }}
                onKeyDown={onKeyDown}
            />
            <div className="visually-hidden" aria-live="polite">{said()}</div>
            {shown ? (
                <div ref={results} className="local-dimensions-hubv2-search-results" onKeyDown={onListKeyDown}>
                    {words}
                    <ul id={listid} className="list-unstyled mb-0">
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
