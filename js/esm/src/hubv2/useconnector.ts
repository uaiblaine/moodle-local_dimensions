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
 * The line somebody draws from a card while a press links two: what follows the pointer, what it says of the card it is over, how
 * the map moves near an edge, and what its end does (uselinkmode.ts), by the same rule as a press.
 *
 * Over a card that can be the parent of the one it began on it is drawn as the hierarchy is, with corners, from the child to the
 * parent's own side, since that is what letting go makes of the two.
 *
 * The press is uselinkpress.ts's, which begins a line once the pointer is off the card. Its end is kept in the map's own measure,
 * so it stays where it is as the map moves under it; and it stays drawn for as long as the search it opened is there.
 *
 * Cards move under it with nobody meaning it: a branch opens, a page comes, the map is fitted anew. Where something else is under a
 * pointer that did not move since, letting go is not meant for it: the line says nothing then, and counts for nothing, until the
 * pointer has gone on and QUICK has passed, as a row's drag does (usetreedrag.ts). The map it moves itself near an edge is another
 * matter. A workspace that is laid out in another way gives it up.
 *
 * It is drawn past React, one write a move; only another card under it, or another word, is drawn anew.
 *
 * @module     local_dimensions/hubv2/useconnector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {EDGE_WAIT, ROUND, WORDS, cardNear, edgePoint, edgeStep, jointOf, spreadOf} from './connector';
import type {Sides} from './connector';
import {withinReach} from './gestures';
import {CARD, competencyKey, parentKey} from './graph';
import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';
import type {Verdict} from './linkmode';
import {pageSight} from './scroller';
import type {LinkLine} from './uselinkpress';
import {QUICK} from './usetreedrag';

/** What draws and pans. What stands on the map is outside it, and over the cards. */
const PANE = '.react-flow__renderer';

/** The length of a frame a step is counted for, and how many of them one that comes late is worth at most. */
const FRAME = 1000 / 60;
const LATE = 3;

/** What the line needs of the workspace, read when it is needed. */
export type ConnectorHost = {
    // Whether the map is drawn; and how the workspace is laid out, another value whenever that changes.
    drawn: boolean,
    laid: string,
    positions: () => Record<string, Point>,
    // The item a card draws, null for one that is none.
    itemOf: (key: string) => number | null,
    read: () => Viewport,
    move: (view: Viewport) => void,
    // Whether the page is written right to left: the words stand on that side of the pointer.
    rtl: boolean,
    // Whether it gives the card it began on another parent.
    joins: boolean,
    // What an item is to the mode, and what the line does there (uselinkmode.ts).
    verdict: (id: number) => Verdict | null,
    draw: (id: number) => boolean,
    drop: (id: number | null) => void,
    giveUp: () => void,
    // Close the search it opened.
    close: () => void,
};

/** What is under the end of the line: the ground, the card it began on, what is no place to end, or a card, and what that is. */
export type Aim = {kind: 'ground' | 'home' | 'off'} | {kind: 'card', id: number, verdict: Verdict};

/** The line. */
export type Connector = {
    // What the presses on the map draw with.
    line: LinkLine,
    // The card it is drawn from and what it is over, null while none is drawn; and whether the pointer has it still.
    from: number | null,
    held: boolean,
    aim: Aim,
    // Whether one is being drawn, as of this moment.
    drawing: () => boolean,
    // How far round a card counts as the card, in pixels of the screen.
    round: () => number,
    // Its drawing, and what places it, as the map or the cards move among others: what is under it is looked at again then.
    layer: RefObject<HTMLDivElement | null>,
    place: () => void,
};

/** Over nothing yet; and over what is not to be told, since it came there by itself. */
const GROUND: Aim = {kind: 'ground'};
const OFF: Aim = {kind: 'off'};

/**
 * What a line would end on, whatever it is to the mode.
 *
 * @param {object} aim What is under it.
 * @returns {string} Its name.
 */
const spotOf = (aim: Aim): string => (aim.kind === 'card' ? String(aim.id) : aim.kind);

