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
 * Tests for the clock the map changes by. The frames are run by hand, each at the time it says; the map is a stand-in that is at
 * once where it is sent, as React Flow is without a duration.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {GLIDE} from '../../src/hubv2/glide';
import type {CanvasNode, Graph} from '../../src/hubv2/graph';
import type {Rect, Viewport} from '../../src/hubv2/keynav';
import type {Point} from '../../src/hubv2/layout';
import {MANY} from '../../src/hubv2/mapsize';
import {glideClock, placedNodes, useGlide} from '../../src/hubv2/useglide';
import type {Gliding, Glide, GlideHost} from '../../src/hubv2/useglide';
import {boxesAt} from './boxes';

const pending: {what: string, over: boolean}[] = [];
jest.mock('../../src/hubv2/pending', () => ({
    track: (what: string, work: Promise<unknown>) => {
        const entry = {what, over: false};
        pending.push(entry);
        return work.finally(() => {
            entry.over = true;
        });
    },
}));

let view: Viewport;
let frames: FrameRequestCallback[];
let now: number;
let glide: Glide;
let nodes: CanvasNode[];
let gliding: Gliding | null;
let draws: number;
let host: GlideHost;
let reduced: boolean;
let hidden: boolean;
const flow = {
    getViewport: (): Viewport => view,
    setViewport: jest.fn(async(next: Viewport) => {
        view = next;
        return true;
    }),
};

/** What each card hangs from. */
const PARENTS: Record<string, number> = {c1: 0, c2: 0, c3: 0, c11: 1, c12: 1, c121: 12};

/**
 * A graph of cards at places.
 *
 * @param {object} places The places.
 * @param {boolean} board Whether it is a board.
 * @param {object} parents What each card hangs from.
 * @returns {object} The graph.
 */
const graphOf = (places: Record<string, Point & Partial<Rect>>, board: boolean = false, parents = PARENTS): Graph => {
    const boxes = boxesAt(places);
    return {boxes, edges: [], ...board ? {frames: []} : {}, nodes: Object.entries(boxes).map(([id, {x, y}]) => ({
        id, position: {x, y}, data: id === 'f' ? {kind: 'framework'} : {kind: 'competency', node: {parentid: parents[id] ?? 0}},
    }) as unknown as CanvasNode)};
};

/**
 * The map.
 *
 * @param {object} props The graph.
 * @returns {ReactNode} It.
 */
const Map = ({graph}: {graph: Graph}): ReactNode => {
    const canvas = useRef<HTMLDivElement>(null);
    draws++;
    gliding = useGlide(glide, {graph, canvas});
    nodes = placedNodes(graph.nodes, gliding);
    return (
        <div ref={canvas}>
            <div className="react-flow" data-testid="map">
                {graph.nodes.map(({id}) => <div key={id} className="react-flow__node" data-id={id} />)}
            </div>
            <div className="local-dimensions-hubv2-mapfoot">
                <button type="button">Zoom in</button>
                <div className="react-flow__minimap" data-testid="overview" />
            </div>
        </div>
    );
};

/** Three domains at rest, and the first of them open. */
const CLOSED = graphOf({f: {x: 0, y: 100}, c1: {x: 300, y: 0}, c2: {x: 300, y: 100}, c3: {x: 300, y: 200}});
const OPEN = graphOf({f: {x: 0, y: 250}, c1: {x: 300, y: 150}, c11: {x: 600, y: 0}, c12: {x: 600, y: 300}, c2: {x: 300, y: 400},
    c3: {x: 300, y: 500}});
const BOARD = graphOf({f: {x: 0, y: 0}, c1: {x: 0, y: 200}, c2: {x: 400, y: 200}, c3: {x: 800, y: 200}}, true);

let show: (graph: Graph) => void;
let unmount: () => void;

/**
 * Draw the first map.
 *
 * @param {object} graph The graph.
 * @returns {void}
 */
