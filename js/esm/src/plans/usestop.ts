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
 * `data-key`. The stop is the row that has the focus, and while none has it the chosen one. Walking moves the focus and chooses
 * nothing, so it asks the server for nothing.
 *
 * The focus is given only to somebody who is still where they asked: whoever went on to the search keeps it. A row that goes with
 * the focus on it leaves it on the page's body, where no key is heard: it goes to the nearest row then. One the person let go of,
 * by a press on nothing, is not taken back.
 *
 * @module     local_dimensions/plans/usestop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {FocusEvent, KeyboardEvent, RefObject} from 'react';
import {stayedPut} from '../hubv2/focusreturn';
import {isModified, isTypeAheadKey, typeAhead} from '../hubv2/keynav';
import type {KeyPress} from '../hubv2/keynav';
import {nearest} from './store';

/** How long a pause ends what is typed to find a row, in milliseconds (as the outline's). */
export const TYPING = 500;

/** A row of a pane. */
const ROW = '[role="treeitem"]';

/** What a row goes by: a template's or a competency's own number, or a key where rows of two kinds stand in one pane. */
type Id = number | string;

/** The pane. */
export type StopHost<K extends Id = number> = {
    // The rows, in the order they are drawn, and the chosen one, null for none.
    ids: K[],
    selected: K | null,
    pane: RefObject<HTMLElement | null>,
    nameOf: (id: K) => string,
    // The row one stands under, null for none: it takes the focus of what goes from under it.
    above?: (id: K) => K | null,
};

/** The stop. */
export type Stop<K extends Id = number> = {
    // The row whose tabindex is 0, null for a pane with no row.
    active: K | null,
    // Give a row the focus, by a key or a press; whether it is there.
    focus: (id: K) => boolean,
    // Bring a row into sight once it is drawn, and give it the focus if the person still is where they were: on `had`, or on
    // nothing.
    bring: (id: K, had: Element | null) => void,
    // The same for a row that is about to be drawn in another place: the focus it has stays with it, and only one that is on
    // nothing goes there.
    follow: (id: K) => void,
    // Give a focus that is on nothing to the row that had it last, whose going takes it to the nearest; else to the stop's.
    rescue: () => void,
    // Walk by a key (arrows, Home, End, letters); whether it was one of them. The caller asks the commands first (commands.ts).
    walk: (event: KeyboardEvent) => boolean,
    // For the element around the rows.
    onFocus: (event: FocusEvent<HTMLElement>) => void,
    onBlur: (event: FocusEvent<HTMLElement>) => void,
};

/**
 * Whether nothing of the page has the focus.
 *
 * @returns {boolean} Whether it is on the body.
 */
const isLoose = (): boolean => stayedPut(null, document.activeElement);

/**
 * Where a key of the walk leads.
 *
 * @param {Array} ids The rows.
 * @param {number|null} from Where the focus is.
 * @param {string} key The key.
 * @returns {number|undefined} The row; undefined when it is no such key, or leads nowhere.
 */
const stepTo = <K extends Id>(ids: K[], from: K | null, key: string): K | undefined => {
    const at = from === null ? -1 : ids.indexOf(from);
    const places: Record<string, number> = {ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: ids.length - 1};
    return ids[places[key]];
};

/**
 * The stop of a pane.
 *
 * @param {object} host The pane.
 * @param {Function} readKey Makes a row's id of its `data-key`.
 * @returns {object} The stop.
 */
