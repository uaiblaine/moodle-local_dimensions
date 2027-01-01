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
 * One pane's roving tabindex: the item that carries tabindex 0, whether the focus is on one of the
 * pane's items, and moving the focus to an item once it is drawn.
 *
 * The stop moves at once and the focus with it when the item is already in the DOM, so a key
 * repeated faster than React renders still walks one item a press: the next press reads the stop
 * (activeRef), not the element the browser last focused. There is always one: for as long as the stop is an item that the pane
 * does not have, the one it is entered at carries it, and it is the stop again once nobody waits for the other.
 *
 * An item not drawn yet (a page just loaded,
 * a node React Flow places a frame later) is focused on the next frames, under Moodle's pending
 * counter so that Behat waits for it; not once the focus has gone elsewhere meanwhile, as to the toolbar of a line that
 * opened on the map. Where the stop goes after a change is selection.nextStop().
 *
 * The pane is brought to the item before that is looked for: a large map makes only the cards in sight, and one that is asked for
 * first would never come. Until it has come the focus is where it was, on an item that such a map has to keep (keepdrawn.ts).
 *
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {FocusEvent, RefObject} from 'react';
import {FRAMEWORK_ID} from './graph';
import {stayedPut} from './focusreturn';
import type {Handed} from './focusreturn';
import {entryKey} from './keynav';
import type {NavItem} from './keynav';
import {notifyError} from './amd';
import {track} from './pending';
import {nextStop} from './selection';
import type {Tree} from './tree';

/** How many frames an item not drawn yet is waited for. */
const FRAMES = 30;

/** What the hook needs from its pane. */
export type RovingOptions = {
    order: NavItem[],
    tree: Tree,
    selected: number | null,
    // The pane's element: the focus is inside the pane while it is on one of its items.
    container: RefObject<HTMLElement | null>,
    // The CSS selector of an item.
    item: string,
    // An item's key, read from its element.
    keyOf: (element: HTMLElement) => string | undefined,
    // An item's element, or null while it is not drawn.
    find: (key: string) => HTMLElement | null,
    // Bring an item into sight before it is looked for, with the caller's flag (whether the map may pan). It answers whether the
    // item has a place yet; asked again on the next frames until it has one, and no more after that.
    beforeFocus?: (key: string, flag: boolean) => boolean,
    // Called when the keyboard brings the focus to an item from outside the pane; not for a press, nor for focusKey().
    onEnter?: (key: string) => void,
};

/** The hook's state and handlers. */
export type Roving = {
    active: string,
    activeRef: {current: string},
    inside: {current: boolean},
    // Whom the pane gave the focus to by itself, as the item that had it left.
    handed: RefObject<Handed>,
    focusKey: (key: string, flag?: boolean) => void,
    // Have the pane entered at an item, and not at the selection, while the focus is elsewhere; until it comes, or something else
    // is selected.
    standAt: (key: string) => void,
    onFocus: (event: FocusEvent<HTMLElement>) => void,
    onBlur: (event: FocusEvent<HTMLElement>) => void,
};

/**
 * One pane's roving tabindex.
 *
 * @param {object} options The pane.
 * @returns {object} The stop and its handlers.
 */