const mount = (graph: Graph = CLOSED): void => {
    const map = render(<Map graph={graph} />);
    show = (next) => map.rerender(<Map graph={next} />);
    unmount = map.unmount;
};

/**
 * Let a frame go by.
 *
 * @param {number} time How long after the last one, in ms.
 * @returns {void}
 */
const frame = (time: number = 16): void => {
    now += time;
    act(() => frames.splice(0).forEach((one) => one(now)));
};

/** Let all of it end, and tell how long it took. */
const toEnd = (): number => {
    const begun = now;
    for (let count = 0; count < 100 && frames.length > 0; count++) {
        frame();
    }
    return now - begun;
};

const placeOf = (key: string): Point => nodes.find(({id}) => id === key)?.position as Point;
const screenOf = (key: string): number[] => {
    const {x, y} = placeOf(key);
    return [view.x + x * view.zoom, view.y + y * view.zoom].map((value) => Math.round(value * 1000) / 1000);
};
const isPending = (): boolean => pending.some(({over}) => !over);
const press = (key: string): void => glide.press({key, done: () => true});

beforeEach(() => {
    [frames, now, draws, reduced, hidden] = [[], 1000, 0, false, false];
    view = {x: 10, y: 20, zoom: 0.5};
    pending.length = 0;
    flow.setViewport.mockClear();
    host = {way: () => null, owes: () => false, still: () => false, rested: jest.fn(), current: () => null,
        sight: () => null, nearest: () => null};
    glide = glideClock(flow);
    glide.follow(host);
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((one) => frames.push(one));
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {
        frames.length = 0;
    });
    const matches = (query: string) => ({matches: reduced && query.includes('reduce')});
    window.matchMedia = matches as unknown as typeof window.matchMedia;
    Object.defineProperty(document, 'hidden', {configurable: true, get: () => hidden});
});
afterEach(() => jest.restoreAllMocks());

describe('the cards', () => {
    it('are at their places at the first drawing', () => {
        mount(OPEN);
        expect([gliding, frames.length, glide.runs()]).toEqual([null, 0, false]);
    });

    it('stand where they were as they are drawn anew, those that come on the one they hang from and under it', () => {
        mount();
        show(OPEN);
        expect([placeOf('c1'), placeOf('c11'), placeOf('c3')]).toEqual([{x: 300, y: 0}, {x: 300, y: 0}, {x: 300, y: 200}]);
        expect(nodes.filter(({zIndex}) => zIndex !== undefined).map(({id}) => id)).toEqual(['c11', 'c12']);
        frame();
        expect(placeOf('c3').y).toBeGreaterThan(200);
        expect(placeOf('c3').y).toBeLessThan(500);
        toEnd();
        expect([gliding, nodes]).toEqual([null, OPEN.nodes]);
        expect(nodes.every((node, index) => node === OPEN.nodes[index])).toBe(true);
    });

    it('take the time of a branch, and a longer one to another arrangement', () => {
        mount();
        show(OPEN);
        const branch = toEnd();
        show(BOARD);
        const arrangement = toEnd();
        expect(Math.abs(branch - GLIDE.branch)).toBeLessThanOrEqual(16);
        expect(Math.abs(arrangement - GLIDE.arrangement)).toBeLessThanOrEqual(16);
    });

    it('go on from where they are when another change comes', () => {
        mount();
        show(BOARD);
        frame();
        frame(64);
        const half = placeOf('c3');
        show(graphOf({f: {x: 0, y: 100}, c1: {x: 300, y: 0}, c2: {x: 300, y: 100}, c3: {x: 300, y: 200}}));
        expect(half.x).toBeGreaterThan(310);
        expect(placeOf('c3')).toEqual(half);
        toEnd();
        expect(placeOf('c3')).toEqual({x: 300, y: 200});
    });

    it('are drawn no more often for a graph that has them where they were', () => {
        mount();
        const before = draws;
        show({...CLOSED, boxes: boxesAt(CLOSED.boxes), nodes: [...CLOSED.nodes]});
        expect([draws - before, frames.length, isPending()]).toEqual([1, 0, false]);
        // Nor does one end what they are on, or begin it anew.
        show(OPEN);
        frame();
        frame(100);
        const at = placeOf('c3');
        show({...OPEN, boxes: boxesAt(OPEN.boxes)});
        expect(placeOf('c3')).toEqual(at);
        expect(toEnd()).toBeLessThan(110);
    });

    it('are there at once under reduced motion, on a hidden page and while the map is put back as it was', () => {
        mount();
        const sets: ((on: boolean) => void)[] = [(on) => {
            reduced = on;
        }, (on) => {
            hidden = on;
        }, (on) => {
            host.still = () => on;
        }];
        sets.forEach((set) => {
            set(true);
            show(OPEN);
            expect([gliding, frames.length, glide.runs()]).toEqual([null, 0, false]);
            set(false);
            show(CLOSED);
            expect(gliding).not.toBeNull();
            toEnd();
        });
    });

    it('glide up to as many as a map has all in the page, and not past that', () => {
        const many = (count: number, y: number): Graph =>
            graphOf(Object.fromEntries(Array.from({length: count}, (nothing, index) =>
                [`c${index + 1}`, {x: 0, y: index * 100 + y}])));
        mount(many(MANY, 0));
        show(many(MANY, 50));
        expect(gliding).not.toBeNull();
        toEnd();
        show(many(MANY + 1, 0));
        expect(gliding).toBeNull();
    });
});