/**
 * What tells one thing under the line from another.
 *
 * @param {object} aim It.
 * @returns {string} Its name.
 */
const nameOf = (aim: Aim): string => (aim.kind === 'card' ? `${aim.id} ${JSON.stringify(aim.verdict)}` : aim.kind);

/**
 * What is seen of the map, in the window.
 *
 * @param {HTMLElement} box The map's box.
 * @returns {object} The sides.
 */
const seenOf = (box: HTMLElement): Sides => {
    const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
    return {left: room.left, right: room.right, top: Math.max(room.top, sight.top), bottom: Math.min(room.bottom, sight.bottom)};
};

/**
 * The line drawn between two cards.
 *
 * @param {object} canvas The map's box.
 * @param {boolean} searching Whether the search a line opened is there.
 * @param {object} host What it needs.
 * @returns {object} The line.
 */
export const useConnector = (canvas: RefObject<HTMLElement | null>, searching: boolean, host: ConnectorHost): Connector => {
    const latest = useRef(host);
    latest.current = host;
    const [drawn, setDrawn] = useState<{from: number, aim: Aim} | null>(null);
    const held = useRef<{from: number, aim: Aim} | null>(null);
    const layer = useRef<HTMLDivElement>(null);
    // Its end, in the map's own measure; the pointer that has it; and the frame that looks whether the map is to move.
    const end = useRef<Point>({x: 0, y: 0});
    const pointer = useRef<Point>({x: 0, y: 0});
    const frame = useRef(0);
    // What was under it as the pointer, or its own moving of the map, last left it; where the pointer stood as something else came
    // there by itself, since when, and whether it went on from there; and whether it moves the map now.
    const beneath = useRef('');
    const woke = useRef<(Point & {at: number, left: boolean}) | null>(null);
    const pans = useRef(false);

    /**
     * The map's own corner, in the window.
     *
     * @returns {object} The corner.
     */
    const originOf = useCallback((): Point => {
        const box = (canvas.current?.querySelector('.react-flow') ?? canvas.current)?.getBoundingClientRect();
        return {x: box?.left ?? 0, y: box?.top ?? 0};
    }, [canvas]);

    /**
     * Put the line where its card, its end and the map's view have it.
     *
     * @returns {void}
     */
    const place = useCallback((): void => {
        const [element, box, from] = [layer.current, canvas.current?.getBoundingClientRect(), held.current?.from];
        const at = from === undefined ? undefined : latest.current.positions()[competencyKey(from)];
        if (!element || !box) {
            return;
        }
        const [{x, y, zoom}, origin] = [latest.current.read(), originOf()];
        const start = at ? edgePoint({...at, ...CARD}, end.current) : null;
        /**
         * A point of the map in the drawing's box.
         *
         * @param {object} point The point.
         * @returns {object} It.
         */
        const seen = (point: Point): Point =>
            ({x: origin.x - box.left + x + point.x * zoom, y: origin.y - box.top + y + point.y * zoom});
        const [one, other] = [seen(start ?? end.current), seen(end.current)];
        const aim = held.current?.aim;
        const parent = latest.current.joins && aim?.kind === 'card' && aim.verdict.kind === 'ok'
            ? latest.current.positions()[parentKey(aim.id)] : undefined;
        /**
         * A card's box in the drawing's.
         *
         * @param {object} card Its place.
         * @returns {object} The box.
         */
        const boxOf = (card: Point): Rect => ({...seen(card), width: CARD.width * zoom, height: CARD.height * zoom});
        const joint = at && parent ? jointOf(boxOf(at), boxOf(parent), latest.current.rtl, zoom) : null;
        // The map is left to right in every language, and so is this. The words stay by the pointer; the end goes with the line.
        element.querySelectorAll<HTMLElement>(':scope > :not(svg)').forEach((part) => {
            const stands = joint && part.tagName === 'SPAN' ? joint.to : other;
            part.style.left = `${stands.x}px`;
            part.style.top = `${stands.y}px`;
        });
        element.querySelector('path')?.setAttribute('d', joint?.path ?? '');
        element.toggleAttribute('data-joined', joint !== null);
        const line = element.querySelector('line');
        Object.entries({x1: one.x, y1: one.y, x2: other.x, y2: other.y})
            .forEach(([name, value]) => line?.setAttribute(name, String(value)));
        element.toggleAttribute('data-inside', start === null && joint === null);
        element.toggleAttribute('data-before', latest.current.rtl ? other.x > WORDS.wide : other.x > box.width - WORDS.wide);
        element.toggleAttribute('data-over', box.top + other.y > seenOf(canvas.current as HTMLElement).bottom - WORDS.high);
    }, [canvas, originOf]);

    const acts = useMemo(() => {
        /**
         * Draw what is held.
         *
         * @param {object|null} next The line.
         * @returns {void}
         */
        const hold = (next: typeof held.current): void => {
            held.current = next;
            setDrawn(next);
        };

        /**
         * What is under the pointer. A card is found by its place, so that its own button counts as the card.
         *
         * @param {number} from The card the line began on.
         * @returns {object} It.
         */
        const under = (from: number): Aim => {
            const {x, y} = pointer.current;
            if (!document.elementFromPoint(x, y)?.closest(PANE) || !canvas.current?.contains(document.elementFromPoint(x, y))) {
                return OFF;
            }
            const key = cardNear(end.current, latest.current.positions());
            const id = key === null ? null : latest.current.itemOf(key);
            if (id === null) {
                return GROUND;
            }
            const verdict = id === from ? null : latest.current.verdict(id);
            return verdict ? {kind: 'card', id, verdict} : {kind: 'home'};
        };

        /**
         * What is under the pointer now, where the cards and the map are now.
         *
         * @param {number} from The card the line began on.
         * @returns {object} It.
         */
        const look = (from: number): Aim => {
            const [{x, y, zoom}, origin] = [latest.current.read(), originOf()];
            end.current = {x: (pointer.current.x - origin.x - x) / zoom, y: (pointer.current.y - origin.y - y) / zoom};
            return under(from);
        };

        /**
         * Take note of something else that came under a pointer that did not move.
         *
         * @returns {void}
         */
        const stir = (): void => {
            if (held.current && !pans.current && spotOf(look(held.current.from)) !== beneath.current) {
                woke.current = {...pointer.current, at: performance.now(), left: false};
            }
        };

        /**
         * Take where the pointer is now.
         *
         * @returns {void}
         */
        const aim = (): void => {
            const now = held.current;
            if (!now) {
                return;
            }
            const seen = look(now.from);
            beneath.current = spotOf(seen);
            const next = woke.current ? OFF : seen;
            place();
            if (nameOf(next) !== nameOf(now.aim)) {
                hold({...now, aim: next});
            }
        };

        /**
         * Follow the pointer, once what moved under it before is known.
         *
         * @param {object} at The pointer.
         * @returns {void}
         */
        const go = (at: Point): void => {
            stir();
            pointer.current = at;
            if (woke.current && !withinReach(woke.current, at)) {
                woke.current.left = true;
            }
            settle();
        };

        /**
         * Let what is under the pointer count again, once it has gone on for long enough.
         *
         * @returns {void}
         */
        const settle = (): void => {
            if (woke.current?.left && performance.now() - woke.current.at >= QUICK) {
                woke.current = null;
            }
        };

        /**
         * Move the map while the pointer stays near an edge of it.
         *
         * @param {number} since When the frame before this one was.
         * @param {number|null} came Since when the pointer is near an edge, null while it is not.
         * @returns {Function} What a frame does.
         */
        const pan = (since: number, came: number | null = null) => (now: number): void => {
            const box = canvas.current;
            if (frame.current === 0 || !box) {
                return;
            }
            const view = latest.current.read();
            const step = edgeStep(pointer.current, seenOf(box), spreadOf(latest.current.positions(), view, originOf()));
            const near = step.x !== 0 || step.y !== 0 ? came ?? now : null;
            if (near !== null && now - near >= EDGE_WAIT) {
                const frames = Math.min(LATE, Math.max(0, now - since) / FRAME);
                pans.current = true;
                latest.current.move({...view, x: view.x + step.x * frames, y: view.y + step.y * frames});
                pans.current = false;
                aim();
            } else if (woke.current?.left) {
                // The pointer went on and rests: what it is on counts once the time is up.
                settle();
                aim();
            }
            frame.current = window.requestAnimationFrame(pan(now, near));
        };

        /**
         * Follow the pointer no more.
         *
         * @returns {void}
         */
        const rest = (): void => {
            window.cancelAnimationFrame(frame.current);
            frame.current = 0;
        };

        const line: LinkLine = {
            /**
             * Begin a line.
             *
             * @param {number} id The item.
             * @param {object} at The pointer.
             * @param {boolean} moved Whether it was the item that went, and not the pointer.
             * @returns {boolean} Whether there is one.
             */
            begin: (id, at, moved) => {
                const draws = latest.current.draw(id);
                if (draws) {
                    pointer.current = at;
                    woke.current = moved ? {...at, at: performance.now(), left: false} : null;
                    hold({from: id, aim: GROUND});
                    beneath.current = spotOf(look(id));
                    frame.current = window.requestAnimationFrame(pan(performance.now()));
                }
                return draws;
            },
            /**
             * Follow the pointer.
             *
             * @param {object} at The pointer.
             * @returns {void}
             */
            follow: (at) => {
                go(at);
                aim();
            },
            /**
             * Whether letting go is meant for nothing: something else came under a pointer that has not gone on since, or the line
             * is given up already.
             *
             * @param {object} at The pointer.
             * @returns {boolean} Whether it is.
             */
            strayed: (at) => {
                go(at);
                return held.current === null || woke.current !== null;
            },
            /**
             * Take where it is let go of: on a card, on the ground, which opens the search, or where there is no map.
             *
             * @param {object} at The pointer.
             * @returns {void}
             */
            end: (at) => {
                pointer.current = at;
                aim();
                rest();
                const last = held.current?.aim ?? GROUND;
                if (last.kind === 'card') {
                    hold(null);
                    latest.current.drop(last.id);
                } else if (last.kind === 'ground') {
                    latest.current.drop(null);
                } else {
                    hold(null);
                    latest.current.giveUp();
                }
            },
            /**
             * Give it up.
             *
             * @returns {void}
             */
            drop: () => {
                rest();
                hold(null);
                latest.current.giveUp();
            },
        };
        return {
            line, hold, rest,
            /**
             * Place it where the map and the cards are now, and look again at what is under it while the pointer has it.
             *
             * @returns {void}
             */
            again: (): void => {
                if (frame.current === 0) {
                    place();
                } else if (!pans.current) {
                    stir();
                    aim();
                }
            },
            /**
             * Whether one is being drawn.
             *
             * @returns {boolean} Whether it is.
             */
            drawing: () => frame.current !== 0,
            /**
             * How far round a card counts as the card.
             *
             * @returns {number} It, in pixels of the screen.
             */
            round: () => ROUND * latest.current.read().zoom,
        };
    }, [canvas, originOf, place]);
    const {hold, rest, line: {drop}} = acts;

    // The line goes with the search it opened.
    const was = useRef(false);
    useEffect(() => {
        if (was.current && !searching) {
            hold(null);
        }
        was.current = searching;
    }, [searching, hold]);
    useEffect(() => rest, [rest]);
    // A workspace laid out in another way has other places for everything.
    const {drawn: onmap, laid} = host;
    const stood = useRef(laid);
    useEffect(() => {
        if (stood.current !== laid && frame.current !== 0) {
            drop();
        }
        stood.current = laid;
    }, [laid, drop]);
    // And that search with the line it hangs from: without a map nobody would see that it is open.
    useEffect(() => {
        if (searching && !onmap) {
            latest.current.close();
        }
    }, [searching, onmap]);

    return {
        line: acts.line, drawing: acts.drawing, round: acts.round, from: drawn?.from ?? null,
        held: drawn !== null && !searching, aim: drawn?.aim ?? GROUND, layer, place: acts.again,
    };
};
