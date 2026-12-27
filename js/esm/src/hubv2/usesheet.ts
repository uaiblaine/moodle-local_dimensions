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
 * Whether the panel's sheet is up, on a workspace too narrow for the panel at its side, and where the focus goes as it rises and
 * as it goes down.
 *
 * A press asks for it, never a selection: the peek, "See the details" in an item's menu, or whatever fills the panel. It goes down
 * by the person, or because something in it led to a competency, or because what filled it is over, or with the width that had
 * asked for it.
 *
 * What it leads to may still have to be read. It goes down as the competency is selected and not as it is pressed, so that the
 * focus is never on nothing meanwhile; and a person who puts it down before that, or opens it again, has gone elsewhere: the answer
 * takes them nowhere (`onAway`).
 *
 * @module     local_dimensions/hubv2/usesheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {Filling} from './panelstate';

/**
 * What the focus goes to as it rises: the name of what is described; what fills it, its heading or what was pressed in it last,
 * which is given it with the change (usefilling.ts); the title of the structure's summary.
 */
export type Rise = 'name' | 'filled' | 'summary';

/**
 * Why it goes down: put down by the person; what fills it is over; it led to a competency; the page is wide now, and the panel at
 * its side; something else has the person's attention, a question.
 */
export type Fall = 'down' | 'ended' | 'led' | 'turned' | 'asked';

/** Where the focus goes then: an item's row or card; the peek, or the dock while something is picked; what opened a filling. */
export type Landing = {to: 'item', key: string | null} | {to: 'foot' | 'legend' | 'view' | 'stop'} | null;

/** The sheet as it is, and the item whose menu it was opened from. */
export type SheetState = {open: boolean, how: Rise, item: string | null};

/** A sheet that is down. */
export const DOWN: SheetState = {open: false, how: 'name', item: null};

/** What opened each thing that fills the panel, for when it is over: the picks' own end leaves the panes (usebulk.ts). */
const OPENERS: Record<Filling, 'legend' | 'view' | 'stop'> = {list: 'legend', checker: 'view', picks: 'stop'};

/**
 * Where the focus goes as the sheet goes down.
 *
 * @param {object} state The sheet as it was.
 * @param {string} why Why it goes down.
 * @param {string|null} over What filled it, when that is over.
 * @returns {object|null} The place, null where something else gives it.
 */
export const landing = (state: SheetState, why: Fall, over: Filling | null): Landing => {
    switch (why) {
        case 'down':
            return state.item === null ? {to: 'foot'} : {to: 'item', key: state.item};
        case 'ended':
            return {to: over === null ? 'foot' : OPENERS[over]};
        case 'led':
            return {to: 'item', key: null};
        default:
            return null;
    }
};

/** Whether the way to the details was told in this visit. */
let told = false;

/**
 * Whether the way to the details is still to be told: once a visit, to who cannot see the peek come at the page's foot.
 *
 * @returns {boolean} Whether it is; it is not after that.
 */
export const tellsWay = (): boolean => {
    const first = !told;
    told = true;
    return first;
};

/**
 * Forget that it was told.
 *
 * @returns {void}
 */
export const forgetWay = (): void => {
    told = false;
};

/** What the sheet needs of the workspace; lent further down, where it is known. */
export type SheetHost = {
    // What takes the focus as it rises.
    name: () => HTMLElement | null,
    heading: () => HTMLElement | null,
    summary: () => HTMLElement | null,
    // Give the focus to a place outside it.
    land: (place: Exclude<Landing, null>) => void,
    // The person went elsewhere: what was on its way takes them nowhere.
    onAway: () => void,
};

/** The sheet. */
export type Sheet = {
    open: boolean,
    // The same, as the workspace's layers are told apart: null while it is down.
    layer: SheetState | null,
    raise: (how: Rise, item?: string | null) => void,
    // Put it down. Of what is over, `over` says what filled it, and `itself` that the person did not end it.
    lower: (why: Fall, over?: Filling | null, itself?: boolean) => void,
    // What takes the focus as it rises (Dialog.tsx), and what gives it back once it is gone.
    first: RefObject<HTMLElement | null>,
    back: () => void,
    // Its element, by which what had the focus is known to have been in it.
    box: RefObject<HTMLElement | null>,
};

/**
 * The sheet.
 *
 * @param {boolean} stacked Whether the workspace is too narrow for the panel at its side: there is no sheet elsewhere.
 * @param {object} host What it needs of the workspace.
 * @returns {object} The sheet.
 */
export const useSheet = (stacked: boolean, host: RefObject<SheetHost | null>): Sheet => {
    const [state, setState] = useState<SheetState>(DOWN);
    const now = useRef<SheetState>(DOWN);
    const landed = useRef<Landing>(null);
    const narrow = useRef(stacked);
    narrow.current = stacked;
    const box = useRef<HTMLElement>(null);

    const put = useCallback((next: SheetState): void => {
        now.current = next;
        setState(next);
    }, []);

    const raise = useCallback((how: Rise, item: string | null = null): void => {
        if (!narrow.current) {
            return;
        }
        host.current?.onAway();
        landed.current = null;
        put({open: true, how, item});
    }, [host, put]);

    const lower = useCallback((why: Fall, over: Filling | null = null, itself: boolean = false): void => {
        if (!now.current.open) {
            return;
        }
        if (why === 'down' || (why === 'ended' && !itself)) {
            host.current?.onAway();
        }
        landed.current = landing(now.current, why, over);
        put(DOWN);
    }, [host, put]);

    // The panel is at the side again.
    useEffect(() => {
        if (!stacked) {
            lower('turned');
        }
    }, [stacked, lower]);

    const first = useMemo((): RefObject<HTMLElement | null> => ({
        /**
         * What takes the focus as it rises, asked as it does. What was given it with the change keeps it.
         *
         * @returns {HTMLElement|null} The element.
         */
        get current() {
            const active = document.activeElement;
            if (active instanceof HTMLElement && box.current?.contains(active)) {
                return active;
            }
            const {how} = now.current;
            const places = host.current;
            const asked = {name: places?.name, filled: places?.heading, summary: places?.summary}[how]?.();
            return asked ?? places?.name() ?? places?.heading() ?? null;
        },
    }), [host]);

    const back = useCallback((): void => {
        const place = landed.current;
        landed.current = null;
        if (place !== null) {
            host.current?.land(place);
        }
    }, [host]);

    const open = state.open && stacked;
    return {open, layer: open ? state : null, raise, lower, first, back, box};
};