describe('the card somebody pressed', () => {
    /** Follow it frame by frame to the end. */
    const deviation = (key: string, from: number[]): number => {
        let most = 0;
        const measure = (): void => {
            const [x, y] = screenOf(key);
            most = Math.max(most, Math.hypot(x - from[0], y - from[1]));
        };
        measure();
        while (frames.length > 0) {
            frame();
            measure();
        }
        return most;
    };

    it('stays where it is on the screen at every frame, as its branch opens and as it closes', () => {
        mount();
        const from = screenOf('c1');
        press('c1');
        show(OPEN);
        expect(deviation('c1', from)).toBeLessThan(0.01);
        // The others do not: it is this one that is held.
        expect(screenOf('c3')).not.toEqual([160, 120]);
        press('c1');
        show(CLOSED);
        expect(deviation('c1', from)).toBeLessThan(0.01);
        expect(view).toEqual({x: 10, y: 20, zoom: 0.5});
    });

    it('stays there where nothing glides, by the time the cards are painted', () => {
        reduced = true;
        mount();
        const from = screenOf('c1');
        press('c1');
        show(OPEN);
        expect([screenOf('c1'), placeOf('c1'), frames.length]).toEqual([from, {x: 300, y: 150}, 0]);
    });

    it('stays there in the middle of another change', () => {
        mount();
        const from = screenOf('c1');
        press('c1');
        show(OPEN);
        frame();
        frame(60);
        press('c1');
        show(CLOSED);
        expect(deviation('c1', from)).toBeLessThan(0.01);
    });

    it('is held until what it was pressed for has come, and by nothing after that', () => {
        mount();
        const from = screenOf('c3');
        let there = false;
        glide.press({key: 'c3', done: () => there});
        // Another branch comes first.
        show(OPEN);
        expect(deviation('c3', from)).toBeLessThan(0.01);
        there = true;
        show(CLOSED);
        expect(deviation('c3', from)).toBeLessThan(0.01);
        show(OPEN);
        toEnd();
        expect(screenOf('c3')).not.toEqual(from);
        // One that brings nothing is forgotten.
        show(CLOSED);
        toEnd();
        glide.press({key: 'c3', done: () => false});
        glide.forget('c1');
        glide.forget('c3');
        const again = screenOf('c3');
        show(OPEN);
        toEnd();
        expect(screenOf('c3')).not.toEqual(again);
    });

    it('is held though the press on another one brings nothing', () => {
        mount();
        glide.press({key: 'c3', done: () => false});
        glide.forget('c1');
        const from = screenOf('c3');
        show(OPEN);
        toEnd();
        expect(screenOf('c3')).toEqual(from);
    });

    it('is forgotten with the map: one drawn after it holds what is in sight there', () => {
        mount();
        glide.press({key: 'c3', done: () => false});
        unmount();
        mount();
        host.sight = () => ({x: -20, y: -40, width: 600, height: 200});
        const from = screenOf('c1');
        host.current = () => 'c1';
        show(OPEN);
        toEnd();
        expect(screenOf('c1')).toEqual(from);
    });

    it('leaves its place to the first that comes, where it goes away', () => {
        const [m1, rest] = [{x: 600, y: 100}, {f: {x: 0, y: 50}, c1: {x: 300, y: 50}, c11: {x: 600, y: 0}}];
        mount(graphOf({...rest, m1}));
        const from = screenOf('m1');
        glide.press({key: 'm1', done: () => true, lands: () => 'c12'});
        show(graphOf({f: {x: 0, y: 450}, c1: {x: 300, y: 450}, c11: {x: 600, y: 300}, c12: {x: 600, y: 400},
            c3: {x: 600, y: 900}}));
        toEnd();
        expect(screenOf('c12')).toEqual(from);
    });

    it('is not held in another arrangement', () => {
        mount();
        press('c1');
        show(BOARD);
        toEnd();
        expect(flow.setViewport).not.toHaveBeenCalled();
    });
});

