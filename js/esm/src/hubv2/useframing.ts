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
 * How the map stands over its foot: the first view, framed once the foot has been measured, and again when the legend of the
 * lens the page opened with has its answer; the way back to it; and the least move that keeps the current card in sight when the
 * foot grows over it or the map gets smaller round it, which waits for whoever has the map in their hand (usehand.ts).
 *
 * A card is asked for as the map was before the change, by its size and by what stood on it and on the page's foot then, and as the
 * page is scrolled now: one that somebody left out of sight, by moving the map or by scrolling the page, stays there.
 *
 * Nothing here is a constant of the foot's: it is as tall as the lens, the overview map and the map's width make it, and it
 * stands higher while the bulk dock or the window's own foot is over the map's (styles.css).
 *
 * @module     local_dimensions/hubv2/useframing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import type {ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import {CARD} from './graph';
import {branchTarget} from './keynav';
import type {MapView, Rect, Viewport} from './keynav';
import {openingView} from './openingview';
import type {Opening} from './openingview';
import {fitOptions} from './toolgroups';
import type {Beside} from './toolgroups';
import {viewMotion} from './motion';
import type {ViewMotion} from './motion';
import {pageShift} from './outlinerows';
import {pageSight} from './scroller';
import {useHand} from './usehand';
import type {MapBack} from './useview';

/** What stands on the map, which a focused card must not sit under (WCAG 2.4.11). */
export const OVERLAYS =
    '.local-dimensions-hubv2-colheads, .local-dimensions-hubv2-capsule--map, .local-dimensions-hubv2-fartools, '
    + '.local-dimensions-hubv2-maptools, .local-dimensions-hubv2-legend, .react-flow__minimap, '
    + '.local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast, .local-dimensions-hubv2-linetools';

/** The map's foot, and how far it stands off the map's own edge, in pixels. */
const FOOT = '.local-dimensions-hubv2-mapfoot';
const FOOT_STANDS = 16;

/** The part of the window where the page can be seen (scroller.pageSight()). */
type Sight = {top: number, bottom: number};

/**
 * The map's size, what of it is in sight and what stands on it, in pixels from its top left corner; and the part of the window it
 * was seen in.
 */
export type MapMeasure = {view: MapView, obstacles: Rect[], sight: Sight};

/** The least of the map that a card is placed by, in pixels: a card and the room round it. */
const LEAST_SIGHT = CARD.height + 32;

/**
 * What of the map's height the page shows. The map is as tall as the window less the page's usual head: with a taller one its foot
 * is below the window's end. One that the page hardly shows, not a card of it, is taken whole.
 *
 * @param {object} sight The part of the window where the page can be seen.
 * @param {number} top Where the map begins in the window.
 * @param {number} height How tall it is.
 * @returns {object} Where it begins and ends.
 */
const mapSight = (sight: Sight, top: number, height: number): {from: number, to: number} => {
    const from = Math.max(0, sight.top - top);
    const to = Math.min(height, sight.bottom - top);
    return to - from < LEAST_SIGHT ? {from: 0, to: height} : {from, to};
};

/**
 * Measure the map and what stands on it.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {HTMLElement|null} but What is left out of it: what asks for its own place.
 * @returns {object|null} The measures, or null while the map is not drawn.
 */
export const measureMap = (canvas: HTMLElement | null, but: HTMLElement | null = null): MapMeasure | null => {
    const map = canvas?.querySelector<HTMLElement>('.react-flow');
    if (!canvas || !map) {
        return null;
    }
    const box = map.getBoundingClientRect();
    const obstacles = [...canvas.querySelectorAll<HTMLElement>(OVERLAYS)].filter((overlay) => overlay !== but).map((overlay) => {
        const rect = overlay.getBoundingClientRect();
        return {x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height};
    });
    const sight = pageSight(canvas);
    return {view: {width: box.width, height: box.height, ...mapSight(sight, box.top, box.height)}, obstacles, sight};
};

/** How long after the last change of the map's size a card is brought back, in ms: a divider being dragged is not at rest. */
const SIZE_RESTS = 120;

/**
 * Have the page show the map, by the least, for what the person asked by a key to see on it: a narrow page scrolls, and the map may
 * be wholly under the window's end. Beside the tree it is left where it is unless the page hardly shows it.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {boolean} narrow Whether the workspace is narrow, with the map alone.
 * @returns {void}
 */
export const showMap = (canvas: HTMLElement | null, narrow: boolean): void => {
    if (!canvas) {
        return;
    }
    const [box, sight] = [canvas.getBoundingClientRect(), pageSight(canvas)];
    const shift = pageShift(box.top, box.bottom, sight.top, sight.bottom);
    if (shift !== 0 && (narrow || Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) < LEAST_SIGHT)) {
        window.scrollBy({top: shift, behavior: 'instant'});
    }
};

