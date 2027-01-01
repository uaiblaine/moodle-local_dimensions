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
 * A first view is owed for as long as what it is framed over is still to come, the legend's answer or what a board reads by itself:
 * it is framed again as that comes, until somebody moves the map. And the map has one for each shape it is arranged in: a new shape
 * goes to where it was left, or to its first view, and never to what the other one's was.
 *
 * While the cards glide to other places (useglide.ts), the map goes by their clock and not by React Flow's, and to where the cards
 * will be: a way that was begun before they set out goes on by it, and where the map stands is where it will once that is over.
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
import type {FitViewOptions, ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import {CARD} from './graph';
import {stepOf} from './cardstep';
import type {BoardFraming, BoardMap} from './firstview';
import {branchTarget, middleTarget, overlaps, panTarget, roomTop} from './keynav';
import type {MapView, Rect, Viewport} from './keynav';
import {openingView} from './openingview';
import type {Opening} from './openingview';
import {ZOOM, beginningView, fitOptions, wholeView} from './toolgroups';
import type {Beside} from './toolgroups';
import {viewMotion} from './motion';
import type {ViewMotion} from './motion';
import {pageShift} from './outlinerows';
import {pageHead, pageSight} from './scroller';
import type {Glide, GlideWay} from './useglide';
import {useHand} from './usehand';
import type {MapBack} from './useview';

/** What says over the map that a press links two, which has the middle of its head. */
export const OVER_MAP = '.local-dimensions-hubv2-capsule--map';

/** What stands on the map, which a focused card must not sit under (WCAG 2.4.11). */
export const OVERLAYS =
    '.local-dimensions-hubv2-colheads, .local-dimensions-hubv2-capsule--map, .local-dimensions-hubv2-branchcapsule, '
    + '.local-dimensions-hubv2-fartools, '
    + '.local-dimensions-hubv2-maptools, .local-dimensions-hubv2-mapnote, .local-dimensions-hubv2-legend, .react-flow__minimap, '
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
export type MapMeasure = {view: MapView, obstacles: Rect[], sight: Sight,
    // How far down what tells of one branch alone reaches at its head; not said where nothing does.
    line?: number};

/** The map's box. */
const CANVAS = '.local-dimensions-hubv2-canvas';

/** What tells of one branch alone (BranchCapsule.tsx). */
const BRANCH_LINE = '.local-dimensions-hubv2-branchcapsule:not([data-place="corner"])';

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
    const line = canvas.querySelector(BRANCH_LINE)?.getBoundingClientRect().bottom;
    return {view: {width: box.width, height: box.height, ...mapSight(sight, box.top, box.height)}, obstacles, sight,
        ...line === undefined ? {} : {line: line - box.top}};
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
    const shift = pageShift(box.top, box.bottom, pageHead(canvas), sight.bottom);
    if (shift !== 0 && (narrow || Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) < LEAST_SIGHT)) {
        window.scrollBy({top: shift, behavior: 'instant'});
    }
};

/**
 * How much of the map's foot is covered: from the top of what stands there down to where it would rest. Never more than half
 * the map, or a tree would be framed in what is left; but where a few cards are all there is, which are seen in what is left
 * however little that be, and nowhere else.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {boolean} few Whether that is so.
 * @returns {number} The height, in pixels.
 */
