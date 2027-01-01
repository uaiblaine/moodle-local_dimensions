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
 * Which of the workspace's views is drawn, and whether pressing one keeps it.
 *
 * The one chosen on a page wide enough is the person's: the tab, the address and the preference follow it. A workspace too narrow
 * for its panes side by side shows one of them at a time, and what is pressed there is written nowhere: it lasts for the visit
 * (panelstate.ts), and a page made wide again shows what was chosen there.
 *
 * The inline editor lives in the outline with the words typed in it. A width that changes does not take the outline from under
 * it: the view waits for it to close. A press on another view does, as it always did.
 *
 * @module     local_dimensions/hubv2/useview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {FRAMEWORK_ID} from './graph';
import {keepMapLeft, keepView, keptView, mapLeft, mapStood} from './panelstate';
import type {KeptView, MapLeft, Narrow} from './panelstate';
import {siteBarHeight} from './scroller';
import {LAYOUT_EVENT, isLayout, panesOf} from './selection';
import type {Layout} from './selection';
import type {Viewport} from './keynav';
import type {MapMeasure} from './useframing';

/**
 * The view that is drawn.
 *
 * @param {string} chosen The one chosen on a page wide enough.
 * @param {string|null} narrow The one pressed on a narrow page, null for none.
 * @param {boolean} stacked Whether the workspace is too narrow for its panes side by side.
 * @param {boolean} holds Whether the outline holds what somebody is typing.
 * @returns {string} The view.
 */
export const drawnLayout = (chosen: Layout, narrow: Narrow | null, stacked: boolean, holds: boolean = false): Layout => {
    const next = stacked ? narrow ?? (chosen === 'both' ? 'outline' : chosen) : chosen;
    return holds && next === 'map' ? 'outline' : next;
};

/**
 * What stays of the workspace for the visit.
 *
 * @returns {object} It, and what changes it.
 */
export const useKeptView = (): {view: KeptView, keep: (change: Partial<KeptView>) => void} => {
    const [view, setView] = useState<KeptView>(keptView);
    useEffect(() => keepView(view), [view]);
    const keep = useCallback((change: Partial<KeptView>): void => setView((current) => ({...current, ...change})), []);
    return {view, keep};
};

/**
 * The workspace's own width, measured before the first paint and whenever it changes.
 *
 * @param {object} root The workspace.
 * @param {number} room The width of what stood in its place, by which it is first drawn: the map is not made for one frame alone.
 * @returns {number} The width, in pixels.
 */
export const useStackedRoom = (root: RefObject<HTMLElement | null>, room: number): number => {
    const [width, setWidth] = useState(room);
    useLayoutEffect(() => {
        const whole = root.current;
        if (!whole) {
            return undefined;
        }
        /**
         * Take the width.
         *
         * @returns {void}
         */
        const measure = (): void => setWidth(whole.clientWidth);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(whole);
        return () => observer.disconnect();
    }, [root]);
    return width;
};

/**
 * How tall the site's bar is, under which a narrow workspace's own stays as the page scrolls, and on a wide one what says over both
 * panes that a press links two.
 *
 * @param {boolean} stacked Whether anything of the workspace stays there.
 * @param {boolean} expanded Whether it covers the page, and the site's bar with it.
 * @param {number} width The workspace's width: the site's bar may have another height at another one.
 * @returns {number} The height, in pixels.
 */
export const useSiteBar = (stacked: boolean, expanded: boolean, width: number): number =>
    useMemo(() => (stacked && !expanded && width > 0 ? siteBarHeight() : 0), [stacked, expanded, width]);

/** What the hook needs of the workspace. */
export type ViewOptions = {
    // The view the page opened with, and whether the workspace is narrow.
    opened: unknown,
    stacked: boolean,
    // Whether the inline editor is open, or its save is out; and what closes it.
    holds: boolean,
    letGo: () => void,
    // The view pressed on a narrow page, and what keeps it.
    narrow: Narrow | null,
    keep: (change: {narrow: Narrow}) => void,
    // Have the tab, the address and the preference follow, on a page wide enough; rejects without the page's script.
    show: (next: Layout) => Promise<void>,
};

/** The views. */
export type View = {
    // The one chosen on a page wide enough, and the one that is drawn.
    chosen: Layout,
    layout: Layout,
    switchTo: (next: Layout) => void,
    // Whether a map drawn now stands where the last one was left: on a narrow page, and where only the width had taken it.
    returns: () => boolean,
};

/**
 * The views.
 *
 * @param {object} options What it needs.
 * @returns {object} The views.
 */