describe('a change nobody pressed a card for', () => {
    // What is seen of the map: 300 by 100 of the screen, at half the size.
    const seen = (): Rect => ({x: -view.x / view.zoom, y: -view.y / view.zoom, width: 600, height: 200});
    beforeEach(() => {
        host.sight = jest.fn(seen);
        view = {x: 0, y: 0, zoom: 0.5};
    });

    it('holds the current card where it is in sight, and else that in the middle', () => {
        mount();
        host.current = () => 'c1';
        let from = screenOf('c1');
        show(OPEN);
        toEnd();
        expect(screenOf('c1')).toEqual(from);
        show(CLOSED);
        toEnd();
        view = {x: 0, y: 0, zoom: 0.5};
        host.current = () => 'c3';
        from = screenOf('c2');
        show(OPEN);
        toEnd();
        expect(screenOf('c2')).toEqual(from);
    });

    it('leaves the map where it is for a card that goes to another parent, though it is the current one', () => {
        // The first domain goes under the second, which stays where it was, as the third does.
        const joined = graphOf({f: {x: 0, y: 100}, c2: {x: 300, y: 100}, c1: {x: 600, y: 100}, c3: {x: 300, y: 200}}, false,
            {...PARENTS, c1: 2});
        host.current = () => 'c1';
        for (const calm of [false, true]) {
            reduced = calm;
            view = {x: 0, y: 0, zoom: 0.5};
            mount();
            show(joined);
            toEnd();
            expect([view, screenOf('c1'), screenOf('c2')]).toEqual([{x: 0, y: 0, zoom: 0.5}, [300, 50], [150, 50]]);
            // And back, as an undo has it.
            show(CLOSED);
            toEnd();
            expect([view, screenOf('c1'), screenOf('c2')]).toEqual([{x: 0, y: 0, zoom: 0.5}, [150, 0], [150, 50]]);
            unmount();
        }
    });

    it('leaves the map where it is for the current one that changes places with the one beside it', () => {
        mount();
        host.current = () => 'c2';
        view = {x: 0, y: 0, zoom: 0.5};
        show(graphOf({f: {x: 0, y: 100}, c1: {x: 300, y: 0}, c3: {x: 300, y: 100}, c2: {x: 300, y: 200}}));
        toEnd();
        expect([view, screenOf('c2')]).toEqual([{x: 0, y: 0, zoom: 0.5}, [150, 100]]);
    });

    it('lets go of the card it held once that one is what goes to another parent', () => {
        mount();
        host.current = () => 'c1';
        show(OPEN);
        toEnd();
        const from = view;
        expect(from).toEqual({x: 0, y: -75, zoom: 0.5});
        // Nobody moved the map since, by which it would be held once more.
        show(graphOf({f: {x: 0, y: 250}, c2: {x: 300, y: 400}, c3: {x: 300, y: 500}, c1: {x: 600, y: 500}, c11: {x: 900, y: 400},
            c12: {x: 900, y: 600}}, false, {...PARENTS, c1: 3}));
        toEnd();
        expect(view).toEqual(from);
    });

    it('chooses it once for the whole walk, and anew once somebody moved the map', () => {
        mount();
        show(OPEN);
        toEnd();
        const from = screenOf('c2');
        const asks = (host.sight as jest.Mock).mock.calls.length;
        const deeper = graphOf({f: {x: 0, y: 350}, c1: {x: 300, y: 250}, c11: {x: 600, y: 0}, c12: {x: 600, y: 500},
            c121: {x: 900, y: 500}, c2: {x: 300, y: 900}, c3: {x: 300, y: 1000}});
        show(deeper);
        // In the middle of it too.
        frame();
        show(OPEN);
        toEnd();
        expect([screenOf('c2'), (host.sight as jest.Mock).mock.calls.length]).toEqual([from, asks]);
        // By a hand: the first domain is in the middle now.
        view = {...view, y: -40};
        const first = screenOf('c1');
        show(deeper);
        toEnd();
        expect(screenOf('c1')).toEqual(first);
    });

    it('chooses it anew after a press, which held another card and left the first where nobody sees it', () => {
        const far = graphOf({f: {x: 0, y: 2000}, c1: {x: 300, y: 0}, c2: {x: 300, y: 3000}, c3: {x: 300, y: 5000}});
        mount();
        show(OPEN);
        toEnd();
        const from = screenOf('c1');
        press('c1');
        show(far);
        toEnd();
        expect(screenOf('c1')).toEqual(from);
        // The second was held first, and is 1,500 pixels under what is seen by now.
        show(CLOSED);
        toEnd();
        expect(screenOf('c1')).toEqual(from);
    });

    it('chooses it anew once the view was sent elsewhere in the middle of it, or a hand held another one', () => {
        const [near, far] = [{x: 0, y: 100, width: 100, height: 100}, {x: 0, y: 4950, width: 600, height: 200}];
        const spread = graphOf({f: {x: 0, y: 0}, c1: {x: 0, y: -100}, c2: {x: 0, y: 2000}, c3: {x: 0, y: 5000}});
        const moved = graphOf({f: {x: 0, y: 0}, c1: {x: 0, y: -900}, c2: {x: 0, y: 2300}, c3: {x: 0, y: 5700}});
        [(): void => {
            glide.take({to: {x: 0, y: -2475, zoom: 0.5}, again: null, time: 100}).catch(() => null);
        }, (): void => glide.hand('c3')].forEach((sends) => {
            mount();
            // The structure's is held first.
            host.sight = () => near;
            const first = screenOf('f');
            show(spread);
            frame();
            expect(screenOf('f')).toEqual(first);
            sends();
            toEnd();
            host.sight = () => far;
            const from = screenOf('c3');
            show(moved);
            toEnd();
            expect(screenOf('c3')).toEqual(from);
            unmount();
            view = {x: 0, y: 0, zoom: 0.5};
        });
    });

    it('leaves it to what the card hung from, once that goes', () => {
        mount(OPEN);
        view = {x: -150, y: -110, zoom: 0.5};
        const [place, own] = [screenOf('c12'), screenOf('c1')];
        host.sight = () => ({x: 580, y: 250, width: 300, height: 200});
        show(CLOSED);
        toEnd();
        expect(screenOf('c1')).toEqual(place);
        expect(place).not.toEqual(own);
    });

    it('goes to the nearest card where it would leave none in sight, in the time of the cards, or at once with them', () => {
        const to = {x: -40, y: -60, zoom: 0.5};
        host.nearest = jest.fn(() => ({to, again: null, time: 0}));
        for (const calm of [false, true]) {
            [reduced, view] = [calm, {x: 900, y: 900, zoom: 0.5}];
            host.sight = () => null;
            mount();
            show(OPEN);
            const time = toEnd();
            expect([view, host.nearest, Math.abs(time - (calm ? 16 : GLIDE.branch)) <= 16]).toEqual([to, host.nearest, true]);
            expect(host.nearest).toHaveBeenLastCalledWith({x: 900, y: 900, zoom: 0.5});
            unmount();
        }
        reduced = false;
        (host.nearest as jest.Mock).mockClear();
        // Nobody asks where one that is in sight is held, nor as the map is arranged in another way, which has a view of its own.
        host.sight = jest.fn(seen);
        view = {x: 0, y: 0, zoom: 0.5};
        mount();
        show(OPEN);
        toEnd();
        show(BOARD);
        toEnd();
        expect(host.nearest).not.toHaveBeenCalled();
    });

    it('goes there from where a card that was pressed out of sight leaves the map', () => {
        host.nearest = jest.fn(() => null);
        mount();
        press('c1');
        show(OPEN);
        // The first is 150 lower, and the view goes up by half of that.
        expect(host.nearest).toHaveBeenLastCalledWith({x: 0, y: -75, zoom: 0.5});
    });

    it('holds none where nothing was in sight, while a first view is owed, or as the map is put back', () => {
        mount();
        host.sight = () => ({x: 5000, y: 5000, width: 100, height: 100});
        show(OPEN);
        toEnd();
        host.sight = seen;
        host.owes = () => true;
        show(CLOSED);
        toEnd();
        [host.owes, host.still] = [() => false, () => true];
        show(OPEN);
        expect(flow.setViewport).not.toHaveBeenCalled();
        host.still = () => false;
        show(CLOSED);
        expect(frames.length).toBe(1);
        toEnd();
        expect(flow.setViewport).toHaveBeenCalled();
    });
});