/**
 * How much of the map's foot is covered: from the top of what stands there down to where it would rest. Never more than half
 * the map, or a tree would be framed in what is left.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @returns {number} The height, in pixels.
 */
export const coveredFoot = (canvas: HTMLElement | null): number => {
    const foot = canvas?.querySelector<HTMLElement>(FOOT);
    if (!canvas || !foot) {
        return 0;
    }
    const box = canvas.getBoundingClientRect();
    return Math.round(Math.min(box.bottom - foot.getBoundingClientRect().top - FOOT_STANDS, box.height / 2));
};

/** Under this much of the map in sight, in pixels, what stands at its head has one line (LinkCapsule.tsx): 30rem. */
const LOW_SIGHT = 480;

/**
 * Whether little of the map's height is in sight, as it changes with the window.
 *
 * @param {object} canvas The map's box.
 * @param {boolean} on Whether anybody asks.
 * @returns {boolean} Whether it is.
 */
export const useLowMap = (canvas: RefObject<HTMLElement | null>, on: boolean): boolean => {
    const [low, setLow] = useState(false);
    useLayoutEffect(() => {
        const box = canvas.current;
        if (!on || !box) {
            return undefined;
        }
        /**
         * Measure it.
         *
         * @returns {void}
         */
        const measure = (): void => {
            const view = measureMap(box)?.view;
            setLow(view !== undefined && (view.to ?? view.height) - (view.from ?? 0) < LOW_SIGHT);
        };
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(box);
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [canvas, on]);
    return on && low;
};

/** The margin round the whole tree on a narrow workspace, in pixels. */
const NARROW_MARGIN = 16;

/** What the hook needs of the map. */
export type FramingOptions = {
    flow: ReactFlowInstance,
    canvas: RefObject<HTMLElement | null>,
    // How tall the foot is, 0 while the map is not drawn, and what else moves it or changes what stands there.
    foot: number,
    dock: number,
    shows: unknown,
    // Whether what stands there is drawn as it will be: a legend that waits for its answer is not.
    settled: boolean,
    // How many cards the map has, by which it goes somewhere (motion.viewMotion()); a small one when not said.
    cards?: number,
    // Where the first view stands when it is not that of the whole tree; null for that one.
    first?: () => MapBack | null,
    // The column the first view stands over (openingview.opensOnColumn()), null for the whole tree; and which way the tree grows.
    opening?: () => Opening | null,
    rtl?: boolean,
    // What more of the foot will be covered once the whole tree is framed, in pixels: what comes with a small zoom (footroom.ts).
    reserve?: () => number,
    // How much stands on the map under its headings, in pixels; none when not said.
    head?: number,
    // The box of the current card, in the map's coordinates, null while it is not drawn; and without the room of its toolbar, for a
    // low map, where that was out of sight already.
    current: () => Rect | null,
    bare?: () => Rect | null,
    // What the relations' lines take past the last column of cards, in the same coordinates (relationlines.besideCards()).
    beside: () => Omit<Beside, 'width'>,
    // Told the view the map was framed in, which React Flow tells nobody; and, as the map goes, how large it was and what stood on
    // it, for the one drawn after it.
    onView: (viewport: Viewport) => void,
    onStands?: (measure: MapMeasure) => void,
};

/**
 * Whether the map stands where a view left it.
 *
 * @param {object|null} left The view, null for none.
 * @param {object} now Where it stands.
 * @returns {boolean} Whether it does.
 */
export const sameView = (left: Viewport | null, now: Viewport): boolean =>
    left !== null && left.x === now.x && left.y === now.y && left.zoom === now.zoom;

/**
 * Whether the map is another size than it was.
 *
 * @param {object|null} before The measure taken then, null for none.
 * @param {object|null} now The one taken now.
 * @returns {boolean} Whether it is; not where one of the two was not taken.
 */
const isResized = (before: MapMeasure | null, now: MapMeasure | null): boolean => before !== null && now !== null
    && (before.view.width !== now.view.width || before.view.height !== now.view.height);

/**
 * What the map was, for a card that is asked for as it was then: its size, and what is seen of it as the page is scrolled now.
 *
 * @param {object} before The measure taken then.
 * @param {HTMLElement|null} canvas The map's box.
 * @returns {object} The map.
 */
const asItWas = ({view, sight}: MapMeasure, canvas: HTMLElement | null): MapView => {
    const top = canvas?.querySelector('.react-flow')?.getBoundingClientRect().top ?? 0;
    return {width: view.width, height: view.height, ...mapSight(sight, top, view.height)};
};

/** The ways of taking the map somewhere at once, and what tells whether it still stands over the whole tree. */
export type Framing = {
    // Over the whole tree, and from there on a narrow workspace to its first view; to a view; and by a step of the zoom, which
    // `move` takes.
    fit: () => void,
    place: (view: Viewport) => void,
    zoom: (move: (duration: number) => Promise<unknown>) => void,
    isWhole: (view: Viewport) => boolean,
};

/** How it goes to a view it opens with. */
const AT_ONCE: ViewMotion = {duration: 0};

/** How long the map takes to a view it is taken to, and a little after that until it is there, in milliseconds. */
const PLACING = {way: 300, step: 150, after: 50};

/**
 * Frame the map.
 *
 * @param {object} options What it needs.
 * @returns {object} What takes the map elsewhere.
 */
export const useFraming = (options: FramingOptions): Framing => {
    const {foot, dock, shows} = options;
    const latest = useRef(options);
    latest.current = options;
    // The map before it changed, null until the first view is framed.
    const stood = useRef<MapMeasure | null>(null);
    // The first view the map was framed in, and whether the legend was waiting for its answer then.
    const early = useRef<Viewport | null>(null);
    const waited = useRef(false);
    // Whether a first view is on its way: React Flow frames only once it has measured the cards.
    const framing = useRef(false);

    // The view of the whole tree as it was framed last, and how much of the foot it was framed over.
    const whole = useRef<Viewport | null>(null);
    const over = useRef(0);

    const fit = useCallback((motion: ViewMotion): Promise<void> => {
        const {flow, canvas, opening, reserve, head = 0, beside, onView} = latest.current;
        over.current = coveredFoot(canvas.current) + (reserve?.() ?? 0);
        const width = canvas.current?.clientWidth ?? 0;
        const margin = opening?.() ? NARROW_MARGIN : undefined;
        return flow.fitView({...fitOptions(over.current, {width, ...beside()}, margin, head), ...motion}).then(() => {
            whole.current = flow.getViewport();
            return onView(flow.getViewport());
        });
    }, []);

    /**
     * Take the map to its first view: over one column where it opens on one, over the whole tree elsewhere.
     *
     * @param {object} motion How it goes.
     * @returns {Promise} Resolves once it is there.
     */
    const show = useCallback((motion: ViewMotion): Promise<void> => {
        const {flow, canvas, opening, rtl = false, onView} = latest.current;
        const column = opening?.() ?? null;
        const measure = column && measureMap(canvas.current);
        if (!column || !measure) {
            return fit(motion);
        }
        return flow.setViewport(openingView(column, measure, rtl), motion).then(() => onView(flow.getViewport()));
    }, [fit]);

    /**
     * Frame the first view once more, a frame later: the panes have their widths once they are measured, React Flow hears of
     * the map's after its cards', and the legend may have had its answer. Not when somebody moved the map meanwhile.
     *
     * @returns {void}
     */
    const reframe = useCallback((): void => {
        const {flow, settled} = latest.current;
        framing.current = false;
        waited.current = !settled;
        if (stood.current !== null && sameView(early.current, flow.getViewport())) {
            show(AT_ONCE).then(() => {
                early.current = flow.getViewport();
                return null;
            }).catch(() => null);
        }
    }, [show]);

    /**
     * The current card as it is brought back into sight after the map changed: with its toolbar or alone, whichever was in sight.
     * One that was out of sight, or covered already, was left so by whoever moved the map or the page.
     *
     * @param {object} viewport Where the map stands.
     * @param {object} before The map before.
     * @returns {object|undefined} Its box, in the map's coordinates; undefined for none.
     */
    const seenBefore = useCallback((viewport: Viewport, before: MapMeasure): Rect | undefined => {
        const {canvas, current, bare} = latest.current;
        const was = asItWas(before, canvas.current);
        return [current(), bare?.() ?? null].find((box): box is Rect => box !== null
            && branchTarget(box, [], viewport, was, before.obstacles) === null);
    }, []);

    /**
     * Frame the first view.
     *
     * @returns {void}
     */
    const frame = useCallback((): void => {
        const {flow, canvas, current, first} = latest.current;
        const back = first?.() ?? null;
        if (back) {
            const measure = measureMap(canvas.current);
            const card = back.follow ? current() : back.stood && seenBefore(back.view, back.stood);
            const target = card && measure ? branchTarget(card, [], back.view, measure.view, measure.obstacles) : null;
            // The point at the middle of the map, as the corner the map is drawn from.
            const view = target && measure ? {
                x: measure.view.width / 2 - target.x * back.view.zoom, y: measure.view.height / 2 - target.y * back.view.zoom,
                zoom: back.view.zoom,
            } : back.view;
            flow.setViewport(view).then(() => latest.current.onView(flow.getViewport())).catch(() => null);
            return;
        }
        framing.current = true;
        show(AT_ONCE).then(() => {
            early.current = latest.current.flow.getViewport();
            window.requestAnimationFrame(reframe);
            return null;
        }).catch(() => {
            framing.current = false;
        });
    }, [show, reframe, seenBefore]);

    // Whether what stands on the map changed while somebody had it in their hand, or while it was on its way to a view: the peek is
    // as tall as the name of what was just selected, and the least move from halfway there would end the way.
    const owed = useRef(false);
    const placing = useRef(0);
    const held = useRef<() => boolean>(() => false);

    /**
     * Whether a narrow map stands over the whole tree, where it stays as its foot changes: moved for one card, others would leave
     * it. Over a taller foot it is framed again.
     *
     * @param {object} viewport Where it stands.
     * @returns {boolean} Whether it does.
     */
    const staysWhole = useCallback((viewport: Viewport): boolean => {
        const {canvas, opening} = latest.current;
        if (!opening?.() || !sameView(whole.current, viewport)) {
            return false;
        }
        if (coveredFoot(canvas.current) > over.current) {
            fit(viewMotion(200, latest.current.cards ?? 0)).catch(() => null);
        }
        return true;
    }, [fit]);

    /**
     * Take what stands on the map now, and move the map for it when that is due. Not under a hand: a wheel or a drag in progress
     * goes on from where the map is. Nor for what stands there alone while the map is another size since, as when a page is made
     * narrow and the peek comes: React Flow would centre by the size it heard of last, and the size is taken once it rests.
     *
     * @param {boolean} rests Whether the map's size has been at rest.
     * @returns {void}
     */
    const take = useCallback((rests: boolean): void => {
        const {flow, canvas, settled} = latest.current;
        const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
        const before = stood.current;
        owed.current = measure !== null && before !== null && (placing.current !== 0 || held.current());
        if (owed.current) {
            return;
        }
        if (!rests && isResized(before, measure)) {
            return;
        }
        stood.current = measure;
        if (!measure || (before !== null && framing.current)) {
            return;
        }
        const viewport = flow.getViewport();
        if (before === null || (waited.current && settled && sameView(early.current, viewport))) {
            frame();
            return;
        }
        waited.current = waited.current && !settled;
        if (staysWhole(viewport)) {
            return;
        }
        const card = seenBefore(viewport, before);
        const target = card ? branchTarget(card, [], viewport, measure.view, measure.obstacles) : null;
        if (target) {
            flow.setCenter(target.x, target.y, {zoom: viewport.zoom, ...viewMotion(200, latest.current.cards ?? 0)})
                .catch(() => null);
        }
    }, [frame, staysWhole, seenBefore]);
    held.current = useHand(options.canvas, foot > 0, () => {
        if (owed.current) {
            take(true);
        }
    });

    useEffect(() => take(typeof ResizeObserver === 'undefined'), [foot, dock, shows, take]);

    // The panel or a drawer that comes, the window that turns, a divider: the map is another size once they rest.
    const drawn = foot > 0;
    useEffect(() => {
        const canvas = latest.current.canvas.current;
        if (!drawn || !canvas || typeof ResizeObserver === 'undefined') {
            return undefined;
        }
        let timer = 0;
        const observer = new ResizeObserver(() => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => take(true), SIZE_RESTS);
        });
        observer.observe(canvas);
        return () => {
            window.clearTimeout(timer);
            observer.disconnect();
            if (stood.current) {
                latest.current.onStands?.(stood.current);
            }
        };
    }, [drawn, take]);

    /**
     * Take the map somewhere, what changes at its foot meanwhile waiting until it is there.
     *
     * @param {number} way How long it takes, in milliseconds.
     * @param {Function} move What takes it, given how it goes.
     * @returns {void}
     */
    const travel = useCallback((way: number, move: (motion: ViewMotion) => Promise<unknown>): void => {
        const motion = viewMotion(way, latest.current.cards ?? 0);
        window.clearTimeout(placing.current);
        placing.current = window.setTimeout(() => {
            placing.current = 0;
            if (owed.current) {
                take(true);
            }
        }, motion.duration + PLACING.after);
        move(motion).catch(() => null);
    }, [take]);
    useEffect(() => () => window.clearTimeout(placing.current), []);

    return useMemo(() => ({
        /**
         * Over the whole tree, or back from there where the first view is another: on a narrow workspace, or in a low window.
         *
         * @returns {void}
         */
        fit: () => {
            const {flow, opening} = latest.current;
            travel(PLACING.way, opening?.() && sameView(whole.current, flow.getViewport()) ? show : fit);
        },
        /**
         * To a view.
         *
         * @param {object} view The view.
         * @returns {void}
         */
        place: (view) => travel(PLACING.way, (motion) => latest.current.flow.setViewport(view, motion)),
        /**
         * By a step of the zoom.
         *
         * @param {Function} move What takes it.
         * @returns {void}
         */
        zoom: (move) => travel(PLACING.step, ({duration}) => move(duration)),
        /**
         * Whether a view is that of the whole tree.
         *
         * @param {object} view The view.
         * @returns {boolean} Whether it is.
         */
        isWhole: (view) => sameView(whole.current, view),
    }), [travel, fit, show]);
};
