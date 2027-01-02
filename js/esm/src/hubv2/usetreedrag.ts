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
 * A row of the outline dragged by the mouse: from the press to the place it is let go over.
 *
 * It only finds a place. What the place means is droptarget.ts's, and a drop is a move like any other, asked of the workspace
 * (moves.move()), which reads the branches again before anything is written. "Move to" reaches every place a drag does, by
 * keyboard, so a finger and a pen keep their scroll and their long press.
 *
 * A press is a click until the pointer has gone further than a hand that means to stay still and QUICK has passed: let go
 * before that it selects the row pressed, wherever it ends, so a trembling or hurried click moves nothing. The list takes hold
 * of the pointer only then, or a plain click would never reach its row. The click the browser sends after a drag is swallowed.
 * A row taken hold of while a move is out waits with words, and becomes a drag where the pointer is once that move has ended. The
 * rows may have moved under it at that moment, so it is dropped nowhere until the person has gone on with it. Escape gives it up,
 * waiting or not.
 *
 * Near an edge the list scrolls, but only for a pointer that went towards it: the last row in sight is at the edge, and would run
 * away under a hand that has not moved.
 *
 * A list with no levels drags by the same rules (`flat`): a place there is before or after a row, and nothing opens.
 *
 * The rows are measured where they are drawn, each time: the list scrolls under a pointer that stands still. React hears of a
 * drag only when its target changes; the copy that follows the pointer is moved by its style.
 *
 * @module     local_dimensions/hubv2/usetreedrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {PointerEvent as ReactPointerEvent, RefObject} from 'react';
import {DWELL_MS, EDGE_EVERY, EDGE_WAIT, dropTarget, edgeStep, flatTarget, meansEdge, opensOnRest, pointAt} from './droptarget';
import type {Gap, Pointed, Target} from './droptarget';
import {ownsPress, withinReach} from './gestures';
import {ghostPlace} from './ghostplace';
import {competencyKey} from './graph';
import type {Place} from './movesteps';
import type {OutlineRow} from './outlinerows';
import {pageScroller, scrollerOf} from './scroller';
import type {Tree} from './tree';

/** How soon after it began a press let go is a click however far it went, in milliseconds. */
export const QUICK = 200;

/** Why a row does not drag: in words beside the pointer (something is picked, a move is out), or without any. */
export type Bar = 'picks' | 'moves' | 'silent';

/** The competency dragged, and where it would land. */
export type Dragged = {id: number, target: Target};

/** What is dragged over: a tree, by its rows as drawn and what they were made from; or a list with no levels, by its ids. */
type Ground = {
    flat?: undefined,
    rows: OutlineRow[],
    tree: Tree,
    // The pointer rested on a closed branch, or on a branch's "load more".
    open: (parent: number) => void,
    more: (parent: number) => void,
} | {
    // The rows in their order, each with its id as its `data-key`.
    flat: number[],
};

/** What a drag needs of the workspace, read when it is needed. */
export type DragHost = Ground & {
    rtl: boolean,
    // What keeps a row from being dragged now, null for nothing.
    bar: () => Bar | null,
    // A drag began: the row takes the focus. It is over, however it ended.
    began: (id: number) => void,
    ended: () => void,
    // The press was a click after all.
    select: (id: number) => void,
    drop: (id: number, place: Place) => void,
    // Escape was pressed.
    cancelled: () => void,
};

/** The drag of a workspace's outline. */
export type TreeDrag = {
    dragged: Dragged | null,
    // A drag tried that cannot be, with words to say why, while the button is held.
    barred: Exclude<Bar, 'silent'> | null,
    // Whether a row is being dragged, as of this moment.
    active: () => boolean,
    // The pointer pressed on a competency's row.
    press: (id: number, event: ReactPointerEvent<HTMLElement>) => void,
    // Put the copy, or the words alone, where the pointer is.
    place: () => void,
};

/** The pointer, from the window's top left corner. */
type Point = {x: number, y: number};

/** What of an element is in the window, from top to bottom. */
type Span = {top: number, bottom: number};

