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
 * lens the page opened with has its answer; the way back to it; and the least move that uncovers the current card when the
 * foot grows over it, which waits for whoever has the map in their hand (usehand.ts).
 *
 * Nothing here is a constant of the foot's: it is as tall as the lens, the overview map and the map's width make it, and it
 * stands higher while the bulk dock or the window's own foot is over the map's (styles.css).
 *
 * @module     local_dimensions/hubv2/useframing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import type {ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import {branchTarget} from './keynav';
import type {MapView, Rect, Viewport} from './keynav';
import {fitOptions} from './toolgroups';
import type {Beside} from './toolgroups';
import {motionDuration} from './motion';
import {pageShift} from './outlinerows';
import {pageSight} from './scroller';
import {useHand} from './usehand';

/** What stands on the map, which a focused card must not sit under (WCAG 2.4.11). */
export const OVERLAYS =
    '.local-dimensions-hubv2-colheads, .local-dimensions-hubv2-maptools, .local-dimensions-hubv2-legend, .react-flow__minimap, '
    + '.local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast, .local-dimensions-hubv2-linetools';

/** The map's foot, and how far it stands off the map's own edge, in pixels. */
const FOOT = '.local-dimensions-hubv2-mapfoot';
const FOOT_STANDS = 16;

/** The map's size, what of it is in sight and what stands on it, in pixels from its top left corner. */
export type MapMeasure = {view: MapView, obstacles: Rect[]};

/** The least of the map that a card is placed by, in pixels: a card with its toolbar and the room round them. */
const LEAST_SIGHT = 160;

/**
 * What of the map's height the page shows. The map is as tall as the window less the page's usual head: with a taller one its foot
 * is below the window's end. One that the page hardly shows, as where the panes stand one under the other, is taken whole.
 *
 * @param {HTMLElement} canvas The map's box.
 * @param {object} box The map's rectangle.
 * @returns {object} Where it begins and ends.
 */
const mapSight = (canvas: HTMLElement, box: DOMRect): {from: number, to: number} => {
    const sight = pageSight(canvas);
    const from = Math.max(0, sight.top - box.top);
    const to = Math.min(box.height, sight.bottom - box.top);
    return to - from < LEAST_SIGHT ? {from: 0, to: box.height} : {from, to};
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
    return {view: {width: box.width, height: box.height, ...mapSight(canvas, box)}, obstacles};
};

/**
 * Have the page show the map, by the least, for what the person asked by a key to see on it: where the panes stand one under the
 * other the map may be wholly under the window's end. Beside the tree it is left where it is unless the page hardly shows it.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {boolean} narrow Whether the panes stand one under the other.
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
    // The box of the current card, in the map's coordinates, null while it is not drawn.
    current: () => Rect | null,
    // What the relations' lines take past the last column of cards, in the same coordinates (relationlines.besideCards()).
    beside: () => Omit<Beside, 'width'>,
    // Told the view the map was framed in, which React Flow tells nobody.
    onView: (viewport: Viewport) => void,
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
 * Frame the map.
 *
 * @param {object} options What it needs.
 * @returns {Function} Frames the whole tree again.
 */
export const useFraming = (options: FramingOptions): (() => void) => {
    const {foot, dock, shows} = options;
    const latest = useRef(options);
    latest.current = options;
    // What stood on the map before it changed, null until the first view is framed.
    const stood = useRef<Rect[] | null>(null);
    // The first view the map was framed in, and whether the legend was waiting for its answer then.
    const early = useRef<Viewport | null>(null);
    const waited = useRef(false);
    // Whether a first view is on its way: React Flow frames only once it has measured the cards.
    const framing = useRef(false);

    const fit = useCallback((duration: number): Promise<void> => {
        const {flow, canvas, beside, onView} = latest.current;
        const width = canvas.current?.clientWidth ?? 0;
        return flow.fitView({...fitOptions(coveredFoot(canvas.current), {width, ...beside()}), duration})
            .then(() => onView(flow.getViewport()));
    }, []);

    /**
     * Frame the first view once more, a frame later: the panes stack once they are measured, React Flow hears of the map's width
     * after its cards', and the legend may have had its answer. Not when somebody moved the map meanwhile.
     *
     * @returns {void}
     */
    const reframe = useCallback((): void => {
        const {flow, settled} = latest.current;
        framing.current = false;
        waited.current = !settled;
        if (stood.current !== null && sameView(early.current, flow.getViewport())) {
            fit(0).then(() => {
                early.current = flow.getViewport();
                return null;
            }).catch(() => null);
        }
    }, [fit]);

    /**
     * Frame the first view.
     *
     * @returns {void}
     */
    const frame = useCallback((): void => {
        framing.current = true;
        fit(0).then(() => {
            early.current = latest.current.flow.getViewport();
            window.requestAnimationFrame(reframe);
            return null;
        }).catch(() => {
            framing.current = false;
        });
    }, [fit, reframe]);

    // Whether what stands on the map changed while somebody had it in their hand.
    const owed = useRef(false);
    const held = useRef<() => boolean>(() => false);

    /**
     * Take what stands on the map now, and move the map for it when that is due. Not under a hand: a wheel or a drag in progress
     * goes on from where the map is.
     *
     * @returns {void}
     */
    const take = useCallback((): void => {
        const {flow, canvas, current, settled} = latest.current;
        const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
        const before = stood.current;
        owed.current = measure !== null && before !== null && held.current();
        if (owed.current) {
            return;
        }
        stood.current = measure ? measure.obstacles : null;
        if (!measure || (before !== null && framing.current)) {
            return;
        }
        const viewport = flow.getViewport();
        if (before === null || (waited.current && settled && sameView(early.current, viewport))) {
            frame();
            return;
        }
        waited.current = waited.current && !settled;
        const card = current();
        // One that was out of sight, or covered already, was left so by whoever moved the map.
        if (!card || branchTarget(card, [], viewport, measure.view, before)) {
            return;
        }
        const target = branchTarget(card, [], viewport, measure.view, measure.obstacles);
        if (target) {
            flow.setCenter(target.x, target.y, {zoom: viewport.zoom, duration: motionDuration(200)}).catch(() => null);
        }
    }, [frame]);
    held.current = useHand(options.canvas, foot > 0, () => {
        if (owed.current) {
            take();
        }
    });

    useEffect(take, [foot, dock, shows, take]);

    return useCallback(() => {
        fit(motionDuration(300)).catch(() => null);
    }, [fit]);
};