export const useRoving = (options: RovingOptions): Roving => {
    const {order, tree, selected} = options;
    const [active, setActive] = useState<string>(FRAMEWORK_ID);
    const activeRef = useRef<string>(FRAMEWORK_ID);
    const inside = useRef(false);
    // Whether the focus that comes now is this hook's own.
    const own = useRef(false);
    // The item that had the focus last; who had it before the pane gives it to another; and whom it gave it to.
    const last = useRef<HTMLElement | null>(null);
    const leaves = useRef<Element | null>(null);
    const handed = useRef<Handed>(null);
    const previous = useRef<NavItem[]>(order);
    const latest = useRef(options);
    latest.current = options;
    const frame = useRef(0);
    // What tells that nobody waits any more for the item that is to be drawn, null while nobody does.
    const settle = useRef<(() => void) | null>(null);
    const entry = useRef<string | null>(null);

    const makeActive = useCallback((key: string): void => {
        if (activeRef.current !== key) {
            activeRef.current = key;
            setActive(key);
        }
    }, []);

    const standAt = useCallback((key: string): void => {
        if (!inside.current) {
            entry.current = key;
            makeActive(key);
        }
    }, [makeActive]);

    /**
     * Wait for no item any more: the page is busy for as long as one is waited for.
     *
     * @returns {void}
     */
    const giveUp = useCallback((): void => {
        window.cancelAnimationFrame(frame.current);
        settle.current?.();
        settle.current = null;
    }, []);

    const focusKey = useCallback((key: string, flag: boolean = true): void => {
        makeActive(key);
        giveUp();
        let brought = false;
        /**
         * Bring the item into sight, and focus it if it is drawn and still the stop.
         *
         * @returns {boolean} Whether there is nothing left to wait for.
         */
        const attempt = (): boolean => {
            if (activeRef.current !== key) {
                return true;
            }
            brought = brought || (latest.current.beforeFocus?.(key, flag) ?? true);
            const element = latest.current.find(key);
            if (!element) {
                return false;
            }
            own.current = true;
            element.focus({preventScroll: true});
            own.current = false;
            return true;
        };
        if (attempt()) {
            return;
        }
        const had = document.activeElement;
        track('focus', new Promise<void>((resolve) => {
            settle.current = resolve;
            let frames = 0;
            /**
             * Try again on the next frame, a bounded number of times.
             *
             * @returns {void}
             */
            const retry = (): void => {
                if (!stayedPut(had, document.activeElement) || attempt() || ++frames >= FRAMES) {
                    const {order: walk, tree: current, selected: chosen} = latest.current;
                    if (!walk.some((item) => item.key === activeRef.current)) {
                        makeActive(entryKey(current, walk, chosen));
                    }
                    resolve();
                    return;
                }
                frame.current = window.requestAnimationFrame(retry);
            };
            frame.current = window.requestAnimationFrame(retry);
        })).catch(notifyError);
    }, [makeActive, giveUp]);

    useEffect(() => {
        entry.current = null;
    }, [selected]);

    // After every change of the tree, the walk or the selection: the stop follows the selection while
    // the focus is elsewhere, and the focus follows its item to the nearest survivor when it is gone.
    useEffect(() => {
        const before = previous.current;
        previous.current = order;
        if (!inside.current && order.some((item) => item.key === entry.current)) {
            return;
        }
        const stop = nextStop(before, order, tree, selected, activeRef.current, inside.current);
        if (stop.refocus) {
            const focused = document.activeElement;
            const container = latest.current.container.current;
            // A focused item that was removed leaves the focus on the body; take it back only then.
            if (!focused || focused === document.body || (container && container.contains(focused))) {
                // Given on twice, it is still whoever had it first that left.
                leaves.current = handed.current?.to === last.current ? handed.current?.from ?? null : last.current;
                focusKey(stop.key, true);
                return;
            }
            inside.current = false;
        }
        makeActive(stop.key);
    }, [order, tree, selected, focusKey, makeActive]);

    useEffect(() => giveUp, [giveUp]);

    const onFocus = useCallback((event: FocusEvent<HTMLElement>): void => {
        const element = (event.target as HTMLElement).closest<HTMLElement>(latest.current.item);
        if (!element || !event.currentTarget.contains(element)) {
            return;
        }
        handed.current = own.current && leaves.current ? {from: leaves.current, to: element} : null;
        [last.current, leaves.current] = [element, null];
        entry.current = null;
        const came = !inside.current && !own.current && event.target === element;
        inside.current = true;
        const key = latest.current.keyOf(element);
        if (key !== undefined) {
            makeActive(key);
            if (came && element.matches(':focus-visible')) {
                latest.current.onEnter?.(key);
            }
        }
    }, [makeActive]);

    const onBlur = useCallback((event: FocusEvent<HTMLElement>): void => {
        const next = event.relatedTarget as HTMLElement | null;
        // No next element: the window lost the focus, or the focused item was removed (the effect above).
        if (next === null) {
            return;
        }
        if (event.currentTarget.contains(next) && next.closest(latest.current.item)) {
            return;
        }
        inside.current = false;
        const {tree: current, order: walk, selected: chosen} = latest.current;
        makeActive(entryKey(current, walk, chosen));
    }, [makeActive]);

    const carries = useMemo(() => (order.some((item) => item.key === active) ? active : entryKey(tree, order, selected)),
        [order, active, tree, selected]);
    return {active: carries, activeRef, inside, handed, focusKey, standAt, onFocus, onBlur};
};