describe('the view on its way', () => {
    const TO: Viewport = {x: -100, y: 60, zoom: 0.8};

    it('is there with the cards, in their time, when it is sent before their first frame', async() => {
        mount();
        show(BOARD);
        let there = false;
        glide.take({to: TO, again: null, time: 5000}).then(() => {
            there = true;
            return null;
        }).catch(() => null);
        expect(glide.ends()).toEqual(TO);
        const time = toEnd();
        await act(async() => undefined);
        expect([view, there, Math.abs(time - GLIDE.arrangement) <= 16]).toEqual([TO, true, true]);
    });

    it('goes on with one that React Flow was on, to where the cards will have it', () => {
        mount();
        host.way = () => ({to: {x: 0, y: 0, zoom: 1}, again: () => TO, time: 300});
        show(BOARD);
        toEnd();
        expect(view).toEqual(TO);
    });

    it('takes a view of its own where that would have been, with the held card where it is', () => {
        mount();
        press('c1');
        host.way = () => ({to: {x: 0, y: 0, zoom: 1}, again: null, time: 300});
        show(OPEN);
        expect(glide.ends()).toEqual({x: 0, y: -150, zoom: 1});
        toEnd();
        expect(screenOf('c1')).toEqual([300, 0]);
    });

    it('is ended by a hand, and the cards are not', async() => {
        mount();
        show(BOARD);
        const told = jest.fn();
        glide.take({to: TO, again: null, time: 300}).then(told).catch(() => null);
        frame();
        act(() => glide.hand(null));
        await act(async() => undefined);
        expect(told).toHaveBeenCalled();
        view = {x: 7, y: 7, zoom: 1};
        toEnd();
        expect([view, placeOf('c3')]).toEqual([{x: 7, y: 7, zoom: 1}, {x: 800, y: 200}]);
    });

    it('is another one\'s when it is sent elsewhere, whoever waited for the first being told', async() => {
        mount();
        show(BOARD);
        const first = glide.take({to: {x: 0, y: 0, zoom: 1}, again: null, time: 300});
        frame();
        const second = glide.take({to: TO, again: null, time: 100});
        await first;
        toEnd();
        await second;
        expect(view).toEqual(TO);
    });
});