export const useStop = <K extends Id = number>(host: StopHost<K>, readKey: (key: string) => K = Number as never): Stop<K> => {
    const {ids, selected} = host;
    const latest = useRef(host);
    // The row that has the focus, null while none has; its element; and the one that had it last.
    const [inside, setInside] = useState<K | null>(null);
    const at = useRef<K | null>(null);
    const element = useRef<HTMLElement | null>(null);
    const last = useRef<K | null>(null);
    const drawn = useRef(ids);
    // What waits for the next draw.
    const waiting = useRef<(() => boolean) | null>(null);
    const typed = useRef({text: '', when: 0});

    const stand = useCallback((id: K | null, row: HTMLElement | null): void => {
        at.current = id;
        element.current = row;
        setInside(id);
    }, []);

    /**
     * A row's element.
     *
     * @param {number} id The row.
     * @returns {Element|null} It, null while it is not drawn.
     */
    const find = useCallback((id: K): HTMLElement | null =>
        latest.current.pane.current?.querySelector<HTMLElement>(`${ROW}[data-key="${id}"]`) ?? null, []);

    const focus = useCallback((id: K): boolean => {
        const row = find(id);
        row?.focus();
        return row !== null;
    }, [find]);

    /**
     * The row the pane is entered at.
     *
     * @returns {number|null} It.
     */
    const entry = useCallback((): K | null => {
        const {ids: rows, selected: chosen} = latest.current;
        return [at.current, chosen].find((id) => id !== null && rows.includes(id)) ?? rows[0] ?? null;
    }, []);

    /**
     * Do something now, or with the next draw when its row is not there yet; not later than that.
     *
     * @param {Function} task Does it, and answers whether the row was there.
     * @returns {void}
     */
    const soon = useCallback((task: () => boolean): void => {
        waiting.current = task() ? null : task;
    }, []);

    useLayoutEffect(() => {
        latest.current = host;
        const before = drawn.current;
        drawn.current = host.ids;
        const task = waiting.current;
        waiting.current = null;
        task?.();
        if (at.current === null || element.current?.isConnected) {
            return;
        }
        // The row that had the focus went, or is drawn in another place.
        const over = host.above?.(at.current) ?? null;
        const next = [at.current, over].find((id) => id !== null && host.ids.includes(id))
            ?? nearest(before, host.ids, at.current);
        if (next === null || !isLoose() || !focus(next)) {
            stand(null, null);
        }
    });

    /**
     * Bring a row into sight, with the focus of somebody who still is where they were.
     *
     * @param {number} id The row.
     * @param {Element|null} had Where they were, null for on nothing.
     * @returns {boolean} Whether the row is there.
     */
    const show = useCallback((id: K, had: Element | null): boolean => {
        const row = find(id);
        row?.scrollIntoView({block: 'nearest'});
        if (row && stayedPut(had, document.activeElement)) {
            row.focus({preventScroll: true});
        }
        return row !== null;
    }, [find]);

    const bring = useCallback((id: K, had: Element | null): void => soon(() => show(id, had)), [show, soon]);

    const follow = useCallback((id: K): void => {
        waiting.current = show.bind(null, id, null);
    }, [show]);

    const rescue = useCallback((): void => {
        const id = latest.current.ids.find((row) => row === last.current) ?? entry();
        if (id !== null && isLoose()) {
            focus(id);
        }
    }, [entry, focus]);

    const walk = useCallback((event: KeyPress & {preventDefault: () => void}): boolean => {
        const {ids: rows, nameOf} = latest.current;
        const from = entry();
        if (!isModified(event) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            const to = stepTo(rows, from, event.key);
            if (to !== undefined) {
                focus(to);
            }
            return true;
        }
        if (!isTypeAheadKey(event) || event.key === '?') {
            return false;
        }
        const now = Date.now();
        const text = now - typed.current.when > TYPING ? event.key : typed.current.text + event.key;
        typed.current = {text, when: now};
        const to = typeAhead(rows.map((id) => ({key: String(id), name: nameOf(id)})), String(from), text);
        if (to !== null) {
            focus(readKey(to));
        }
        return true;
    }, [entry, focus, readKey]);

    const onFocus = useCallback((event: FocusEvent<HTMLElement>): void => {
        const row = (event.target as HTMLElement).closest<HTMLElement>(ROW);
        if (row && event.currentTarget.contains(row)) {
            last.current = readKey(row.dataset.key ?? '');
            stand(last.current, row);
        }
    }, [stand, readKey]);

    const onBlur = useCallback((event: FocusEvent<HTMLElement>): void => {
        const next = event.relatedTarget as HTMLElement | null;
        // The window losing the browser's own focus leaves the page's where it is.
        if (document.activeElement !== event.target && !(next && event.currentTarget.contains(next) && next.closest(ROW))) {
            stand(null, null);
        }
    }, [stand]);

    const active = [inside, selected].find((id) => id !== null && ids.includes(id)) ?? ids[0] ?? null;
    return useMemo(() => ({active, focus, bring, follow, rescue, walk, onFocus, onBlur}),
        [active, focus, bring, follow, rescue, walk, onFocus, onBlur]);
};