/**
 * What of an element the window shows.
 *
 * @param {Element} element The element.
 * @returns {object} From where to where, in pixels from the window's top.
 */
const shownOf = (element: Element): Span => {
    const box = element.getBoundingClientRect();
    return {top: Math.max(0, box.top), bottom: Math.min(window.innerHeight, box.bottom)};
};

/**
 * The child of the list a height is in, or the last one above it.
 *
 * @param {HTMLElement} list The list.
 * @param {number} y The height.
 * @returns {Element|null} The first child that ends under it, null when all end above.
 */
const childAt = (list: HTMLElement, y: number): Element | null => {
    let from = 0;
    let to = list.children.length;
    while (from < to) {
        const middle = Math.floor((from + to) / 2);
        if (list.children[middle].getBoundingClientRect().bottom > y) {
            to = middle;
        } else {
            from = middle + 1;
        }
    }
    return list.children[from] ?? null;
};

/**
 * What the pointer is on, in the list.
 *
 * @param {HTMLElement} list The list.
 * @param {object} pointer The pointer.
 * @param {boolean} rtl Whether the text runs from right to left.
 * @returns {object|string|null} A row by its key, how far down it and how far from the start edge; the room under the last
 *     row; or null, outside the list and on what is no row. What is drawn under a row and is none names it in `data-after`:
 *     it is the end of that row.
 */
const lookAt = (list: HTMLElement, {x, y}: Point, rtl: boolean):
    {key: string, ratio: number, inset: number} | 'below' | null => {
    const box = list.getBoundingClientRect();
    const shown = shownOf(list);
    if (x < box.left || x > box.right || y < shown.top || y > shown.bottom) {
        return null;
    }
    const child = childAt(list, y);
    if (!child) {
        return 'below';
    }
    const {key = (child as HTMLElement).dataset.after, after} = (child as HTMLElement).dataset;
    if (key === undefined) {
        return null;
    }
    const row = child.getBoundingClientRect();
    return {key, ratio: after ? 1 : Math.max(0, (y - row.top) / row.height), inset: rtl ? box.right - x : x - box.left};
};

/**
 * Let the click that ends a press reach nobody. The browser sends it with the release, or not at all.
 *
 * @returns {void}
 */