describe('a hand on the map', () => {
    const at = (event: string, target: Element | Window, more: object): void => {
        act(() => {
            target.dispatchEvent(Object.assign(new MouseEvent(event, {bubbles: true, ...more})));
        });
    };

    it('holds the card it comes down on from then on, until it moves the map', () => {
        mount();
        show(OPEN);
        frame();
        const card = document.querySelector('[data-id="c3"]') as Element;
        const from = screenOf('c3');
        at('pointerdown', card, {clientX: 50, clientY: 50});
        frame(40);
        at('pointermove', window, {clientX: 52, clientY: 50, buttons: 1});
        frame(40);
        expect(screenOf('c3')).toEqual(from);
        at('pointermove', window, {clientX: 90, clientY: 50, buttons: 1});
        flow.setViewport.mockClear();
        toEnd();
        expect(flow.setViewport).not.toHaveBeenCalled();
        expect(placeOf('c3')).toEqual({x: 300, y: 500});
    });

    it('lets go of it by the wheel, and by a press on the ground', () => {
        mount();
        [(): void => {
            fireEvent.wheel(document.querySelector('[data-testid="map"]') as Element);
        }, (): void => at('pointerdown', document.querySelector('[data-testid="map"]') as Element, {})].forEach((lets) => {
            press('c1');
            show(OPEN);
            frame();
            flow.setViewport.mockClear();
            lets();
            toEnd();
            expect(flow.setViewport).not.toHaveBeenCalled();
            show(CLOSED);
            toEnd();
        });
    });
});