export const useView = (options: ViewOptions): View => {
    const {opened, stacked, holds, narrow} = options;
    const [chosen, setChosen] = useState<Layout>(isLayout(opened) ? opened : 'map');
    const latest = useRef(options);
    latest.current = options;
    const layout = drawnLayout(chosen, narrow, stacked, holds);
    // Whether a press asked for the view that is about to be drawn, and whether a width took the map that was drawn last.
    const pressed = useRef(false);
    const turned = useRef(false);

    const press = useCallback((next: Layout): void => {
        pressed.current = true;
        if (!panesOf(next).outline) {
            latest.current.letGo();
        }
    }, []);

    // The tab's script moves among the views without reloading the pane.
    useEffect(() => {
        /**
         * Take the view the switch chose.
         *
         * @param {object} event The event, its detail {layout}.
         * @returns {void}
         */
        const onLayout = (event: Event): void => {
            const next = (event as CustomEvent<{layout?: unknown}>).detail?.layout;
            if (isLayout(next)) {
                press(next);
                setChosen(next);
            }
        };
        document.addEventListener(LAYOUT_EVENT, onLayout);
        return () => document.removeEventListener(LAYOUT_EVENT, onLayout);
    }, [press]);

    const {map} = panesOf(layout);
    useLayoutEffect(() => () => {
        // The map that was drawn is going, or another width or press came: what took it is known by then.
        turned.current = !pressed.current;
    }, [map]);
    useLayoutEffect(() => {
        pressed.current = false;
    });

    const switchTo = useCallback((next: Layout): void => {
        const {stacked: narrowly, keep, show} = latest.current;
        if (narrowly) {
            if (next !== 'both') {
                press(next);
                keep({narrow: next});
            }
            return;
        }
        show(next).catch(() => {
            press(next);
            setChosen(next);
        });
    }, [press]);

    const returns = useCallback((): boolean => latest.current.stacked || turned.current, []);
    return {chosen, layout, switchTo, returns};
};

/**
 * Where the map is drawn when it is drawn again: where it stood, how large it was and what stood on it then, null when that is not
 * known, whether what is current now has to come into sight, and whether that is the view of the whole tree, from which a narrow
 * map has its way back.
 */
export type MapBack = {view: Viewport, stood: MapMeasure | null, follow: boolean, whole?: boolean};

/** What the map tells of itself, for the one drawn after it. */
export type MapLeftFacts = {
    // The structure, and how the map is arranged, each way with a view of its own; null while it has no card, and no view to keep.
    frameworkid: number,
    shape: string | null,
    // Where the map stands, and what hears each view of it (viewportfeed.ts).
    read: () => Viewport,
    subscribe: (listener: (view: Viewport) => void) => () => void,
    // Whether that is where somebody has it: at rest, and owed no view (useframing.ts).
    rests: () => boolean,
    // Whether a view is that of the whole tree, as it was framed.
    isWhole?: (view: Viewport) => boolean,
    // The key of the item that is current on it; and what it is drawn of and where that one stands, '' when not said.
    current: () => string,
    of?: () => string,
    // Whether a map drawn now stands where the last one was left.
    returns: () => boolean,
};

/**
 * Whether what is current has to come into sight where a map goes back to a view: it is another one than was current there, or it
 * stands elsewhere since, as on a network drawn round somebody else. One that was left out of sight by a hand stays so.
 *
 * @param {object} was Where the map was left.
 * @param {string} current The key of the item that is current now.
 * @param {string} of What the map is drawn of now, and where that one stands.
 * @returns {boolean} Whether it has to.
 */
const isElsewhere = (was: MapLeft, current: string, of: string): boolean => was.current !== current || (was.of ?? '') !== of;

/**
 * Keep where the map stands, for the one drawn after it: whenever it is at rest somewhere else, and whenever another item is
 * current there. A view it only passes by, or that it is to leave once more is read, was never where somebody left it.
 *
 * @param {object} facts What the map tells of itself.
 * @returns {Function} Where one drawn now stands; null for a first view of its own.
 */
export const useMapLeft = (facts: MapLeftFacts): (() => MapBack | null) => {
    const {frameworkid, subscribe} = facts;
    const latest = useRef(facts);
    latest.current = facts;
    const keep = useCallback((view: Viewport): void => {
        const {rests, isWhole, current, shape, of} = latest.current;
        if (shape !== null && rests()) {
            keepMapLeft({frameworkid, view, current: current(), shape, whole: isWhole?.(view), of: of?.()});
        }
    }, [frameworkid]);
    useEffect(() => subscribe(keep), [subscribe, keep]);
    // What is current changes with a drawing and not with a view.
    useEffect(() => keep(latest.current.read()));
    return useCallback(() => {
        const {returns, shape, current, of} = latest.current;
        const was = returns() ? mapLeft(frameworkid, shape) : null;
        return was && {view: was.view, stood: mapStood(), follow: isElsewhere(was, current(), of?.() ?? ''), whole: was.whole};
    }, [frameworkid]);
};

/**
 * Where a map that is arranged in another way stands: exactly where it was left so in this visit. Only a competency that was made
 * current meanwhile has to come into sight, or one that stands elsewhere on it since.
 *
 * @param {number} frameworkid The structure.
 * @param {string|null} shape How it is arranged now, null while it has no card.
 * @param {string} current The key of the item that is current now; the structure's own when none was chosen.
 * @param {string} of What the map is drawn of now, and where that item stands.
 * @returns {object|null} The view; null for a first view, as of a shape it did not have yet.
 */
export const shapeLeft = (frameworkid: number, shape: string | null, current: string, of: string = ''): MapBack | null => {
    const was = mapLeft(frameworkid, shape);
    return was && {
        view: was.view, stood: null, follow: current !== FRAMEWORK_ID && isElsewhere(was, current, of), whole: was.whole,
    };
};
