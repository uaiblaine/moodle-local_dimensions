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
 * The one clock by which the map changes: the cards go to their new places by it, and so does the view while they do, whoever sends
 * it (useframing.ts). One frame draws both, or a card that is held would tremble under the pointer.
 *
 * What is held is the card somebody pressed; for a change that comes from elsewhere, as a branch opened in the tree or all of
 * them, the current card or that in the middle, chosen once for as long as nobody moves the map. A card that is moved in the tree
 * is not held for that: it goes to its place, and the map stays where the person has it, with the others. The view takes back what
 * the held card moves by, in every frame, and in one step where nothing glides: under reduced motion, on a page that is hidden,
 * and past as many cards as a map has all in the page.
 *
 * A change that comes in the middle goes on from where the cards are. A hand on the map ends what the view was on its way to, and
 * never the cards' way: a press on a card holds that one from then on, and a hand that moves the map holds none. What a hand begins
 * there that goes by where the cards end, a line, a rectangle or a press on a line, is never refused for them: it ends all of it.
 *
 * The page counts as busy meanwhile (pending.ts), until all of it is at its end, the page is hidden or the map is gone.
 *
 * @module     local_dimensions/hubv2/useglide
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {flushSync} from 'react-dom';
import type {ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import {notifyError} from './amd';
import {withinReach} from './gestures';
import {
    GLIDE, anchorOf, between, eased, heirOf, heldView, movedBetween, pointBetween, samePlaces, startsOf, viewBetween,
} from './glide';
import type {Boxes, Hung, Places} from './glide';
import {parentKey} from './graph';
import type {CanvasNode, Graph} from './graph';
import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';
import {LAYERS} from './maplayers';
import {isMany} from './mapsize';
import {prefersReducedMotion} from './motion';
import {track} from './pending';

/** What the first frame has behind it already, in ms: the cards stood where they start in the one before. */
const FRAME = 16;

/** The map itself, and all by which a hand moves it: the overview map stands over it, with the rest of its foot. */
const MAP = '.react-flow';
const MOVERS = `${MAP}, .react-flow__minimap`;

/** Where the view goes: where that is, what says it again once the cards have other places to go to, null for a view of its own. */
export type GlideWay = {to: Viewport, again: (() => Viewport) | null, time: number};

/** What a card hangs from, by its key. */
type Parents = (key: string) => string | null;

/** A card somebody pressed for what opens, closes or comes under it. */
export type PressedCard = {
    key: string,
    // Whether what was asked for is there; and the card that has the place of the one pressed then, where that goes away.
    done: () => boolean,
    lands?: () => string | null,
};

/** The cards as they are to be drawn from now on. */
export type GlideChange = {
    // Where each of them starts, those that come too; those that were there, as they are now; and where they will be.
    from: Places,
    before: () => Boxes,
    to: Places,
    // The key of the card one hung from as they were drawn last, null for the first.
    parentOf: Parents,
    // Says of a card whether it is moved in the tree, itself or with one it is under.
    moves: () => (key: string) => boolean,
    // Whether the map is arranged in another way, and whether they glide or are there at once.
    arrangement: boolean,
    glides: boolean,
    // Draws them at places; null once they are at the last ones.
    draw: (places: Places | null) => void,
};

/** What the clock asks of whoever frames the map (useframing.ts). */
export type GlideHost = {
    // The way the view is on by another clock, which this one takes over; null for none.
    way: () => GlideWay | null,
    // Whether the view is still to be framed for what is being read: it goes by that then, and nothing is held.
    owes: () => boolean,
    // Whether the map is being put back as it was before it was drawn again: its view is of the cards as they will be then, so
    // they are there at once and nothing is held.
    still: () => boolean,
    // Told once nothing is on its way any more.
    rested: () => void,
    // The current card, and what is seen of the map, in its coordinates; null while it is not drawn.
    current: () => string | null,
    sight: () => Rect | null,
    // The way to the nearest card from a view that will have none in sight; null where it has one, or the map is somebody else's.
    nearest: (view: Viewport) => GlideWay | null,
};

/** The clock. */
export type Glide = {
    // Whether anything is on its way; where the cards are now, null while they are where they were drawn; whether they are to be
    // at their places at once; and where the view will be once it is all over.
    runs: () => boolean,
    places: () => Places | null,
    still: () => boolean,
    ends: () => Viewport,
    start: (change: GlideChange) => void,
    // Send the view somewhere meanwhile, in the time of the way or, before the first frame, in that of the cards; and wait until it
    // is there. Both resolve as well when it is stopped or sent elsewhere.
    take: (way: GlideWay) => Promise<void>,
    arrives: () => Promise<void>,
    // Who frames the map, null once nobody does.
    follow: (host: GlideHost | null) => void,
    // Hold a card as what it was pressed for comes; and forget it when that will not come.
    press: (card: PressedCard) => void,
    forget: (key: string) => void,
    // A hand is on the map: on a card, or with null on the ground or moving it.
    hand: (key: string | null) => void,
    // Be at the end now; the same for what begins on the map and goes by where the cards end, with the card it begins on left under
    // the pointer, null for none; and end with the map gone.
    finish: () => void,
    land: (key: string | null) => void,
    leave: () => void,
};

/** What is on its way, and since when; null until its first frame. */
type Timed = {time: number, began: number | null};

/** The card that is held: its place as the cards set out, as the view did, and at the end. */
type Held = {key: string, start: Point, base: Point, end: Point};

/**
 * How much of its time is over; its first frame begins it.
 *
 * @param {object|null} timed What is on its way, null for what is over.
 * @param {number} now The time of the frame.
 * @returns {number} The part, 0 to 1.
 */
const partOf = (timed: Timed | null, now: number): number => {
    if (!timed) {
        return 1;
    }
    timed.began ??= now - FRAME;
    return timed.time <= 0 ? 1 : Math.min(1, Math.max(0, (now - timed.began) / timed.time));
};

/**
 * A clock.
 *
 * @param {object} flow What moves the map.
 * @returns {object} The clock.
 */
export const glideClock = (flow: Pick<ReactFlowInstance, 'getViewport' | 'setViewport'>): Glide => {
    let cards: (Timed & Pick<GlideChange, 'from' | 'to' | 'draw'>) | null = null;
    let way: (Timed & Omit<GlideWay, 'time'> & {over: Promise<void>, end: () => void}) | null = null;
    let held: Held | null = null;
    // Where the cards were drawn last, null when that is their end; where the view set out, null until the next frame says it.
    let drawn: Places | null = null;
    let from: Viewport | null = null;
    let pressed: PressedCard | null = null;
    let framer: GlideHost | null = null;
    // The card held for changes nobody pressed one for, the current one as it was chosen, and the view it was left in: another view
    // is of somebody who moved the map since. That is null while it is being held.
    let anchor: {key: string, current: string | null, left: Viewport | null} | null = null;
    let frame = 0;
    let settle: (() => void) | null = null;

    /**
     * Where the held card is as it was drawn last.
     *
     * @param {object} card It.
     * @param {number} at How much of the cards' way is behind them.
     * @returns {object} The place.
     */
    const heldAt = (card: Held, at: number): Point => pointBetween(card.start, card.end, at);
    // How much of the cards' way was behind them in the last frame.
    let along = 0;

    /**
     * Have the view set out again from where it is, at the next frame.
     *
     * @returns {void}
     */
    const setOut = (): void => {
        from = null;
        held = held && {...held, base: heldAt(held, cards ? along : 1)};
    };

    /**
     * End the view's way, wherever it is.
     *
     * @returns {void}
     */
    const endWay = (): void => {
        way?.end();
        way = null;
    };

    /**
     * Stop, with nothing more on its way.
     *
     * @param {boolean} gone Whether the map is gone, which rests nowhere.
     * @returns {void}
     */
    const end = (gone: boolean = false): void => {
        window.cancelAnimationFrame(frame);
        endWay();
        anchor = anchor && held ? {...anchor, left: flow.getViewport()} : anchor;
        [frame, cards, held, drawn, from, along] = [0, null, null, null, null, 0];
        settle?.();
        settle = null;
        if (!gone) {
            framer?.rested();
        }
    };

    /**
     * Where the view will be once all of it is over.
     *
     * @returns {object} The view.
     */
    const ends = (): Viewport => {
        const now = from ?? flow.getViewport();
        return way?.to ?? (held ? heldView(now, held.base, held.end) : now);
    };

    /**
     * Draw one frame of what is on its way.
     *
     * @param {number} now Its time.
     * @returns {void}
     */
    const tick = (now: number): void => {
        const [going, sent] = [cards, way];
        frame = 0;
        from ??= flow.getViewport();
        const [part, went] = [partOf(going, now), partOf(sent, now)];
        along = eased(part);
        const view = way || held ? viewBetween(from, ends(), way ? eased(went) : 1,
            held && {from: held.base, now: heldAt(held, along), to: held.end}) : null;
        // The cards and the view in one frame.
        flushSync(() => {
            if (cards) {
                drawn = part < 1 ? between(cards.from, cards.to, along) : null;
                cards.draw(drawn);
            }
            if (view) {
                flow.setViewport(view).catch(() => null);
            }
        });
        // Whatever was begun as these were drawn is not over.
        if (part === 1 && cards === going) {
            cards = null;
        }
        if (went === 1 && way === sent) {
            endWay();
        }
        if (cards || way) {
            frame ||= window.requestAnimationFrame(tick);
        } else {
            end();
        }
    };

    /**
     * See that frames come, and that the page counts as busy until the last one.
     *
     * @returns {void}
     */
    const run = (): void => {
        if (!settle) {
            track('glide', new Promise<void>((resolve) => {
                settle = resolve;
            })).catch(notifyError);
        }
        frame ||= window.requestAnimationFrame(tick);
    };

    /**
     * The card held through a change nobody pressed one for: the one that is held already, or that was and nobody moved the map
     * since, else one of those in sight. One that goes leaves it to what it hung from, and one that is
     * moved to one that is not.
     *
     * @param {object} change The change.
     * @returns {object|null} It, null for none.
     */
    const anchorThrough = ({before, to, parentOf, moves}: GlideChange): {key: string, start: Point} | null => {
        const current = framer?.current() ?? null;
        const [view, left] = [flow.getViewport(), anchor?.left];
        const stays = left && left.x === view.x && left.y === view.y && left.zoom === view.zoom && anchor?.current === current;
        const moved = moves();
        const last = held?.key ?? (stays ? anchor?.key : null) ?? null;
        const kept = last !== null && moved(last) ? null : last;
        // Asked for only where it is needed: the map is measured for it.
        const sight = kept !== null && kept in to ? null : framer?.sight() ?? null;
        const boxes = before();
        const key = kept ?? (sight && anchorOf(boxes, sight, current, moved));
        const heir = key === null ? null : heirOf(key, boxes, to, parentOf, sight);
        anchor = heir && {key: heir.key, current, left: null};
        return heir;
    };

    /**
     * The card that is held through a change: the one pressed, until what it was pressed for is there, else one that is in sight.
     *
     * @param {object} change The change.
     * @returns {object|null} It, null for none.
     */
    const heldThrough = (change: GlideChange): Held | null => {
        const {before, to, arrangement} = change;
        if (arrangement || framer?.owes() || framer?.still()) {
            anchor = null;
            return null;
        }
        const card = pressed;
        const there = !!card?.done();
        pressed = there ? null : card;
        const start = card && before()[card.key];
        anchor = card && start ? null : anchor;
        const next = card && start ? {key: (there && card.lands?.()) || card.key, start: {x: start.x, y: start.y}}
            : anchorThrough(change);
        return next && to[next.key] ? {...next, base: next.start, end: to[next.key]} : null;
    };

    /**
     * Send the view somewhere.
     *
     * @param {object} next Where to.
     * @returns {object} The way.
     */
    const wayOf = (next: GlideWay): NonNullable<typeof way> => {
        let arrive!: () => void;
        const over = new Promise<void>((resolve) => {
            arrive = resolve;
        });
        return {...next, began: null, over, end: arrive};
    };

    /**
     * The way of a map that a change leaves with no card in sight, to the nearest one.
     *
     * @param {number} time How long it takes, in ms.
     * @returns {object|null} It, null where there is one.
     */
    const wayToCard = (time: number): typeof way => {
        // One that is held for a change nobody pressed a card for is in sight.
        const to = anchor ? null : framer?.nearest(ends()) ?? null;
        return to && wayOf({...to, time});
    };

    /**
     * Take a hand on the map.
     *
     * @param {string|null} key The card it is on, null for the ground or for a hand that moves the map.
     * @returns {void}
     */
    const hand = (key: string | null): void => {
        if (!cards && !way) {
            return;
        }
        anchor = null;
        endWay();
        const card = key !== null && cards && cards.to[key] ? key : null;
        held = card && cards ? {key: card, start: cards.from[card], base: cards.from[card], end: cards.to[card]} : null;
        setOut();
    };

    /**
     * Be at the end.
     *
     * @returns {void}
     */
    const finish = (): void => {
        if (!cards && !way) {
            return;
        }
        const [draw, view] = [cards?.draw, way || held ? ends() : null];
        flushSync(() => {
            draw?.(null);
            if (view) {
                flow.setViewport(view).catch(() => null);
            }
        });
        end();
    };

    return {
        /**
         * Whether anything is on its way.
         *
         * @returns {boolean} Whether it is.
         */
        runs: () => cards !== null || way !== null,
        /**
         * Where the cards are now.
         *
         * @returns {object|null} The places, null while they are where they were drawn.
         */
        places: () => drawn,
        /**
         * Whether the cards are to be at their places at once.
         *
         * @returns {boolean} Whether they are.
         */
        still: () => framer?.still() ?? false,
        ends,
        /**
         * Have the cards go to other places, or be there.
         *
         * @param {object} change The change.
         * @returns {void}
         */
        start: (change) => {
            const {from: starts, to, draw, glides, arrangement} = change;
            const time = arrangement ? GLIDE.arrangement : GLIDE.branch;
            held = heldThrough(change);
            [from, along] = [null, 0];
            [drawn, cards] = glides ? [starts, {from: starts, to, draw, time, began: null}] : [null, null];
            const taken = !way && (cards || held) ? framer?.way() : null;
            way = taken ? wayOf(taken) : way;
            if (way) {
                // It sets out again from where it is. A view of its own is where it would have been, but for what the held card
                // moves.
                way.began = null;
                way.time = cards ? time : way.time;
                way.to = way.again?.() ?? (held ? heldView(way.to, held.base, held.end) : way.to);
            }
            way ??= arrangement ? null : wayToCard(cards ? time : 0);
            if (!cards && held) {
                // Before the cards are painted at their places.
                flow.setViewport(heldView(flow.getViewport(), held.base, held.end)).catch(() => null);
                anchor = anchor && {...anchor, left: flow.getViewport()};
                held = null;
            }
            if (cards || way) {
                run();
            } else {
                end();
            }
        },
        /**
         * Send the view somewhere while they go.
         *
         * @param {object} next Where to.
         * @returns {Promise} Resolves once it is there, stopped or sent elsewhere.
         */
        take: (next) => {
            anchor = null;
            endWay();
            setOut();
            const left = cards ? cards.time * (1 - along) : 0;
            way = wayOf({...next, time: (cards && cards.began === null ? cards.time : next.time) || left});
            run();
            return way.over;
        },
        /**
         * Wait for the view.
         *
         * @returns {Promise} Resolves once it is where it is going; at once where it goes nowhere.
         */
        arrives: () => way?.over ?? Promise.resolve(),
        /**
         * Take who frames the map.
         *
         * @param {object|null} host Who does, null once nobody does.
         * @returns {void}
         */
        follow: (host) => {
            framer = host;
        },
        /**
         * Take a card somebody pressed.
         *
         * @param {object} card The card.
         * @returns {void}
         */
        press: (card) => {
            pressed = card;
        },
        /**
         * Let go of a card whose press brings nothing.
         *
         * @param {string} key The card.
         * @returns {void}
         */
        forget: (key) => {
            pressed = pressed?.key === key ? null : pressed;
        },
        hand, finish,
        /**
         * Be at the end for what begins on the map: the hand's own card stays under it, and with none the map does.
         *
         * @param {string|null} key The card it begins on, null for none.
         * @returns {void}
         */
        land: (key) => {
            hand(key);
            finish();
        },
        /**
         * End, with the map gone.
         *
         * @returns {void}
         */
        leave: () => {
            [pressed, anchor] = [null, null];
            end(true);
        },
    };
};

/** What the hook needs. */
export type GlideFacts = {
    graph: Graph,
    canvas: RefObject<HTMLElement | null>,
};

/** The cards on their way: where they are now, and which of them were not there before. */
export type Gliding = {places: Places, comes: ReadonlySet<string>};

/**
 * What each card hangs from.
 *
 * @param {Array} nodes The cards.
 * @returns {Map} The keys of those, by key.
 */
const hungOf = (nodes: CanvasNode[]): Hung => new Map(nodes.map(({id, data}) => {
    const parent = data.kind === 'competency' ? data.node.parentid : null;
    const key = data.kind === 'more' ? data.parent : parent;
    return [id, key === null ? null : parentKey(key)];
}));

/**
 * What answers what a card hangs from.
 *
 * @param {Array} nodes The cards.
 * @returns {Function} It.
 */
const parentsOf = (nodes: CanvasNode[]): Parents => {
    const over = hungOf(nodes);
    return (key) => over.get(key) ?? null;
};

/**
 * Have the cards of a map go to their new places by a clock, whenever they have other ones than they were drawn at.
 *
 * @param {object} glide The clock.
 * @param {object} facts The graph and the map's box.
 * @returns {object|null} How the cards are drawn now, null for where the graph has them.
 */
export const useGlide = (glide: Glide, {graph, canvas}: GlideFacts): Gliding | null => {
    const way = (graph.network && 'network') || (graph.frames ? 'board' : 'columns');
    // A graph is built again for every mark on a card: the places are other ones only when one of them is.
    const kept = useRef(graph.boxes);
    if (kept.current !== graph.boxes && !samePlaces(kept.current, graph.boxes)) {
        kept.current = graph.boxes;
    }
    const to = kept.current;
    // What was drawn last; null before the first drawing, which nothing glides to.
    const last = useRef<{to: Boxes, way: string, nodes: CanvasNode[]} | null>(null);
    const [at, setAt] = useState<{of: object, places: Places | null} | null>(null);
    const change = useMemo(() => {
        const before = last.current && (glide.places() ?? last.current.to);
        const glides = before !== null && ![isMany(graph.nodes.length), document.hidden, prefersReducedMotion(), glide.still()]
            .includes(true);
        // Of thousands nobody asks where each would start.
        const starts = glides ? startsOf(before, to, parentsOf(graph.nodes)) : null;
        return {
            from: starts ?? to, glides: starts !== null,
            comes: new Set(starts && before ? Object.keys(to).filter((key) => !(key in before)) : []),
        };
    }, [glide, to]);
    useLayoutEffect(() => {
        const was = last.current;
        last.current = {to, way, nodes: graph.nodes};
        if (was && was.to !== to) {
            glide.start({
                ...change, to, arrangement: was.way !== way,
                /**
                 * What a card hung from.
                 *
                 * @param {string} key The card.
                 * @returns {string|null} The key, null for the first.
                 */
                parentOf: (key) => parentsOf(was.nodes)(key),
                /**
                 * Which cards are moved in the tree.
                 *
                 * @returns {Function} What says it of one.
                 */
                moves: () => movedBetween(hungOf(was.nodes), hungOf(graph.nodes)),
                /**
                 * The cards as they were drawn last: those on their way are where they were in the last frame.
                 *
                 * @returns {object} The boxes.
                 */
                before: () => {
                    const places = glide.places();
                    return places ? Object.fromEntries(Object.keys(places).filter((key) => was.to[key])
                        .map((key) => [key, {...was.to[key], ...places[key]}])) : was.to;
                },
                /**
                 * Draw the cards.
                 *
                 * @param {object|null} places Where, null for where they end.
                 * @returns {void}
                 */
                draw: (places) => setAt({of: change, places}),
            });
        }
    }, [glide, to]);
    useEffect(() => {
        const box = canvas.current;
        let press: Point | null = null;
        /**
         * Whether an event is on something: what stands over the map is in its box as well, and is not it.
         *
         * @param {object} event The event.
         * @param {string} what The selector.
         * @returns {boolean} Whether it is.
         */
        const isOn = (event: Event, what: string): boolean => (event.target as Element).closest(what) !== null;
        /**
         * Take a press on the map, or one on the overview map, which is a hand on it only as it moves.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onDown = (event: PointerEvent): void => {
            press = isOn(event, MOVERS) ? {x: event.clientX, y: event.clientY} : null;
            if (isOn(event, MAP)) {
                glide.hand((event.target as Element).closest<HTMLElement>('.react-flow__node')?.dataset.id ?? null);
            }
        };
        /**
         * Take a pointer that moves the map.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            if (press && event.buttons > 0 && !withinReach(press, {x: event.clientX, y: event.clientY})) {
                press = null;
                glide.hand(null);
            }
        };
        /**
         * Take a turn of the wheel.
         *
         * @param {object} event The wheel event.
         * @returns {void}
         */
        const onWheel = (event: WheelEvent): void => (isOn(event, MOVERS) ? glide.hand(null) : undefined);
        /**
         * Take a page that is hidden, where no frame comes any more.
         *
         * @returns {void}
         */
        const onHide = (): void => (document.hidden ? glide.finish() : undefined);
        const quiet = {capture: true, passive: true};
        box?.addEventListener('pointerdown', onDown, quiet);
        box?.addEventListener('wheel', onWheel, quiet);
        window.addEventListener('pointermove', onMove, quiet);
        document.addEventListener('visibilitychange', onHide);
        return () => {
            box?.removeEventListener('pointerdown', onDown, quiet);
            box?.removeEventListener('wheel', onWheel, quiet);
            window.removeEventListener('pointermove', onMove, quiet);
            document.removeEventListener('visibilitychange', onHide);
            glide.leave();
        };
    }, [glide, canvas]);
    const starts = change.glides ? change.from : null;
    const places = at?.of === change ? at.places : starts;
    return useMemo(() => places && {places, comes: change.comes}, [places, change]);
};

/**
 * The cards where they are now. One that comes does so from under the others: it starts on the very card it hangs from.
 *
 * @param {Array} nodes The cards at their places.
 * @param {object|null} gliding Where they are, null for there.
 * @returns {Array} The cards; those that are at their places are the same objects.
 */
export const placedNodes = (nodes: CanvasNode[], gliding: Gliding | null): CanvasNode[] => (gliding
    ? nodes.map((node) => {
        const at = gliding.places[node.id];
        if (!at || (at.x === node.position.x && at.y === node.position.y)) {
            return node;
        }
        return {...node, position: at, ...gliding.comes.has(node.id) ? {zIndex: LAYERS.crowd} : {}};
    }) : nodes);