describe('what a hand begins on the map while the cards go', () => {
    it('has them at their places at once, the one it begins on where it is under the pointer', () => {
        // Of no press before it, of one on the card, and of one that went further than a click, which lets go of the card.
        const hands: (string | null)[][] = [[], ['c3'], ['c3', null]];
        hands.forEach((presses) => {
            mount();
            show(OPEN);
            frame();
            frame(60);
            const [from, before] = [screenOf('c3'), placeOf('c3')];
            presses.forEach((key) => glide.hand(key));
            act(() => glide.land('c3'));
            expect([glide.runs(), gliding, frames.length]).toEqual([false, null, 0]);
            expect(placeOf('c3')).toEqual({x: 300, y: 500});
            expect(before).not.toEqual(placeOf('c3'));
            expect(screenOf('c3')).toEqual(from);
            unmount();
            view = {x: 10, y: 20, zoom: 0.5};
        });
    });

    it('leaves the map where it is when it begins on no card, and does nothing where nothing goes', () => {
        mount();
        show(BOARD);
        glide.take({to: {x: -100, y: 60, zoom: 0.8}, again: null, time: 300}).catch(() => null);
        frame();
        frame(60);
        const at = view;
        act(() => glide.land(null));
        expect([glide.runs(), view, placeOf('c3')]).toEqual([false, at, {x: 800, y: 200}]);
        flow.setViewport.mockClear();
        act(() => glide.land('c1'));
        expect(flow.setViewport).not.toHaveBeenCalled();
    });
});