export const coveredFoot = (canvas: HTMLElement | null, few: boolean = false): number => {
    const foot = canvas?.querySelector<HTMLElement>(FOOT);
    if (!canvas || !foot) {
        return 0;
    }
    const box = canvas.getBoundingClientRect();
    return Math.round(Math.min(box.bottom - foot.getBoundingClientRect().top - FOOT_STANDS,
        few ? box.height - LEAST_SIGHT : box.height / 2));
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

/** Under this much of the map in sight, in the page's text size, what is written on a map of a few cards is an icon. */
const SCANT_SIGHT = 22;

/**
 * Whether so little of the map's height is in sight that a line of words would take the room of its cards: by the size of the
 * page's text, which the words have and what else stands there.
 *
 * It is known before anything is written there: the map is framed by what stands on it as it is first drawn.
 *
 * @param {object} foot Something in the map.
 * @returns {boolean} Whether it is.
 */
export const useScantMap = (foot: RefObject<HTMLElement | null>): boolean => {
    const [scant, setScant] = useState(false);
    const latest = useRef<() => void>(() => undefined);
    /**
     * Measure it.
     *
     * @returns {void}
     */
    latest.current = (): void => {
        const canvas = foot.current?.closest<HTMLElement>(CANVAS) ?? null;
        const box = canvas?.getBoundingClientRect();
        const {from, to} = canvas && box ? mapSight(pageSight(canvas), box.top, box.height) : {from: 0, to: Infinity};
        const text = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
        setScant(to - from < SCANT_SIGHT * text);
    };
    // After each drawing: the page may have been scrolled, or its text made larger.
    useLayoutEffect(() => latest.current());
    useEffect(() => {
        /**
         * Measure it again.
         *
         * @returns {void}
         */
        const again = (): void => latest.current();
        window.addEventListener('resize', again);
        return () => window.removeEventListener('resize', again);
    }, []);
    return scant;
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
    // Whether the map may have a few cards and no more, as a network; not when not said.
    few?: boolean,
    // How the map is arranged, another value for each shape; one shape when not said. Null while it has no card to be framed over:
    // where it stands is nobody's then, and whichever shape comes next goes to its own view.
    shape?: string | null,
    // How many cards the map has, by which it goes somewhere (motion.viewMotion()); a small one when not said.
    cards?: number,
    // The clock the cards glide by, and where each of them will be then; none where nothing glides.
    glide?: Glide,
    boxes?: () => Record<string, Rect>,
    // Where the first view stands when it is not that of the whole tree; null for that one.
    first?: () => MapBack | null,
    // Whether what the map showed before the workspace was drawn again is still on its way back: that view is of all of it.
    restores?: () => boolean,
    // The column the first view stands over (openingview.opensOnColumn()), null for the whole tree; and which way the tree grows.
    opening?: () => Opening | null,
    rtl?: boolean,
    // The same of a board (firstview.ts), which has no headings and is read as it is seen; null in Columns.
    board?: BoardFraming | null,
    // The first view of a map by columns that comes later than the page did (firstview.lateView()), null for the whole tree.
    later?: (map: BoardMap) => Viewport | null,
    // Where the shape it has now was left, null for one that was not drawn yet.
    was?: () => MapBack | null,
    // What clears the current card there of what is told over it since, null while nothing is.
    clears?: () => Aim | null,
    // What more of the foot will be covered once the whole tree is framed, in pixels: what comes with a small zoom (footroom.ts).
    reserve?: () => number,
    // How much stands on the map under its headings, in pixels; none when not said.
    head?: number,
    // The box of the current card, in the map's coordinates, null while it is not drawn; and without the room of its toolbar, for a
    // low map, where that was out of sight already.
    current: () => Rect | null,
    // Its key, which is held in its place as the cards of the map change (useglide.ts).
    stop?: () => string,
    bare?: () => Rect | null,
    // What the relations' lines take past the last column of cards, in the same coordinates (relationlines.besideCards()).
    beside: () => Omit<Beside, 'width'>,
    // Told the view the map was framed in, which React Flow tells nobody, and where it comes to rest; and, as the map goes, how
    // large it was and what stood on it, for the one drawn after it.
    onView: (viewport: Viewport) => void,
    onStands?: (measure: MapMeasure) => void,
};

/**
 * Whether the map opens on a part of what it shows for the room there is, a narrow or a low one: it has less margin then, a way
 * back there from the whole, and stands over that as its foot changes.
 *
 * @param {object} options What the hook needs.
 * @returns {boolean} Whether it does.
 */
const opensNarrow = ({opening, board}: FramingOptions): boolean => (board ? board.narrow : !!opening?.());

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

/**
 * Where the map is to be taken, by where it stands or will stand and its measures: the point for its middle and, where that
 * changes, the zoom; null to stay.
 */
export type Aim = (from: Viewport, measure: MapMeasure) => {x: number, y: number, zoom?: number} | null;

/** How near the map's edge a card is still whole, in pixels: the least move ends at the margin, or a hair from it. */
const EDGE = 8;

/** A card's box at a zoom, in the map's coordinates, with the room of its toolbar; null while it is not placed. */
type CardAt = (zoom: number) => Rect | null;

/** The zoom of a map taken to a card whose name was not there to be read. */
const READ_ZOOM = 0.8;

/**
 * What brings a card into sight, unless it is.
 *
 * @param {Function} card Its box at a zoom.
 * @param {object|null} bare Its box alone, for a map too low for both.
 * @param {string} by Where one goes that is hidden: to the middle, with what is round it, or no further than it takes to be seen.
 * @returns {Function} The aim.
 */
export const cardAim = (card: CardAt, bare: Rect | null, by: 'middle' | 'least'): Aim => (from, {view, obstacles}) => {
    const box = card(from.zoom);
    if (!box) {
        return null;
    }
    return by === 'least' ? branchTarget(box, [], from, view, obstacles) : panTarget(box, from, view, obstacles, undefined, bare);
};

/**
 * What brings a card out from under what covers it, or into sight: by the least, and where that has no way round what covers it, to
 * the middle of what is seen.
 *
 * @param {Function} card Its box at a zoom, with the room of its toolbar.
 * @param {object} bare Its box alone.
 * @returns {Function} The aim.
 */
const outAim = (card: CardAt, bare: Rect): Aim => (from, measure) =>
    cardAim(card, bare, 'least')(from, measure) ?? cardAim(card, bare, 'middle')(from, measure);

/**
 * What brings a card into sight that gets the focus where the map was put back as it was left: it stays there for as long as none
 * of the card is out of sight or covered, however near to what stands on the map, which was placed clear of it.
 *
 * @param {Function} card Its box at a zoom, with the room of its toolbar.
 * @param {object} bare Its box alone.
 * @returns {Function} The aim.
 */
export const stillAim = (card: CardAt, bare: Rect): Aim => (from, measure) =>
    (panTarget(bare, from, measure.view, measure.obstacles, 1) === null ? null : outAim(card, bare)(from, measure));

/** How far under what came over the map's head its first card stands, in pixels: a margin, and a line that it may say later. */
const UNDER = 12 + 20;

/**
 * What gives the map its cards back as something comes over its head: the current one by the least, and then the first one under
 * what came, with all that follows it. That only where the first one was in sight, or over it by less than what came takes: with
 * more of them there, others would be under it instead. And no further than the current card stays clear.
 *
 * What came lies on the current card where it lies on its toolbar alone. What was there before may: the map was left so.
 *
 * @param {Function} card The current card's box at a zoom, with the room of its toolbar.
 * @param {object} bare Its box alone.
 * @param {Array} boxes Every card's box.
 * @param {object|null} over What came, in pixels from the map's top left corner, with the room it is to have round it; null for
 *     what does not stand at its head.
 * @returns {Function} The aim.
 */
export const clearAim = (card: CardAt, bare: Rect, boxes: Rect[], over: Rect | null): Aim => (from, measure) => {
    const {view} = measure;
    const obstacles = over === null ? measure.obstacles : [...measure.obstacles, over];
    const {zoom} = from;
    const box = card(zoom);
    const covered = over !== null && box !== null && overlaps({x: box.x * zoom + from.x, y: box.y * zoom + from.y,
        width: box.width * zoom, height: box.height * zoom}, over);
    const first = (covered ? outAim : stillAim)(card, bare)(from, {...measure, obstacles});
    const there = first ? {x: view.width / 2 - first.x * zoom, y: view.height / 2 - first.y * zoom, zoom} : from;
    const tops = over === null ? [] : boxes.filter((box) => box.x * zoom + there.x < over.x + over.width
        && (box.x + box.width) * zoom + there.x > over.x).map((box) => box.y * zoom + there.y);
    const top = Math.min(...tops);
    const foot = over === null ? 0 : over.y + over.height;
    const down = foot + UNDER - top;
    if (!Number.isFinite(top) || top < (view.from ?? 0) - foot || down <= UNDER) {
        return first;
    }
    const lower = {...there, y: there.y + down};
    return panTarget(bare, lower, view, obstacles, 1) === null
        ? {x: (view.width / 2 - lower.x) / zoom, y: (view.height / 2 - lower.y) / zoom} : first;
};

/**
 * What leads somebody to a card. One that is in sight with its name, clear of what stands on the map, stays where it is, and the
 * map as the person had it; one that is not comes in by the least. The map is larger afterwards only where cards of that size have
 * no name (cardstep.stepOf()): round the card, so that it stays where it was.
 *
 * @param {Function} card Its box at a zoom.
 * @param {object|null} bare Its box alone, for a map too low for both.
 * @returns {Function} The aim.
 */
export const leadAim = (card: CardAt, bare: Rect | null): Aim => (from, {view, obstacles}) => {
    const named = stepOf(from.zoom) !== 'blocks';
    const zoom = named ? from.zoom : READ_ZOOM;
    const box = card(zoom);
    if (!box) {
        return null;
    }
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const near = named ? from : {x: from.x + x * (from.zoom - zoom), y: from.y + y * (from.zoom - zoom), zoom};
    const least = branchTarget(box, [], near, view, obstacles);
    if (least === null && named) {
        return null;
    }
    const to = least ?? {x: (view.width / 2 - near.x) / zoom, y: (view.height / 2 - near.y) / zoom};
    // By the least it may still be under something, where the map is too small to go round that.
    const there = {x: view.width / 2 - to.x * zoom, y: view.height / 2 - to.y * zoom, zoom};
    const clear = panTarget(bare ?? box, there, view, obstacles, EDGE) === null;
    return {...clear ? to : middleTarget(box, zoom, view, obstacles, undefined, bare), zoom};
};

/** The ways of taking the map somewhere, and what tells whether it still stands over the whole tree. */
export type Framing = {
    // Over the whole tree, and from there on a narrow workspace to its first view; to an aim, which resolves once it is there or
    // stays; and to another zoom over the map's middle, by the one it will have.
    fit: () => void,
    go: (aim: Aim, way?: 'way' | 'card') => Promise<void>,
    // Over the whole again where all there was before had been in sight, and else to an aim: for a card that comes.
    join: (before: Rect[], aim: Aim) => void,
    zoom: (by: (zoom: number) => number) => void,
    isWhole: (view: Viewport) => boolean,
    // Whether it stands where somebody has it, as of this moment: on no way, and owed no first view.
    rests: () => boolean,
};

/** How it goes to a view it opens with. */
const AT_ONCE: ViewMotion = {duration: 0};

/** What a step of the zoom makes of it: React Flow's own. */
export const ZOOM_STEP = 1.2;

/** A way the map goes: where that ends, null where only React Flow knows, and what takes it, given how it goes. */
type Way = {to: Viewport | null, move: (motion: ViewMotion) => Promise<unknown>};

/** A first view on its way: what resolves once it is there, or will never be, and what says so. */
type FirstView = {over: Promise<void>, end: () => void};

/**
 * A first view that begins.
 *
 * @returns {object} It.
 */
const firstView = (): FirstView => {
    let end!: () => void;
    const over = new Promise<void>((resolve) => {
        end = resolve;
    });
    return {over, end};
};

/** How long the map takes to where somebody is led, to bring a card into sight, and by a step of the zoom, in ms. */
const PLACING = {way: 300, card: 200, step: 150};

/**
 * The view with a point in the map's middle, by the size the map has now: React Flow centres by the one it heard of last.
 *
 * @param {object} point The point, in the map's coordinates.
 * @param {number} zoom The zoom.
 * @param {object} view The map's size.
 * @returns {object} The view.
 */
const viewOf = (point: {x: number, y: number}, zoom: number, view: MapView): Viewport =>
    ({x: view.width / 2 - point.x * zoom, y: view.height / 2 - point.y * zoom, zoom});

/**
 * Frame the map.
 *
 * @param {object} options What it needs.
 * @returns {object} What takes the map elsewhere.
 */
export const useFraming = (options: FramingOptions): Framing => {
    const {foot, dock, shows, shape} = options;
    const cardsread = options.board?.cards;
    const latest = useRef(options);
    latest.current = options;
    // The map before it changed, null until the first view is framed.
    const stood = useRef<MapMeasure | null>(null);
    // The first view the map was framed in, and whether the legend was waiting for its answer then.
    const early = useRef<Viewport | null>(null);
    const waited = useRef(false);
    // How much there was of what is still being read as it was framed.
    const framedat = useRef(cardsread);
    // The first view that is on its way, null for none, and what lets go of who waits for it: React Flow frames only once it has
    // measured the cards, and would then end any way begun before.
    const framing = useRef<FirstView | null>(null);
    // The way the map is on, null for none.
    const placing = useRef<Pick<Way, 'to'> | null>(null);
    // The end of a way over the whole tree, null for none: only React Flow knows where that is, so who is to go on from there
    // waits for it. And what those who wait have in common, null once their map is gone.
    const wholeway = useRef<Promise<unknown> | null>(null);
    const waiting = useRef<Pick<Way, 'to'> | null>(null);

    // Whether the first view of a map comes later than the page did: it was not drawn then, or in another shape.
    const late = useRef(false);

    // The view of the whole tree as it was framed last, and how much of the foot it was framed over.
    const whole = useRef<Viewport | null>(null);
    const over = useRef(0);
    // The way the map is on by React Flow's clock, for the cards' one to go on with; null for none.
    const bound = useRef<(() => GlideWay | null) | null>(null);
    // The shape it was framed in last; whether it is being framed once more; and where it was put back as it was drawn again.
    const shaped = useRef(shape);
    const reframes = useRef(false);
    const putback = useRef<Viewport | null>(null);

    /**
     * Where the map stands once whatever the cards' clock takes it to is over; where it is, when that takes it nowhere.
     *
     * @returns {object} The view.
     */
    const standsAt = useCallback((): Viewport => {
        const {flow, glide} = latest.current;
        return glide?.runs() ? glide.ends() : flow.getViewport();
    }, []);

    /**
     * Whether the map stands where somebody has it: a first view that is still owed is nobody's, but one a hand has left is.
     *
     * @returns {boolean} Whether it does.
     */
    const rests = useCallback((): boolean => {
        const {flow, canvas, glide, restores, shape: drawn} = latest.current;
        if (canvas.current === null || stood.current === null || drawn === null || shaped.current !== drawn
            || restores?.() || glide?.runs()) {
            return false;
        }
        return framing.current === null && placing.current === null && !reframes.current
            && !(waited.current && sameView(early.current, flow.getViewport()));
    }, []);

    /**
     * Tell where the map stands, once it has come to rest there: until then it was only passing by.
     *
     * @returns {void}
     */
    const tellRest = useCallback((): void => {
        if (rests()) {
            latest.current.onView(latest.current.flow.getViewport());
        }
    }, [rests]);

    /**
     * Move the map: by the clock of the cards while they glide, and else by React Flow's.
     *
     * @param {object} next Where that ends, null where React Flow is to say, and what says it for the cards' places to be.
     * @param {object} motion How it goes.
     * @param {Function} own What has React Flow do it.
     * @returns {Promise} Resolves once it is there, or stopped.
     */
    const move = useCallback(({to, again}: {to: Viewport | null, again: GlideWay['again']}, motion: ViewMotion,
        own: () => Promise<unknown>): Promise<unknown> => {
        const {glide} = latest.current;
        /**
         * The way, by the cards' clock.
         *
         * @returns {object|null} It, null while nobody can say where it ends.
         */
        const way = (): GlideWay | null => {
            const end = to ?? again?.();
            return end ? {to: end, again, time: motion.duration} : null;
        };
        const next = glide?.runs() ? way() : null;
        if (glide && next) {
            return glide.take(next);
        }
        if (!glide) {
            return own();
        }
        bound.current = way;
        return own().then(() => {
            bound.current = bound.current === way ? null : bound.current;
            // The cards set out meanwhile: it goes on by their clock.
            return glide.arrives();
        });
    }, []);

    /**
     * How the whole tree is framed now.
     *
     * @returns {object} The options.
     */
    const wholeOptions = useCallback((): FitViewOptions => {
        const {canvas, reserve, head = 0, board, beside} = latest.current;
        over.current = coveredFoot(canvas.current, latest.current.few) + (reserve?.() ?? 0);
        const width = canvas.current?.clientWidth ?? 0;
        const margin = opensNarrow(latest.current) ? NARROW_MARGIN : undefined;
        return fitOptions(over.current, {width, ...beside()}, margin, head, !board);
    }, []);

    /**
     * Where a board that not even the least zoom can hold is framed.
     *
     * @returns {object|null} The view, null for one that it can, and in Columns, whose root stands in the middle.
     */
    const beginning = useCallback((): Viewport | null => {
        const {canvas, boxes, board, rtl = false} = latest.current;
        const [measure, all] = [board ? measureMap(canvas.current) : null, Object.values(boxes?.() ?? {})];
        return measure && all.length > 0 ? beginningView(all, measure.view, wholeOptions(), rtl) : null;
    }, [wholeOptions]);

    /**
     * Where the map has the whole tree, with every card where it will be.
     *
     * @returns {object} The view.
     */
    const wholeEnd = useCallback((): Viewport => {
        const {canvas, boxes} = latest.current;
        const [measure, all] = [measureMap(canvas.current), Object.values(boxes?.() ?? {})];
        if (!measure || all.length === 0) {
            return standsAt();
        }
        return beginning() ?? wholeView(all, measure.view, wholeOptions());
    }, [wholeOptions, standsAt, beginning]);

    const fit = useCallback((motion: ViewMotion): Promise<void> => {
        const {flow, onView} = latest.current;
        const start = beginning();
        return move({to: start, again: wholeEnd}, motion, () => (start ? flow.setViewport(start, motion)
            : flow.fitView({...wholeOptions(), ...motion}))).then(() => {
            whole.current = flow.getViewport();
            return onView(flow.getViewport());
        });
    }, [move, wholeEnd, wholeOptions, beginning]);

    /**
     * Take the map to its first view: over one column or one domain where it opens on one, over the whole tree elsewhere.
     *
     * @param {object} motion How it goes.
     * @returns {Promise} Resolves once it is there.
     */
    const show = useCallback((motion: ViewMotion): Promise<void> => {
        const {flow, onView} = latest.current;
        /**
         * Where that is, as the map and its cards are now.
         *
         * @returns {object|null} The view, null for the whole tree.
         */
        const at = (): Viewport | null => {
            const {canvas, opening, board, later, head = 0, reserve, rtl = false} = latest.current;
            const column = opening?.() ?? null;
            const measure = column || board || late.current ? measureMap(canvas.current) : null;
            const covered = coveredFoot(canvas.current, latest.current.few) + (reserve?.() ?? 0);
            const map = measure && !column ? {...measure, head, foot: covered} : null;
            const domain = (map && (board ? board.view : later)?.(map)) ?? null;
            return measure && column ? openingView(column, measure, rtl) : domain;
        };
        const to = at();
        /**
         * The same once the cards have other places to go to.
         *
         * @returns {object} The view.
         */
        const again = (): Viewport => at() ?? wholeEnd();
        return to ? move({to, again}, motion, () => flow.setViewport(to, motion))
            .then(() => onView(flow.getViewport())) : fit(motion);
    }, [fit, move, wholeEnd]);

    /**
     * Frame the first view once more, a frame later: the panes have their widths once they are measured, React Flow hears of
     * the map's after its cards', and the legend may have had its answer. Not when somebody moved the map meanwhile, or it is on
     * its way to a card and has not begun to move.
     *
     * @returns {void}
     */
    const reframe = useCallback((): void => {
        const {flow, settled} = latest.current;
        framing.current = null;
        waited.current = !settled;
        if (stood.current !== null && placing.current === null && sameView(early.current, standsAt())) {
            reframes.current = true;
            show(AT_ONCE).then(() => {
                early.current = flow.getViewport();
                return null;
            }).catch(() => null).finally(() => {
                reframes.current = false;
                tellRest();
            });
            return;
        }
        tellRest();
    }, [show, standsAt, tellRest]);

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
     * What is seen of the map from a view, between what stands at its head and at its foot.
     *
     * @param {object} from The view.
     * @returns {object|null} The box, in the map's coordinates; null while it is not drawn.
     */
    const seenFrom = useCallback(({x, y, zoom}: Viewport): Rect | null => {
        const {canvas} = latest.current;
        const measure = measureMap(canvas.current);
        if (!measure) {
            return null;
        }
        const {view, obstacles} = measure;
        const covered = coveredFoot(canvas.current, latest.current.few);
        const top = roomTop(obstacles, view, 0);
        const bottom = Math.min(view.to ?? view.height, view.height - (covered > 0 ? covered + FOOT_STANDS : 0));
        return {x: (0 - x) / zoom, y: (top - y) / zoom, width: view.width / zoom, height: Math.max(0, bottom - top) / zoom};
    }, []);

    /**
     * Whether a view has no card in sight, as where branches were closed since it was left.
     *
     * @param {object} from The view.
     * @returns {boolean} Whether it has none.
     */
    const isEmpty = useCallback((from: Viewport): boolean => {
        const [seen, all] = [seenFrom(from), Object.values(latest.current.boxes?.() ?? {})];
        return seen !== null && all.length > 0 && !all.some(({x, y, width, height}) => x < seen.x + seen.width
            && x + width > seen.x && y < seen.y + seen.height && y + height > seen.y);
    }, [seenFrom]);

    /**
     * The way to the nearest card, by the least, from a view that has none in sight once the cards of the map have changed: a hand
     * may have stopped it over empty ground. None for who is on a way, or has the map in their hand, nor while a view is owed.
     *
     * @param {object} from Where the map will stand.
     * @returns {object|null} The way, null to stay.
     */
    const nearest = useCallback((from: Viewport): GlideWay | null => {
        const {canvas, boxes, restores} = latest.current;
        const taken = placing.current !== null || framing.current !== null || held.current() || restores?.();
        if (taken || (waited.current && sameView(early.current, from)) || !isEmpty(from)) {
            return null;
        }
        const [seen, measure] = [seenFrom(from), measureMap(canvas.current)];
        /**
         * How far a card is from what is seen.
         *
         * @param {object} box Its box.
         * @returns {number} How far, in the map's coordinates.
         */
        const away = (box: Rect): number => (seen ? Math.hypot(
            Math.max(0, seen.x - box.x - box.width, box.x - seen.x - seen.width),
            Math.max(0, seen.y - box.y - box.height, box.y - seen.y - seen.height)) : 0);
        const card = Object.values(boxes?.() ?? {}).reduce((best, box) => (away(box) < away(best) ? box : best));
        const target = measure && branchTarget(card, [], from, measure.view, measure.obstacles);
        return target && measure ? {to: viewOf(target, from.zoom, measure.view), again: null, time: 0} : null;
    }, [isEmpty, seenFrom]);

    /**
     * The view a map was left in, moved by the least that has in sight what has to be.
     *
     * @param {object} back Where it was left.
     * @returns {object} The view.
     */
    const viewBack = useCallback((back: MapBack): Viewport => {
        const {canvas, current} = latest.current;
        const measure = measureMap(canvas.current);
        const card = back.follow ? current() : back.stood && seenBefore(back.view, back.stood);
        const target = card && measure ? branchTarget(card, [], back.view, measure.view, measure.obstacles) : null;
        return target && measure ? viewOf(target, back.view.zoom, measure.view) : back.view;
    }, [seenBefore]);

    /**
     * Note whether the map came back to the whole of it: on a narrow one the same button leads from there to the current column
     * or domain, and would do nothing at the first press.
     *
     * @param {object} back Where it was left.
     * @returns {void}
     */
    const noteWhole = useCallback((back: MapBack): void => {
        if (back.whole) {
            [whole.current, over.current] = [back.view, coveredFoot(latest.current.canvas.current, latest.current.few)];
        }
    }, []);

    /**
     * Frame the first view.
     *
     * @returns {void}
     */
    const frame = useCallback((): void => {
        const {flow, first} = latest.current;
        const back = first?.() ?? null;
        if (back) {
            flow.setViewport(viewBack(back)).then(() => {
                putback.current = flow.getViewport();
                noteWhole(back);
                return latest.current.onView(putback.current);
            }).catch(() => null);
            return;
        }
        const begun = firstView();
        framing.current = begun;
        show(AT_ONCE).then(() => {
            early.current = latest.current.flow.getViewport();
            window.requestAnimationFrame(reframe);
            return begun.end();
        }).catch(() => {
            framing.current = null;
            begun.end();
        });
    }, [show, reframe, viewBack, noteWhole]);

    // Whether what stands on the map changed while somebody had it in their hand, or while it was on its way to a view: the peek is
    // as tall as the name of what was just selected, and the least move from halfway there would end the way.
    const owed = useRef(false);
    const retake = useRef<() => void>(() => undefined);
    const held = useRef<() => boolean>(() => false);

    /**
     * Take the map somewhere, what changes at its foot meanwhile waiting until it is there. It is there when React Flow says so, or
     * that somebody stopped it: a slow page is not there when the time for it is over. It leaves once a first view is there, and
     * goes straight on a large map, whoever sends it.
     *
     * Whoever is sent elsewhere on a way over the whole tree leaves once that is at its end, one after the other.
     *
     * @param {number} time How long it takes, in milliseconds.
     * @param {Function} plan What takes it, asked as it leaves; null to stay.
     * @returns {Promise} Resolves once it is there, stays, or is on another way.
     */
    const travel = useCallback((time: number, plan: () => Way | null): Promise<void> => {
        /**
         * Leave, and arrive.
         *
         * @returns {Promise} Resolves then.
         */
        const leave = async(): Promise<void> => {
            const way = plan();
            if (way) {
                placing.current = way;
                const end = way.move(viewMotion(time, latest.current.cards ?? 0)).catch(() => null);
                wholeway.current = way.to ? null : end;
                await end;
                if (wholeway.current === end) {
                    wholeway.current = null;
                }
                if (placing.current !== way) {
                    return;
                }
                placing.current = null;
            }
            retake.current();
            tellRest();
        };
        const first = framing.current?.over;
        if (!first && !wholeway.current) {
            return leave();
        }
        const waits = waiting.current ?? {to: null};
        waiting.current = waits;
        placing.current = waits;
        /**
         * Wait, and leave.
         *
         * @returns {Promise} Resolves once it is there, or the map is gone.
         */
        const leaveAfter = async(): Promise<void> => {
            await first;
            while (wholeway.current) {
                await wholeway.current;
            }
            if (waiting.current !== waits) {
                return;
            }
            if (placing.current === waits) {
                placing.current = null;
            }
            await leave();
        };
        return leaveAfter();
    }, [tellRest]);

    /**
     * Whether a narrow map stands over the whole tree, where it stays as its foot changes: moved for one card, others would leave
     * it. Over a taller foot it is framed again.
     *
     * @param {object} viewport Where it stands.
     * @returns {boolean} Whether it does.
     */
    const staysWhole = useCallback((viewport: Viewport): boolean => {
        const {canvas} = latest.current;
        if (!opensNarrow(latest.current) || !sameView(whole.current, viewport)) {
            return false;
        }
        if (coveredFoot(canvas.current, latest.current.few) > over.current) {
            travel(PLACING.card, () => ({to: null, move: fit})).catch(() => null);
        }
        return true;
    }, [fit, travel]);

    /**
     * Bring the current card back into sight, by the least, where the change took it from there.
     *
     * @param {object} viewport Where the map stands.
     * @param {object} before The map before.
     * @param {object} measure The map now.
     * @returns {void}
     */
    const bringBack = useCallback((viewport: Viewport, before: MapMeasure, measure: MapMeasure): void => {
        const card = seenBefore(viewport, before);
        const target = card ? branchTarget(card, [], viewport, measure.view, measure.obstacles) : null;
        if (target) {
            const {x, y} = target;
            travel(PLACING.card, () => ({
                to: viewOf(target, viewport.zoom, measure.view),
                /**
                 * Take it there.
                 *
                 * @param {object} motion How it goes.
                 * @returns {Promise} Resolves then.
                 */
                move: (motion) => move({to: viewOf(target, viewport.zoom, measure.view), again: null}, motion,
                    () => latest.current.flow.setCenter(x, y, {zoom: viewport.zoom, ...motion})),
            })).catch(() => null);
        }
    }, [seenBefore, travel, move]);

    /**
     * Take what stands on the map now, and move the map for it when that is due. Not under a hand: a wheel or a drag in progress
     * goes on from where the map is. Nor for what stands there alone while the map is another size since, as when a page is made
     * narrow and the peek comes: React Flow would centre by the size it heard of last, and the size is taken once it rests.
     *
     * @param {boolean} rests Whether the map's size has been at rest.
     * @returns {void}
     */
    const take = useCallback((rests: boolean): void => {
        const {canvas, settled, board} = latest.current;
        const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
        const before = stood.current;
        if (!measure) {
            // The next map drawn is on no way of this one's.
            placing.current = null;
            waiting.current = null;
            wholeway.current = null;
            framing.current?.end();
            framing.current = null;
        }
        owed.current = measure !== null && before !== null && (placing.current !== null || held.current());
        if (owed.current) {
            return;
        }
        if (!rests && isResized(before, measure)) {
            return;
        }
        stood.current = measure;
        // A map that is on its way to somebody before its first view goes there, and not over the whole tree.
        if (!measure || placing.current !== null || (before !== null && framing.current)) {
            return;
        }
        const viewport = standsAt();
        const more = framedat.current !== board?.cards;
        framedat.current = board?.cards;
        if (before === null || (waited.current && (settled || more) && sameView(early.current, viewport))) {
            frame();
            return;
        }
        waited.current = waited.current && !settled;
        if (staysWhole(viewport)) {
            return;
        }
        bringBack(viewport, before, measure);
    }, [frame, staysWhole, bringBack, standsAt]);
    /**
     * Take what changed while nothing could be taken.
     *
     * @returns {void}
     */
    retake.current = (): void => {
        if (owed.current) {
            take(true);
        }
    };
    /**
     * Take the map to an aim, asked of where it will stand: on its way it only passes by.
     *
     * @param {string} way Whether it leads somebody there, brings a card into sight or is a step of the zoom.
     * @param {Function} aim The aim.
     * @returns {Promise} Resolves once it is there; at once where it stays.
     */
    const sendTo = useCallback((way: keyof typeof PLACING, aim: Aim): Promise<void> => travel(PLACING[way], () => {
        const {flow, canvas, glide: clock} = latest.current;
        const measure = measureMap(canvas.current);
        const from = clock?.runs() ? clock.ends() : placing.current?.to ?? flow.getViewport();
        const point = measure && aim(from, measure);
        if (!measure || !point) {
            return null;
        }
        const to = viewOf(point, point.zoom ?? from.zoom, measure.view);
        return {
            to,
            /**
             * Take it there.
             *
             * @param {object} motion How it goes.
             * @returns {Promise} Resolves then.
             */
            move: (motion) => move({to, again: null}, motion, () => flow.setViewport(to, motion)),
        };
    }), [travel, move]);

    // Whether the cards came to rest since somebody last saw to it that one of them is in sight.
    const unseen = useRef(false);
    /**
     * Bring the nearest card into sight where a change has ended with none there, as when a hand stopped the view between two
     * arrangements: once that hand is off the map, and never for a pan alone.
     *
     * @returns {void}
     */
    const seek = useCallback((): void => {
        if (!unseen.current || held.current()) {
            return;
        }
        unseen.current = false;
        const to = rests() ? nearest(latest.current.flow.getViewport())?.to : null;
        if (to) {
            sendTo('card', (from, {view}) => ({x: (view.width / 2 - to.x) / to.zoom, y: (view.height / 2 - to.y) / to.zoom}))
                .catch(() => null);
        }
    }, [rests, nearest, sendTo]);
    held.current = useHand(options.canvas, foot > 0, () => {
        retake.current();
        seek();
    });

    useEffect(() => {
        late.current = latest.current.canvas.current === null;
    }, []);

    // The cards set out while the map is on its way: their clock takes it on from there.
    const {glide} = options;
    useLayoutEffect(() => {
        glide?.follow({
            /**
             * The way it is on.
             *
             * @returns {object|null} It, null for none.
             */
            way: () => bound.current?.() ?? null,
            /**
             * Whether its first view is still to be framed again.
             *
             * @returns {boolean} Whether it is.
             */
            owes: () => framing.current !== null || (waited.current && sameView(early.current, standsAt())),
            /**
             * Whether it is being put back as it was before, until somebody moves it.
             *
             * @returns {boolean} Whether it is.
             */
            still: () => {
                const framed = putback.current ?? early.current;
                return (latest.current.restores?.() ?? false)
                    && (framed === null || sameView(framed, latest.current.flow.getViewport()));
            },
            /**
             * Take that nothing is on its way any more.
             *
             * @returns {void}
             */
            rested: () => {
                unseen.current = true;
                seek();
                tellRest();
            },
            /**
             * The current card.
             *
             * @returns {string|null} Its key.
             */
            current: () => latest.current.stop?.() ?? null,
            /**
             * What is seen of it, where it stands now.
             *
             * @returns {object|null} The box, in the map's coordinates.
             */
            sight: () => seenFrom(latest.current.flow.getViewport()),
            nearest,
        });
        return () => glide?.follow(null);
    }, [glide, standsAt, tellRest, seenFrom, nearest, seek]);

    // Another shape: where that was left, or its first view, on the way everybody goes, so that whoever is led somewhere since goes
    // on from there. What was known of the views of the one before is of no use to it. Before what follows, which would bring the
    // current card back by the least first.
    useEffect(() => {
        if (shaped.current === shape) {
            return;
        }
        shaped.current = shape;
        [whole.current, waited.current] = [null, false];
        if (shape === null || stood.current === null) {
            return;
        }
        const {flow, was, clears} = latest.current;
        const back = was?.() ?? null;
        /**
         * Take it there, and note what it is framed over when that is a first view.
         *
         * @param {object} motion How it goes.
         * @returns {Promise} Resolves then.
         */
        const go = async(motion: ViewMotion): Promise<void> => {
            if (back) {
                /**
                 * Where that is, as the cards are now: another one where it has none of them in sight, or has the current one
                 * under what is told as the map goes there.
                 *
                 * @returns {object} The view.
                 */
                const again = (): Viewport => {
                    const left = viewBack({...back, follow: back.follow || isEmpty(back.view)});
                    const measure = measureMap(latest.current.canvas.current);
                    const clear = measure && clears?.()?.(left, measure);
                    return clear && measure ? viewOf(clear, left.zoom, measure.view) : left;
                };
                const to = again();
                await move({to, again}, motion, () => flow.setViewport(to, motion));
                // Exactly there: what stands on this shape covers what it did as it was left.
                stood.current = back.follow ? stood.current : measureMap(latest.current.canvas.current) ?? stood.current;
                noteWhole(back);
                latest.current.onView(flow.getViewport());
                return;
            }
            waited.current = !latest.current.settled;
            late.current = true;
            await show(motion);
            early.current = flow.getViewport();
        };
        const stop = latest.current.stop?.();
        travel(PLACING.way, () => ({to: null, move: go})).then(() => {
            take(true);
            // Somebody pressed a card as it went by.
            return latest.current.stop?.() !== stop && rests()
                ? sendTo('card', cardAim(() => latest.current.current(), null, 'least')) : null;
        }).catch(() => null);
    }, [shape, show, take, travel, viewBack, move, isEmpty, noteWhole, rests, sendTo]);

    useEffect(() => take(typeof ResizeObserver === 'undefined'), [foot, dock, shows, cardsread, take]);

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
            late.current = true;
            if (stood.current) {
                latest.current.onStands?.(stood.current);
            }
        };
    }, [drawn, take]);

    return useMemo(() => ({
        /**
         * Over the whole tree, or back from there where the first view is another: on a narrow workspace, or in a low window.
         *
         * @returns {void}
         */
        fit: () => {
            const back = opensNarrow(latest.current) && sameView(whole.current, latest.current.flow.getViewport());
            travel(PLACING.way, () => ({to: null, move: back ? show : fit})).catch(() => null);
        },
        /**
         * To an aim.
         *
         * @param {Function} aim The aim.
         * @param {string} way Whether it leads somebody there, or brings a card into sight.
         * @returns {Promise} Resolves once it is there; at once where it stays.
         */
        go: (aim, way = 'card') => sendTo(way, aim),
        /**
         * For a card that came.
         *
         * @param {Array} before Where those were that were there before it.
         * @param {Function} aim The aim to it.
         * @returns {void}
         */
        join: (before, aim) => {
            const seen = seenFrom(latest.current.flow.getViewport());
            const all = seen !== null && before.every(({x, y, width, height}) => x >= seen.x && y >= seen.y
                && x + width <= seen.x + seen.width && y + height <= seen.y + seen.height);
            (all ? travel(PLACING.way, () => ({to: null, move: fit})) : sendTo('card', aim)).catch(() => null);
        },
        /**
         * To another zoom, over the map's middle: of the zoom it will have, since the next press comes before the step is over.
         *
         * @param {Function} by The zoom, given that one.
         * @returns {void}
         */
        zoom: (by) => {
            sendTo('step', (from, {view}) => {
                const zoom = Math.min(ZOOM.max, Math.max(ZOOM.min, by(from.zoom)));
                return zoom === from.zoom ? null
                    : {x: (view.width / 2 - from.x) / from.zoom, y: (view.height / 2 - from.y) / from.zoom, zoom};
            }).catch(() => null);
        },
        /**
         * Whether a view is that of the whole tree.
         *
         * @param {object} view The view.
         * @returns {boolean} Whether it is.
         */
        isWhole: (view) => sameView(whole.current, view),
        rests,
    }), [travel, sendTo, fit, show, rests, seenFrom]);
};