export const swallowClick = (): void => {
    /**
     * Stop it.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    const stop = (event: Event): void => {
        event.preventDefault();
        event.stopPropagation();
    };
    document.addEventListener('click', stop, true);
    window.setTimeout(() => document.removeEventListener('click', stop, true), 0);
};

/**
 * Which row has a key.
 *
 * @param {object} host The workspace.
 * @param {string} key The key.
 * @returns {number} The row's index, -1 for none.
 */
const indexOf = (host: DragHost, key: string): number =>
    (host.flat ? host.flat.findIndex((id) => String(id) === key) : host.rows.findIndex((row) => row.key === key));

/**
 * Whether what is dragged is among the rows.
 *
 * @param {object} host The workspace.
 * @param {number} id The competency.
 * @returns {boolean} Whether it is.
 */
const isDrawn = (host: DragHost, id: number): boolean => indexOf(host, host.flat ? String(id) : competencyKey(id)) >= 0;

/**
 * Where the row would land.
 *
 * @param {object} host The workspace.
 * @param {number} id The competency dragged.
 * @param {object|string|null} pointed What the pointer is on.
 * @returns {object} The target.
 */
const judge = (host: DragHost, id: number, pointed: Pointed): Target =>
    (host.flat ? flatTarget(host.flat, id, pointed) : dropTarget(host.rows, host.tree, id, pointed));

/** Where a press is: waiting to be a drag, one, held back with words, or over with the button still down. */
type Phase = 'none' | 'pressed' | 'dragging' | 'barred' | 'spent';

/**
 * The drag of the outline's rows.
 *
 * @param {object} list The ref of the element around the rows.
 * @param {object} ghost The ref of what follows the pointer.
 * @param {object} host What it needs of the workspace; set before anything is pressed.
 * @param {Array} rows The rows, whose change is a change of what is under the pointer.
 * @param {boolean} working Whether a move is out, whose end lets go of a row that waits.
 * @returns {object} The drag.
 */
export const useTreeDrag = (
    list: RefObject<HTMLElement | null>,
    ghost: RefObject<HTMLDivElement | null>,
    host: RefObject<DragHost | null>,
    rows: OutlineRow[] | number[],
    working: boolean,
): TreeDrag => {
    const [dragged, setDragged] = useState<Dragged | null>(null);
    const [barred, setBarred] = useState<TreeDrag['barred']>(null);

    // An initialiser, which runs at the mount alone: one drag for the life of the workspace.
    const [drag] = useState(() => {
        let phase: Phase = 'none';
        let press = {id: 0, pointerid: 0, x: 0, y: 0, at: 0};
        let pointer: Point = {x: 0, y: 0};
        // Whether the press went further than a click's.
        let far = false;
        let gap: Gap = null;
        let target: Target = {kind: 'none'};
        let waiting = 0;
        let edge = 0;
        let step = 0;
        // The highest and the lowest the pointer was since the press.
        let been = {high: 0, low: 0};
        // What the row waits for, once it is held back.
        let why: Bar | null = null;
        // A row that waited, from when it became a drag: where the pointer stood, and whether it went on from there.
        let woke: Point & {at: number, left: boolean} | null = null;
        let resting = {on: '', timer: 0};
        const heard: [string, (event: never) => void][] = [];

        /**
         * The workspace.
         *
         * @returns {object} What it lends.
         */
        const at = (): DragHost => host.current as DragHost;

        /**
         * Take where the pointer is.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const note = (event: PointerEvent): void => {
            pointer = {x: event.clientX, y: event.clientY};
            been = {high: Math.min(been.high, pointer.y), low: Math.max(been.low, pointer.y)};
            if (woke && !withinReach(woke, pointer)) {
                woke.left = true;
            }
        };

        /**
         * Put what follows the pointer beside it.
         *
         * @returns {void}
         */
        const place = (): void => {
            const element = ghost.current;
            if (element) {
                const size = {width: element.offsetWidth, height: element.offsetHeight};
                const view = {width: window.innerWidth, height: window.innerHeight};
                const {left, top} = ghostPlace(pointer, size, view, at().rtl);
                element.style.left = `${left}px`;
                element.style.top = `${top}px`;
            }
        };

        /**
         * Take what is drawn of the drag away, and everything that would go on by itself.
         *
         * @returns {void}
         */
        const clear = (): void => {
            window.clearTimeout(waiting);
            window.clearTimeout(resting.timer);
            window.clearTimeout(edge);
            waiting = 0;
            edge = 0;
            resting = {on: '', timer: 0};
            setBarred(null);
            if (phase === 'dragging') {
                setDragged(null);
                if (list.current?.hasPointerCapture?.(press.pointerid)) {
                    list.current.releasePointerCapture(press.pointerid);
                }
                at().ended();
            }
        };

        /**
         * Be done with the press: the button is up.
         *
         * @returns {void}
         */
        const stop = (): void => {
            clear();
            phase = 'none';
            heard.forEach(([type, listener]) => document.removeEventListener(type, listener as EventListener, true));
        };

        /**
         * Give a drag up with the button still down: what is heard until it comes up is no click.
         *
         * @returns {void}
         */
        const spend = (): void => {
            clear();
            phase = 'spent';
        };

        /**
         * Open what the pointer has rested on, once it has.
         *
         * @param {object|string|null} pointed What it is on.
         * @returns {void}
         */
        const rest = (pointed: Pointed): void => {
            const ground = at();
            if (ground.flat) {
                return;
            }
            const opens = opensOnRest(ground.rows, ground.tree, press.id, pointed);
            const on = opens ? `${opens.kind} ${opens.parent}` : '';
            if (on === resting.on) {
                return;
            }
            window.clearTimeout(resting.timer);
            resting = {on, timer: opens ? window.setTimeout(() => {
                const now = at();
                if (!now.flat) {
                    now[opens.kind](opens.parent);
                }
            }, DWELL_MS) : 0};
        };

        /**
         * Work out where the row would land, from where the pointer and the rows are now.
         *
         * @returns {void}
         */
        const aim = (): void => {
            const seen = list.current ? lookAt(list.current, pointer, at().rtl) : null;
            const row = seen === null || seen === 'below' ? -1 : indexOf(at(), seen.key);
            let pointed: Pointed = seen === 'below' ? seen : null;
            if (seen !== null && seen !== 'below' && row >= 0) {
                ({gap, pointed} = pointAt(gap, row, seen.ratio, seen.inset));
            } else {
                gap = null;
            }
            const next = judge(at(), press.id, pointed);
            if (JSON.stringify(next) !== JSON.stringify(target)) {
                target = next;
                setDragged({id: press.id, target});
            }
            rest(pointed);
        };

        /**
         * Scroll while the pointer is near an edge of what scrolls, or past it between its sides, after a moment there.
         *
         * @returns {void}
         */
        const nearEdge = (): void => {
            const element = list.current;
            if (!element) {
                return;
            }
            const scroller = scrollerOf(element);
            const {left, right} = element.getBoundingClientRect();
            const {top, bottom} = scroller === pageScroller() ? {top: 0, bottom: window.innerHeight} : shownOf(scroller);
            const near = edgeStep(pointer.y, top, bottom);
            step = pointer.x < left || pointer.x > right || !meansEdge(been, pointer.y, top, bottom) ? 0 : near;
            /**
             * Take a step, and the next one after it.
             *
             * @returns {void}
             */
            const roll = (): void => {
                // At once: a page that scrolls smoothly would start again at every step.
                scroller.scrollBy({top: step, behavior: 'instant'});
                aim();
                edge = window.setTimeout(roll, EDGE_EVERY);
            };
            if (step === 0) {
                window.clearTimeout(edge);
                edge = 0;
            } else if (edge === 0) {
                edge = window.setTimeout(roll, EDGE_WAIT);
            }
        };

        /**
         * Follow the pointer.
         *
         * @returns {void}
         */
        const follow = (): void => {
            aim();
            nearEdge();
            place();
        };

        /**
         * Turn the press into a drag, or say why it cannot be one.
         *
         * @returns {void}
         */
        const start = (): void => {
            waiting = 0;
            const bar = at().bar();
            if (bar === 'silent' || !list.current || !isDrawn(at(), press.id)) {
                stop();
                return;
            }
            if (bar !== null) {
                phase = 'barred';
                why = bar;
                setBarred(bar);
                return;
            }
            phase = 'dragging';
            gap = null;
            target = {kind: 'none'};
            list.current.setPointerCapture?.(press.pointerid);
            at().began(press.id);
            setDragged({id: press.id, target});
            follow();
        };

        /**
         * Take the pointer's move.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            if (event.pointerId !== press.pointerid) {
                return;
            }
            // The button came up outside the window, or another went down with it.
            if (event.buttons !== 1) {
                if (phase === 'dragging' && event.buttons % 2 === 1) {
                    spend();
                } else if (phase !== 'spent' || event.buttons % 2 === 0) {
                    stop();
                }
                return;
            }
            note(event);
            if (phase === 'dragging') {
                follow();
            } else if (phase === 'barred') {
                place();
            } else if (phase === 'pressed' && waiting === 0) {
                far = far || !withinReach(press, pointer);
                const left = QUICK - (event.timeStamp - press.at);
                if (far && left <= 0) {
                    start();
                } else if (far) {
                    waiting = window.setTimeout(start, left);
                }
            }
        };

        /**
         * Take the release: a place asks for a move, and what is no place, or came too soon, is a click on the row pressed. A row
         * that waited and was not gone on with since does nothing: the person let go of what they saw before.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onUp = (event: PointerEvent): void => {
            if (event.pointerId !== press.pointerid) {
                return;
            }
            const {id} = press;
            const was = phase;
            const quick = event.timeStamp - press.at < QUICK;
            if (was === 'dragging') {
                note(event);
                aim();
            }
            const unmeant = woke !== null && (!woke.left || event.timeStamp - woke.at < QUICK);
            const last = target;
            stop();
            if (was === 'barred' || (was === 'pressed' && !far)) {
                return;
            }
            swallowClick();
            if (unmeant) {
                return;
            }
            if (was === 'pressed' || (was === 'dragging' && (quick || last.kind === 'same'))) {
                at().select(id);
            } else if (was === 'dragging' && last.kind === 'place') {
                at().drop(id, last.place);
            }
        };

        /**
         * Let the browser's own end of a pointer give the drag up.
         *
         * @returns {void}
         */
        const onCancel = (): void => stop();

        /**
         * Give the drag up when something else takes the pointer from the list.
         *
         * @returns {void}
         */
        const onLost = (): void => {
            if (phase === 'dragging') {
                spend();
            }
        };

        /**
         * Keep the keys from the tree while a row is dragged; Escape gives the drag up. It gives up a row that waits as well, and
         * without a word: said then, that a move was cancelled would be taken for the one that is out. The Escape of a row that
         * the selection holds back still clears the selection.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onKey = (event: KeyboardEvent): void => {
            if (phase === 'barred' && event.key === 'Escape') {
                spend();
                if (why === 'moves') {
                    event.stopPropagation();
                    event.preventDefault();
                }
                return;
            }
            if (phase !== 'dragging') {
                return;
            }
            event.stopPropagation();
            // The browser keeps its own shortcuts.
            if (!event.ctrlKey && !event.metaKey) {
                event.preventDefault();
            }
            if (event.key === 'Escape') {
                spend();
                at().cancelled();
            }
        };

        /**
         * Open no menu over a drag, nor from the button that gave it up.
         *
         * @param {object} event The right click.
         * @returns {void}
         */
        const onMenu = (event: Event): void => {
            if (phase === 'dragging' || phase === 'spent') {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        /**
         * Look again when what is under the pointer moved without it.
         *
         * @returns {void}
         */
        const onScroll = (): void => {
            if (phase === 'dragging') {
                aim();
            }
        };

        heard.push(['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onCancel], ['lostpointercapture', onLost],
            ['keydown', onKey], ['contextmenu', onMenu], ['scroll', onScroll]);

        return {
            place,
            stop,
            /**
             * Whether a row is being dragged.
             *
             * @returns {boolean} Whether one is.
             */
            active: (): boolean => phase === 'dragging',
            /**
             * Take a press on a competency's row: the main button of a mouse, with no key held, on no control of the row's.
             *
             * @param {number} id The competency.
             * @param {object} event The pointer event.
             * @returns {void}
             */
            press: (id: number, event: ReactPointerEvent<HTMLElement>): void => {
                if (event.pointerType !== 'mouse' || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey
                    || event.altKey || ownsPress(event.target as Element) || at().bar() === 'silent') {
                    return;
                }
                stop();
                phase = 'pressed';
                far = false;
                woke = null;
                pointer = {x: event.clientX, y: event.clientY};
                been = {high: pointer.y, low: pointer.y};
                press = {id, pointerid: event.pointerId, ...pointer, at: event.timeStamp};
                heard.forEach(([type, listener]) => document.addEventListener(type, listener as EventListener, true));
            },
            /**
             * Take up the row that waited for a move to end, with the button still down.
             *
             * @returns {void}
             */
            freed: (): void => {
                if (phase === 'barred') {
                    setBarred(null);
                    // The clock of an event's timeStamp.
                    woke = {...pointer, at: performance.now(), left: false};
                    start();
                }
            },
            /**
             * Look again after the rows changed: a branch opened, a page came, or the competency went.
             *
             * @returns {void}
             */
            redrawn: (): void => {
                if (phase !== 'dragging') {
                    return;
                }
                if (isDrawn(at(), press.id)) {
                    aim();
                } else {
                    spend();
                }
            },
        };
    });

    useEffect(() => drag.redrawn(), [drag, rows]);
    useEffect(() => {
        if (!working) {
            drag.freed();
        }
    }, [drag, working]);
    useEffect(() => () => drag.stop(), [drag]);

    const {active, press, place} = drag;
    return {dragged, barred, active, press, place};
};
