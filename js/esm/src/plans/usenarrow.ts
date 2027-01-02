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
 * What a page too narrow for the panes side by side shows of them: the list, or the page of one template with the panel as a sheet
 * over it. And where the focus goes as one takes the other's place.
 *
 * The page is turned to a template by who chose it there, and to no other: once another one is open by itself, since that one went
 * or was made, the list is shown again, with it in sight.
 *
 * A page that becomes narrow shows the one of the two that was acted in last. One that is loaded again shows what it showed, when
 * the same template is open: this browser's tab keeps that and nothing else does.
 *
 * @module     local_dimensions/plans/usenarrow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {scrollerOf, siteBarHeight} from '../hubv2/scroller';
import {NONE} from './store';
import type {Stop} from './usestop';

/** What the browser's tab keeps the template under, whose page is shown. */
export const TURNED_KEY = 'local_dimensions_plans_turned';

/** The way back to the list, which has the focus until the template's name is there. */
const BACK = '[data-action="back-to-list"]';

/** The middle. */
const TEMPLATE = '[data-region="template"]';

/** What the hook works with. */
export type NarrowHost = {
    stacked: boolean,
    // The open template, NONE for none.
    open: number,
    list: Stop,
    root: RefObject<HTMLElement | null>,
    // The name of the template, in the middle.
    name: RefObject<HTMLElement | null>,
};

/** The narrow page. */
export type NarrowPage = {
    // Whether the page of the template is what is shown.
    turned: boolean,
    // Show a template that was just chosen; on a page with room for both it does nothing.
    toTemplate: (id: number) => void,
    // Show the list, with the open template in sight and the focus on it.
    toList: () => void,
    // Whether the sheet is up, and what puts it up and down.
    sheet: boolean,
    setSheet: (up: boolean) => void,
    // Something of the middle or of the panel has the focus, or of the list.
    actIn: (pane: 'list' | 'template') => void,
};

/**
 * The template the browser's tab was left at.
 *
 * @returns {number} It, NONE for none.
 */
const turnedLast = (): number => {
    try {
        return Number(window.sessionStorage.getItem(TURNED_KEY)) || NONE;
    } catch {
        // A browser may refuse storage; it then kept nothing.
        return NONE;
    }
};

/**
 * Keep the template whose page is shown.
 *
 * @param {number} id It, NONE for the list.
 * @returns {void}
 */
const keepTurned = (id: number): void => {
    try {
        window.sessionStorage.setItem(TURNED_KEY, String(id));
    } catch {
        // The page is loaded at the list then.
    }
};

/**
 * The narrow page.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It.
 */
export const useNarrow = (host: NarrowHost): NarrowPage => {
    const {stacked, open} = host;
    const latest = useRef(host);
    latest.current = host;
    const [to, setTo] = useState(turnedLast);
    const [sheet, setSheet] = useState(false);
    const acted = useRef<'list' | 'template'>(to === open ? 'template' : 'list');
    const [was, setWas] = useState(stacked);
    if (was !== stacked) {
        setWas(stacked);
        if (stacked) {
            setTo(acted.current === 'template' ? open : NONE);
        }
    } else if (stacked && to !== NONE && to !== open) {
        // Another is open by now: should this one be again, by itself, nobody turned the page to it.
        setTo(NONE);
    }
    const turned = stacked && open !== NONE && to === open;
    const drawn = useRef(turned);

    useEffect(() => {
        if (stacked) {
            keepTurned(turned ? open : NONE);
        }
        if (!turned) {
            setSheet(false);
        }
    }, [stacked, turned, open]);

    // What had the focus goes with the one of the two that is no longer drawn.
    useLayoutEffect(() => {
        if (drawn.current === turned) {
            return;
        }
        drawn.current = turned;
        const {root: {current: root}, name, list, open: id} = latest.current;
        if (!stacked || !root) {
            return;
        }
        if (!turned) {
            list.bring(id, null);
            return;
        }
        const scroller = scrollerOf(root) as HTMLElement;
        const over = root.getBoundingClientRect().top - (root.contains(scroller) ? 0 : siteBarHeight());
        if (root.contains(scroller)) {
            scroller.scrollTo?.({top: 0, behavior: 'instant'});
        } else if (over < 0) {
            // At once: core's pages scroll smoothly.
            scroller.scrollBy?.({top: over, behavior: 'instant'});
        }
        // Whoever goes to a competency of it is there already.
        if (!root.querySelector(TEMPLATE)?.contains(document.activeElement)) {
            (name.current ?? root.querySelector<HTMLElement>(BACK))?.focus({preventScroll: true});
        }
    }, [turned, stacked]);

    return {
        turned, sheet: sheet && turned, setSheet,
        toTemplate: useCallback((id: number): void => {
            acted.current = 'template';
            if (latest.current.stacked) {
                setTo(id);
            }
        }, []),
        toList: useCallback((): void => {
            acted.current = 'list';
            setTo(NONE);
        }, []),
        actIn: useCallback((pane: 'list' | 'template'): void => {
            acted.current = pane;
        }, []),
    };
};