describe('what stands over the map', () => {
    const TO: Viewport = {x: -100, y: 60, zoom: 0.8};
    /**
     * Do something to it in the middle of a way, and let all of it end.
     *
     * @param {Function} act What is done.
     * @returns {object} Where the view is then.
     */
    const after = (does: () => void): Viewport => {
        mount();
        show(BOARD);
        glide.take({to: TO, again: null, time: 300}).catch(() => null);
        frame();
        frame(60);
        does();
        toEnd();
        const end = view;
        unmount();
        view = {x: 10, y: 20, zoom: 0.5};
        return end;
    };
    const down = (element: Element | null): void => {
        fireEvent(element as Element, new MouseEvent('pointerdown', {bubbles: true, clientX: 50, clientY: 50}));
    };
    const drag = (): void => {
        fireEvent(window, new MouseEvent('pointermove', {bubbles: true, clientX: 90, clientY: 50, buttons: 1}));
    };
    const tool = (): Element | null => document.querySelector('button');
    const at = (id: string): Element | null => document.querySelector(`[data-testid="${id}"]`);

    it('is not the map: a press there, moved or not, and a turn of the wheel leave the view on its way', () => {
        expect(after(() => {
            down(tool());
            drag();
            fireEvent.wheel(tool() as Element);
        })).toEqual(TO);
        // The control: on the map each of them ends it.
        expect(after(() => down(at('map')))).not.toEqual(TO);
        expect(after(() => {
            fireEvent.wheel(at('map') as Element);
        })).not.toEqual(TO);
    });

    it('has the overview map, by which a hand moves the map once it moves itself', () => {
        expect(after(() => down(at('overview')))).toEqual(TO);
        expect(after(() => {
            down(at('overview'));
            drag();
        })).not.toEqual(TO);
        expect(after(() => {
            fireEvent.wheel(at('overview') as Element);
        })).not.toEqual(TO);
    });
});

describe('who frames the map', () => {
    it('is told once all of it is at rest, or is there at once, and not of a map that is gone', () => {
        mount();
        const rested = host.rested as jest.Mock;
        show(OPEN);
        frame();
        expect(rested).not.toHaveBeenCalled();
        toEnd();
        expect([rested.mock.calls.length, glide.runs()]).toEqual([1, false]);
        reduced = true;
        press('c1');
        show(CLOSED);
        expect(rested).toHaveBeenCalledTimes(2);
        reduced = false;
        show(OPEN);
        unmount();
        expect(rested).toHaveBeenCalledTimes(2);
    });
});

describe('the page counts as busy', () => {
    it('from the change to the last frame, once', async() => {
        mount();
        show(OPEN);
        expect(pending).toEqual([{what: 'glide', over: false}]);
        frame();
        show(CLOSED);
        await act(async() => undefined);
        expect(pending).toEqual([{what: 'glide', over: false}]);
        toEnd();
        await act(async() => undefined);
        expect(isPending()).toBe(false);
    });

    it('no longer once it is hidden, with the cards and the view at the end', async() => {
        mount();
        show(BOARD);
        const told = jest.fn();
        glide.take({to: {x: 1, y: 2, zoom: 1}, again: null, time: 300}).then(told).catch(() => null);
        frame();
        fireEvent(document, new Event('visibilitychange'));
        expect(isPending()).toBe(true);
        hidden = true;
        fireEvent(document, new Event('visibilitychange'));
        await act(async() => undefined);
        expect(told).toHaveBeenCalled();
        expect([isPending(), gliding, view, frames.length]).toEqual([false, null, {x: 1, y: 2, zoom: 1}, 0]);
    });

    it('no longer once the map is gone in the middle, which is not moved any more', async() => {
        mount();
        show(BOARD);
        const told = jest.fn();
        glide.take({to: {x: 1, y: 2, zoom: 1}, again: null, time: 300}).then(told).catch(() => null);
        frame();
        flow.setViewport.mockClear();
        unmount();
        await act(async() => undefined);
        expect(told).toHaveBeenCalled();
        expect([isPending(), glide.runs(), frames.length, flow.setViewport.mock.calls.length]).toEqual([false, false, 0, 0]);
    });

    it('no longer once there are more cards than glide', async() => {
        mount();
        show(BOARD);
        frame();
        show(graphOf(Object.fromEntries(Array.from({length: MANY + 1}, (nothing, index) => [`c${index + 1}`, {x: 0, y: index}]))));
        await act(async() => undefined);
        expect([isPending(), gliding]).toEqual([false, null]);
    });
});
