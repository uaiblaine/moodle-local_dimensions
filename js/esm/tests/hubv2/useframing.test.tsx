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
 * Tests for how the map stands over its foot: the first view framed over what was measured, never moved under a person, and the
 * least move that keeps the current card in sight when the foot grows or the map gets smaller.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useLayoutEffect, useRef} from 'react';
import type {ReactNode} from 'react';
import type {ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import type {BoardFraming} from '../../src/hubv2/firstview';
import type {Rect, Viewport} from '../../src/hubv2/keynav';
import {ZOOM} from '../../src/hubv2/toolgroups';
import {
    OVERLAYS, ZOOM_STEP, cardAim, clearAim, coveredFoot, leadAim, measureMap, showMap, stillAim, useFraming,
} from '../../src/hubv2/useframing';
import type {Aim, Framing, MapMeasure} from '../../src/hubv2/useframing';
import type {Opening} from '../../src/hubv2/openingview';
import {glideClock} from '../../src/hubv2/useglide';
import type {Glide} from '../../src/hubv2/useglide';
import type {MapBack} from '../../src/hubv2/useview';

const FRAMED: Viewport = {x: 10, y: 20, zoom: 1};
// A map of 600 by 500, with a foot of `foot` pixels whose legend covers its end half; the current card, near its foot.
let foot = 40;
let view: Viewport;
let card: Rect | null;
let beside: {cards: number, over: number, rtl: boolean};
let bare: Rect | null;
let frames: (() => void)[];
let refit: () => void;
let zoomed: Framing['zoom'];
let isWhole: (view: Viewport) => boolean;
let rests: Framing['rests'];
// Whether it rested as each drawing came, before anything was done about that; and whether what was open is on its way back.
let asdrawn: boolean[];
// What else is done as the map is drawn.
let ondraw: (() => void) | null;
let restoring: boolean;
let go: Framing['go'];
let join: Framing['join'];
// The map's own size and where the page has it, where a first view of its own stands, and what hears the size.
let map = {width: 600, height: 500, top: 0};
let back: MapBack | null;
let opening: Opening | null;
let reserve: number;
let cards: number;
let resized: () => void;
// How the map is arranged, the board it is, and where the shape it has was left.
let shape: string | null | undefined;
let board: BoardFraming | null;
let was: MapBack | null;
// What clears the current card of what is told over a map that goes back to that.
let clears: (() => Aim | null) | undefined;
// The first view of a map by columns that comes later than the page did.
let later: Viewport | null;
// The clock the cards glide by, and where they are going to.
let glide: Glide | undefined;
let boxes: Record<string, Rect>;
// The card that is current.
let stopkey = 'c1';
const flow = {
    fitView: jest.fn(async() => {
        view = {...FRAMED};
        return true;
    }),
    setCenter: jest.fn(async() => true),
    setViewport: jest.fn(async(next: Viewport) => {
        view = next;
        return true;
    }),
    getViewport: () => view,
    getZoom: () => view.zoom,
};
const onView = jest.fn();
const onStands = jest.fn();

/**
 * A box on the screen.
 *
 * @param {number} left Its left side.
 * @param {number} top Its top.
 * @param {number} width Its width.
 * @param {number} height Its height.
 * @returns {object} The box.
 */
const at = (left: number, top: number, width: number, height: number): DOMRect =>
    ({left, top, width, height, right: left + width, bottom: top + height} as DOMRect);

/**
 * A map with its foot.
 *
 * @param {object} props How tall the foot is, what it shows, whether that is drawn as it will be, and whether the map is there.
 * @returns {ReactNode} The map.
 */
const Canvas = ({room, dock = 0, shows = null, settled = true, drawn = room > 0}:
    {room: number, dock?: number, shows?: unknown, settled?: boolean, drawn?: boolean}): ReactNode => {
    const canvas = useRef<HTMLDivElement>(null);
    ({fit: refit, zoom: zoomed, go, join, isWhole, rests} = useFraming({
        flow: flow as unknown as ReactFlowInstance, canvas, foot: room, dock, shows, settled,
        first: () => back, opening: () => opening, reserve: () => reserve, current: () => card, bare: () => bare,
        beside: () => beside,
        onView, onStands, cards, shape, board, later: () => later, was: () => was, glide, boxes: () => boxes, stop: () => stopkey,
        restores: () => restoring, clears,
    }));
    useLayoutEffect(() => {
        asdrawn.push(rests());
        ondraw?.();
    });
    return !drawn ? null : (
        <div ref={canvas} data-testid="canvas">
            <div className="react-flow" />
            <div className="local-dimensions-hubv2-mapfoot"><div className="local-dimensions-hubv2-legend" /></div>
        </div>
    );
};

/**
 * Have the map take its time to where it is sent, as React Flow does: it is there once the time is over, unless it is sent
 * elsewhere or taken by a hand first, and says so when either happens.
 *
 * @returns {object} Where it has been, in order, and what a hand on it does.
 */
const glides = (): {been: Viewport[], stop: () => void} => {
    const been: Viewport[] = [];
    let end: ((there: boolean) => void) | null = null;
    let timer = 0;
    const stop = (): void => {
        window.clearInterval(timer);
        end?.(false);
        end = null;
    };
    const send = (next: Viewport, duration: number = 0): Promise<boolean> => {
        stop();
        const [from, steps] = [view, Math.ceil(duration / 10)];
        let step = 0;
        const move = (): void => {
            step++;
            const part = steps === 0 ? 1 : Math.min(1, step / steps);
            const [x, y] = [from.x + (next.x - from.x) * part, from.y + (next.y - from.y) * part];
            view = part === 1 ? next : {x, y, zoom: from.zoom + (next.zoom - from.zoom) * part};
            been.push(view);
            if (part === 1) {
                window.clearInterval(timer);
                end?.(true);
                end = null;
            }
        };
        return new Promise((resolve) => {
            end = resolve;
            if (steps === 0) {
                move();
            } else {
                timer = window.setInterval(move, 10);
            }
        });
    };
    flow.setViewport.mockImplementation(((next: Viewport, {duration = 0} = {}) => send(next, duration)) as never);
    flow.setCenter.mockImplementation(((x: number, y: number, {zoom, duration = 0}: {zoom: number, duration?: number}) =>
        send({x: map.width / 2 - x * zoom, y: map.height / 2 - y * zoom, zoom}, duration)) as never);
    return {been, stop};
};

/**
 * Lead somebody to a view.
 *
 * @param {object} next The view.
 * @returns {void}
 */
const place = ({x, y, zoom}: Viewport): void => {
    go(() => ({x: (map.width / 2 - x) / zoom, y: (map.height / 2 - y) / zoom, zoom}), 'way').catch(() => null);
};

/** Let the framing end: its promise, then its frame. */
const settle = async(): Promise<void> => {
    await act(async() => undefined);
    await act(async() => frames.splice(0).forEach((frame) => frame()));
};

const bottoms = (): unknown[] => flow.fitView.mock.calls.map((call) =>
    (call as unknown as [{padding: {bottom: string}}])[0].padding.bottom);

/**
 * Have the map be at once where it is sent. Before every test: what glides() has it do outlives the test that asked for it, and the
 * next one to send the map somewhere would leave an interval of the real clock behind, which moves the map of the tests after it.
 *
 * @returns {void}
 */
const atOnce = (): void => {
    [flow.fitView, flow.setCenter, flow.setViewport].forEach((move) => move.mockReset());
    flow.fitView.mockImplementation(async() => {
        view = {...FRAMED};
        return true;
    });
    flow.setCenter.mockImplementation(async() => true);
    flow.setViewport.mockImplementation(async(next: Viewport) => {
        view = next;
        return true;
    });
};

beforeEach(() => {
    foot = 40;
    view = {x: 0, y: 0, zoom: 1};
    card = {x: 340, y: 340, width: 200, height: 72};
    beside = {cards: 532, over: 0, rtl: false};
    frames = [];
    map = {width: 600, height: 500, top: 0};
    [back, opening, reserve, bare, cards] = [null, null, 0, null, 0];
    clears = undefined;
    [shape, board, was, later, glide, boxes, stopkey] = [undefined, null, null, null, undefined, {}, 'c1'];
    [asdrawn, restoring, ondraw] = [[], false, null];
    window.ResizeObserver = class {
        /**
         * Keep what is told of a new size.
         *
         * @param {Function} told What to call.
         */
        constructor(told: () => void) {
            resized = told;
        }

        observe = jest.fn();
        unobserve = jest.fn();
        disconnect = jest.fn();
    } as unknown as typeof ResizeObserver;
    jest.clearAllMocks();
    atOnce();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(() => frame(0)));
    const rects: Record<string, () => DOMRect> = {
        'local-dimensions-hubv2-mapfoot': () => at(16, map.top + map.height - 16 - foot, 568, foot),
        'local-dimensions-hubv2-legend': () => at(300, map.top + map.height - 16 - foot, 284, foot),
    };
    const measure = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
    measure.mockImplementation(() => {
        const {className} = measure.mock.contexts.at(-1) as HTMLElement;
        return rects[className]?.() ?? at(0, map.top, map.width, map.height);
    });
});
afterEach(() => jest.restoreAllMocks());

describe('the first view', () => {
    it('waits for the foot to be measured, and is framed over it', async() => {
        const {rerender} = render(<Canvas room={0} />);
        expect(flow.fitView).not.toHaveBeenCalled();
        foot = 88;
        rerender(<Canvas room={88} />);
        expect(bottoms()).toEqual(['120px']);
        await settle();
        expect(onView).toHaveBeenLastCalledWith(FRAMED);
    });

    it('is framed again a frame later, once the page is laid out, unless somebody moved the map', async() => {
        const {unmount} = render(<Canvas room={40} />);
        await act(async() => undefined);
        foot = 88;
        await settle();
        expect(bottoms()).toEqual(['72px', '120px']);
        unmount();
        flow.fitView.mockClear();
        render(<Canvas room={88} />);
        await act(async() => undefined);
        view = {x: -200, y: 20, zoom: 1};
        await settle();
        expect(flow.fitView).toHaveBeenCalledTimes(1);
    });

    it('is framed again when the legend the page opened with has its answer, and never after that', async() => {
        const {rerender} = render(<Canvas room={40} settled={false} shows="reading" />);
        await settle();
        flow.fitView.mockClear();
        foot = 88;
        rerender(<Canvas room={88} shows="ready" />);
        await settle();
        expect(bottoms()[0]).toBe('120px');
        expect(flow.setCenter).not.toHaveBeenCalled();
        flow.fitView.mockClear();
        foot = 192;
        rerender(<Canvas room={192} shows="more" />);
        await settle();
        expect(flow.fitView).not.toHaveBeenCalled();
    });

    it('is framed for each map drawn', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        rerender(<Canvas room={0} />);
        flow.fitView.mockClear();
        rerender(<Canvas room={40} />);
        expect(flow.fitView).toHaveBeenCalledTimes(1);
    });
});

describe('a board', () => {
    const OVER: Viewport = {x: -30, y: 12, zoom: 0.75};
    const tops = (): unknown[] => flow.fitView.mock.calls.map((call) =>
        (call as unknown as [{padding: {top: string}}])[0].padding.top);
    const boardOf = (view: Viewport | null, more: Partial<BoardFraming> = {}): BoardFraming =>
        ({view: jest.fn(() => view), narrow: false, cards: 6, ...more});

    it('opens where it says, over the map as it stands and what is covered of it, or whole with no room for headings', async() => {
        [board, reserve] = [boardOf(OVER), 20];
        render(<Canvas room={40} />);
        await settle();
        expect([view, flow.fitView.mock.calls.length]).toEqual([OVER, 0]);
        expect((board as unknown as {view: jest.Mock}).view.mock.calls[0][0]).toMatchObject({view: {width: 600, height: 500},
            foot: 60, head: 0});
        document.body.replaceChildren();
        board = boardOf(null);
        render(<Canvas room={40} />);
        await settle();
        expect(tops()[0]).toBe('32px');
    });

    it('owes its first view until it is read, framed again as each level comes, and once more at the end', async() => {
        board = boardOf(null, {cards: 6});
        const {rerender} = render(<Canvas room={40} settled={false} />);
        await settle();
        flow.fitView.mockClear();
        // Drawn again with nothing new it stays.
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        expect(flow.fitView).not.toHaveBeenCalled();
        board = boardOf(null, {cards: 22});
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        expect(flow.fitView).toHaveBeenCalled();
        flow.fitView.mockClear();
        board = boardOf(null, {cards: 44});
        rerender(<Canvas room={40} settled={true} />);
        await settle();
        expect(flow.fitView).toHaveBeenCalled();
        flow.fitView.mockClear();
        // Nothing is owed any more: a branch somebody reads later moves nobody.
        board = boardOf(null, {cards: 64});
        rerender(<Canvas room={40} settled={true} />);
        await settle();
        expect(flow.fitView).not.toHaveBeenCalled();
    });

    it('owes nothing to who moved the map meanwhile', async() => {
        board = boardOf(null, {cards: 6});
        const {rerender} = render(<Canvas room={40} settled={false} />);
        await settle();
        flow.fitView.mockClear();
        view = {...FRAMED, x: FRAMED.x - 90};
        board = boardOf(null, {cards: 22});
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        rerender(<Canvas room={40} settled={true} />);
        await settle();
        expect(flow.fitView).not.toHaveBeenCalled();
    });

    it('goes to the whole and back on a narrow page, and on a wide one to the whole alone', async() => {
        board = boardOf(OVER, {narrow: true});
        const {unmount} = render(<Canvas room={40} />);
        await settle();
        await act(async() => refit());
        const [{padding: {left}}] = flow.fitView.mock.calls.at(-1) as unknown as [{padding: {left: string}}];
        expect([isWhole(view), left]).toEqual([true, '16px']);
        await act(async() => refit());
        expect(view).toEqual(OVER);
        unmount();
        board = boardOf(OVER);
        render(<Canvas room={40} />);
        await settle();
        await act(async() => refit());
        await act(async() => refit());
        expect(view).toEqual(FRAMED);
    });
});

describe('a map by columns', () => {
    beforeEach(atOnce);
    const OVER: Viewport = {x: -30, y: 12, zoom: 0.75};

    it('opens whole with the page, and over the current card when it comes later: arranged so, or after the tree', async() => {
        later = OVER;
        const all = render(<Canvas room={40} />);
        await settle();
        expect(view).toEqual(FRAMED);
        // A map that goes and is drawn once more is of what was opened meanwhile.
        all.rerender(<Canvas room={0} />);
        all.rerender(<Canvas room={40} />);
        await settle();
        expect(view).toEqual(OVER);
        all.unmount();
        // The page opened on the tree.
        view = {x: 0, y: 0, zoom: 1};
        const tree = render(<Canvas room={0} />);
        tree.rerender(<Canvas room={40} />);
        await settle();
        expect(view).toEqual(OVER);
        tree.unmount();
        // The page opened on a board.
        [shape, board] = ['board', {view: () => ({...OVER, x: 7}), narrow: false, cards: 6}];
        const turned = render(<Canvas room={40} />);
        await settle();
        expect(view.x).toBe(7);
        [shape, board] = ['columns', null];
        turned.rerender(<Canvas room={40} />);
        await settle();
        expect(view).toEqual(OVER);
        // "Fit everything" is the whole all the same.
        await act(async() => refit());
        expect(view).toEqual(FRAMED);
    });

    it('is over the current card once more when the lens has its answer', async() => {
        [shape, board, later] = ['board', {view: () => null, narrow: false, cards: 6}, OVER];
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        [shape, board] = ['columns', null];
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        later = {...OVER, y: 30};
        rerender(<Canvas room={40} shows="answered" />);
        await settle();
        expect(view).toEqual({...OVER, y: 30});
    });
});

describe('a board that the least zoom cannot hold', () => {
    beforeEach(atOnce);
    it('is seen from its beginning by "Fit everything", which is the whole of it as far as that goes', async() => {
        boxes = {f: {x: 0, y: -100, width: 232, height: 72}, c1: {x: 0, y: 5000, width: 232, height: 72}};
        board = {view: () => ({x: 0, y: 0, zoom: 1}), narrow: false, cards: 2};
        const {unmount} = render(<Canvas room={40} />);
        await settle();
        await act(async() => refit());
        expect([view, flow.fitView.mock.calls.length, isWhole(view)])
            .toEqual([{x: 300 - 116 * 0.2, y: 32 + 100 * 0.2, zoom: 0.2}, 0, true]);
        unmount();
        // Controls: one that it holds, and columns, whose root is in the middle: React Flow frames both.
        boxes = {f: boxes.f, c1: {...boxes.c1, y: 300}};
        const small = render(<Canvas room={40} />);
        await settle();
        await act(async() => refit());
        expect(view).toEqual(FRAMED);
        small.unmount();
        flow.fitView.mockClear();
        [board, boxes] = [null, {f: boxes.f, c1: {...boxes.c1, y: 5000}}];
        render(<Canvas room={40} />);
        await settle();
        await act(async() => refit());
        expect(flow.fitView).toHaveBeenCalled();
    });
});

describe('who is led to a card', () => {
    const room: MapMeasure = {view: {width: 600, height: 500}, obstacles: [{x: 16, y: 444, width: 300, height: 40}],
        sight: {top: 0, bottom: 500}};
    const box = {x: 100, y: 100, width: 232, height: 72};
    const goes = (at: Viewport, to: Rect = box, given: MapMeasure = room, alone: Rect | null = null): Viewport => {
        const aim = leadAim(() => to, alone)(at, given);
        const zoom = aim?.zoom ?? at.zoom;
        return aim ? {x: 300 - aim.x * zoom, y: 250 - aim.y * zoom, zoom} : at;
    };

    it('finds the map as it was where the card is in sight and has its name, however small', () => {
        [{x: 0, y: 0, zoom: 1}, {x: 0, y: 0, zoom: 0.6}, {x: 0, y: 0, zoom: 0.34}].forEach((at) => expect(goes(at)).toBe(at));
    });

    it('has it brought in by the least, at the zoom there was, from out of sight and from under what stands there', () => {
        expect(goes({x: 0, y: -300, zoom: 0.6})).toEqual({x: 0, y: 16 - 60, zoom: 0.6});
        // Its lower edge at 463 of 500, over the tools that begin at 444.
        expect(goes({x: 0, y: 360, zoom: 0.6}).y).toBeCloseTo(444 - 172 * 0.6, 9);
        expect(goes({x: 400, y: 0, zoom: 0.6}).x).toBeCloseTo(600 - 16 - 332 * 0.6, 9);
    });

    it('has the map larger only where cards of that size have no name, round the card', () => {
        const at = {x: 200, y: 200, zoom: 0.3};
        const to = goes(at);
        expect(to.zoom).toBe(0.8);
        // Its middle is where it was.
        expect(216 * 0.8 + to.x).toBeCloseTo(216 * 0.3 + at.x, 9);
        expect(136 * 0.8 + to.y).toBeCloseTo(136 * 0.3 + at.y, 9);
        // One that was at the edge, or out of sight, is whole.
        const edge = goes({x: -20, y: 420, zoom: 0.3});
        expect(100 * 0.8 + edge.x).toBeCloseTo(16, 9);
        expect(172 * 0.8 + edge.y).toBeLessThanOrEqual(444);
    });

    it('has the card alone where the map is too low for its toolbar as well, and stays for one that is not placed', () => {
        const low: MapMeasure = {...room, view: {width: 600, height: 500, from: 0, to: 110}, obstacles: []};
        const [both, alone] = [{x: 100, y: 300, width: 232, height: 120}, {x: 100, y: 348, width: 232, height: 72}];
        const to = goes({x: 0, y: 0, zoom: 1}, both, low, alone);
        expect(348 + to.y).toBeGreaterThanOrEqual(8);
        expect(348 + 72 + to.y).toBeLessThanOrEqual(110 - 8);
        expect(leadAim(() => null, null)({x: 0, y: 0, zoom: 1}, room)).toBeNull();
    });
});

describe('who gets the focus where the map was put back', () => {
    const view = {width: 600, height: 500};
    const over = {x: 12, y: 40, width: 400, height: 40};
    const aimOf = (bare: Rect) => stillAim(() => ({...bare, y: bare.y - 32, height: bare.height + 32}), bare);
    const aim = (bare: Rect) => aimOf(bare)({x: 0, y: 0, zoom: 1}, {view, obstacles: [over], sight: {top: 0, bottom: 500}});

    it('moves nothing while the card is whole and clear, however near to what stands there', () => {
        const near = {x: 100, y: 81, width: 232, height: 72};
        expect(aim(near)).toBeNull();
        // The control: led there, or by a key, the same card has the margin and its toolbar.
        expect(cardAim(() => near, near, 'middle')({x: 0, y: 0, zoom: 1}, {view, obstacles: [over], sight: {top: 0, bottom: 500}}))
            .toBeNull();
        expect(cardAim(() => ({...near, y: 49, height: 104}), near, 'middle')({x: 0, y: 0, zoom: 1},
            {view, obstacles: [over], sight: {top: 0, bottom: 500}})).not.toBeNull();
    });

    it('has it brought in where it is covered or out of sight', () => {
        expect(aim({x: 100, y: 60, width: 232, height: 72})).not.toBeNull();
        expect(aim({x: 500, y: 200, width: 232, height: 72})).not.toBeNull();
        // By the least there is no way round this on a map so low, neither beside it nor under it: it goes to the best place left.
        const low: MapMeasure = {view: {...view, from: 0, to: 180}, obstacles: [{...over, width: 576}],
            sight: {top: 0, bottom: 180}};
        const card = {x: 100, y: 60, width: 232, height: 72};
        expect(cardAim(() => ({...card, y: 28, height: 104}), card, 'least')({x: 0, y: 0, zoom: 1}, low)).toBeNull();
        expect(aimOf(card)({x: 0, y: 0, zoom: 1}, low)).not.toBeNull();
    });
});

describe('a map that something comes over', () => {
    const over = {x: 12, y: 40, width: 400, height: 40};
    const foot = {x: 12, y: 420, width: 400, height: 40};
    const at = (x: number, y: number): Rect => ({x, y, width: 150, height: 40});
    // How far down the map goes, null where it stays.
    const down = (bare: Rect, boxes: Rect[], {head = over as Rect | null, from = 0} = {}): number | null => {
        const to = clearAim(() => bare, bare, [bare, ...boxes], head)({x: 0, y: 0, zoom: 1}, {
            view: {width: 600, height: 500, from, to: 500}, obstacles: [...head ? [head] : [], foot],
            sight: {top: from, bottom: 500}});
        return to && 250 - to.y;
    };

    it('has its first card under that, with all that follows it', () => {
        // From 30 to where that ends, at 80, and 32 more; the second one would do with less.
        expect(down(at(50, 200), [at(50, 30), at(50, 90)])).toBe(82);
        // One a little over the map's edge comes along, and those under what came are not left there for it.
        expect(down(at(50, 200), [at(50, -58), at(50, 50)])).toBe(170);
        // The controls: none under it, one beside it, and nothing at its head.
        expect(down(at(50, 200), [at(50, 81)])).toBeNull();
        expect(down(at(50, 200), [at(420, 30)])).toBeNull();
        expect(down(at(50, 200), [at(50, 30)], {head: null})).toBeNull();
    });

    it('brings its current card alone where others would come under that, or the card would leave', () => {
        // The first one is further over the map's edge than what came is tall, or over what is seen of it.
        expect(down(at(50, 200), [at(50, -90), at(50, 50)])).toBeNull();
        expect(down(at(50, 200), [at(50, -60), at(50, 50)], {from: 25})).toBeNull();
        // 82 more would have it under the map's foot.
        expect(down(at(50, 350), [at(50, 30)])).toBeNull();
        // The current one is under it, and comes out as ever: beside it, which is nearer.
        const covered = at(50, 60);
        const map = {view: {width: 600, height: 500}, obstacles: [over, foot], sight: {top: 0, bottom: 500}};
        const ever = stillAim(() => covered, covered)({x: 0, y: 0, zoom: 1}, map);
        expect(ever).not.toBeNull();
        expect(clearAim(() => covered, covered, [covered, at(50, -200)], over)({x: 0, y: 0, zoom: 1}, map)).toEqual(ever);
    });

    it('has its current card come from under that with its toolbar, and not for what was there before', () => {
        // As wide as a phone's map: there is no way round it.
        const [width, wide] = [364, {...over, width: 340}];
        const away = (top: number, others: Rect[], came: Rect | null): number | null => {
            const bare = at(50, top);
            const to = clearAim(() => ({...bare, y: top - 48, height: 88}), bare, [bare, ...others], came)({x: 0, y: 0, zoom: 1}, {
                view: {width, height: 500}, obstacles: [wide, foot], sight: {top: 0, bottom: 500}});
            return to && 250 - to.y;
        };
        // The card is clear of it at 90 and its toolbar, from 42, is not: 38 more.
        expect(away(90, [at(50, -200)], wide)).toBe(38);
        // And further where that is to have more room than it takes.
        expect(away(90, [at(50, -200)], {...wide, height: 44})).toBe(42);
        // With the first card of the map under it as well, both come.
        expect(away(90, [at(50, 30)], wide)).toBe(82);
        // The controls: one that is clear with its toolbar; and the same card under what is not new.
        expect(away(128, [], wide)).toBeNull();
        expect(away(90, [], null)).toBeNull();
    });
});

describe('a card that comes to the map', () => {
    const aim = jest.fn(() => ({x: 1000, y: 100}));
    const near: Rect[] = [{x: 20, y: 20, width: 200, height: 72}, {x: 300, y: 300, width: 200, height: 72}];

    it('has the whole in sight again where all of it was, and is else brought in by its own aim', async() => {
        render(<Canvas room={40} />);
        await settle();
        flow.fitView.mockClear();
        view = {x: 0, y: 0, zoom: 1};
        await act(async() => join(near, aim));
        expect([flow.fitView.mock.calls.length, aim.mock.calls.length]).toEqual([1, 0]);
        view = {x: -30, y: 0, zoom: 1};
        await act(async() => join(near, aim));
        expect([flow.fitView.mock.calls.length, aim.mock.calls.length]).toEqual([1, 1]);
    });
});

it('is told how far down what tells of one branch alone reaches, and not where that is beside the tools', () => {
    const canvas = document.createElement('div');
    canvas.innerHTML = '<div class="react-flow"></div>';
    expect(measureMap(canvas)?.line).toBeUndefined();
    const capsule = document.createElement('div');
    capsule.className = 'local-dimensions-hubv2-branchcapsule';
    capsule.getBoundingClientRect = () => at(12, map.top + 12, 260, 40);
    canvas.append(capsule);
    map.top = 100;
    expect(measureMap(canvas)?.line).toBe(52);
    capsule.dataset.place = 'corner';
    expect(measureMap(canvas)?.line).toBeUndefined();
});

describe('a map arranged in another way', () => {
    const OVER: Viewport = {x: -30, y: 12, zoom: 0.75};

    /**
     * A map in one shape that is given another.
     *
     * @param {object|null} left Where that was left, null for a shape it had not yet.
     * @returns {Promise} Resolves with what draws it again.
     */
    const reshaped = async(left: MapBack | null): Promise<ReturnType<typeof render>> => {
        shape = 'columns';
        const all = render(<Canvas room={40} />);
        await settle();
        expect(isWhole(view)).toBe(true);
        flow.fitView.mockClear();
        [shape, was] = ['board', left];
        board = {view: () => OVER, narrow: false, cards: 6};
        all.rerender(<Canvas room={40} />);
        await settle();
        return all;
    };

    it('goes to its first view there, and takes nothing for the whole that was one of the other shape', async() => {
        await reshaped(null);
        expect([view, flow.fitView.mock.calls.length, isWhole(FRAMED)]).toEqual([OVER, 0, false]);
    });

    it('owes that view as well while what is there is still read', async() => {
        const {rerender} = await reshaped(null);
        board = {view: () => ({...OVER, x: 5}), narrow: false, cards: 22};
        // Read by then: nothing was owed as it came.
        rerender(<Canvas room={40} />);
        await settle();
        expect(view).toEqual(OVER);
        shape = 'columns';
        board = null;
        rerender(<Canvas room={40} />);
        await settle();
        [shape, board] = ['board', {view: () => OVER, narrow: false, cards: 6}];
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        board = {view: () => ({...OVER, x: 5}), narrow: false, cards: 22};
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        expect(view.x).toBe(5);
    });

    it('stands where that shape was left, moved by the least that shows the current card', async() => {
        card = {x: 40, y: 40, width: 200, height: 72};
        await reshaped({view: {x: 0, y: 0, zoom: 1}, stood: null, follow: true});
        expect(view).toEqual({x: 0, y: 0, zoom: 1});
    });

    it('goes no further from there than it takes', async() => {
        card = {x: 40, y: 40, width: 200, height: 72};
        await reshaped({view: {x: -600, y: 0, zoom: 1}, stood: null, follow: true});
        // Sixteen pixels from the start edge.
        expect(view).toEqual({x: 16 - 40, y: 0, zoom: 1});
    });

    it('brings a card that was pressed as it went by, by the least, and nobody where none was', async() => {
        for (const [pressed, x] of [['c1', -600], ['c2', 16 - 40]] as [string, number][]) {
            card = {x: 40, y: 40, width: 200, height: 72};
            [board, was, stopkey] = [null, null, 'c1'];
            const all = await reshaped(null);
            [shape, was] = ['columns', {view: {x: -600, y: 0, zoom: 1}, stood: null, follow: false}];
            all.rerender(<Canvas room={40} />);
            stopkey = pressed;
            await settle();
            await settle();
            expect(view).toEqual({x, y: 0, zoom: 1});
            all.unmount();
        }
    });

    it('goes back to it from a map that had no card, wherever that was taken meanwhile, and rests nowhere on that', async() => {
        const {rerender} = await reshaped(null);
        expect([view, rests()]).toEqual([OVER, true]);
        // Where somebody had it: with no card there is nowhere to take it.
        const had = {...OVER, x: -77};
        [view, shape] = [had, null];
        rerender(<Canvas room={40} />);
        await settle();
        expect([view, rests()]).toEqual([had, false]);
        view = {x: 900, y: -250, zoom: 0.75};
        [shape, was] = ['board', {view: OVER, stood: null, follow: false}];
        rerender(<Canvas room={40} />);
        await settle();
        expect([view, rests()]).toEqual([OVER, true]);
    });

    it('stands exactly there where nothing else was made current, though what stands on that shape covers the card', async() => {
        const left = {x: 0, y: 0, zoom: 1};
        // The same card was in sight on the other shape, over a lower foot; one made current since is brought out from under it.
        for (const [follow, moves] of [[false, 0], [true, 1]] as [boolean, number][]) {
            [foot, board, was] = [40, null, null];
            const {rerender, unmount} = await reshaped(null);
            view = left;
            rerender(<Canvas room={40} dock={1} />);
            flow.setCenter.mockClear();
            [shape, was] = ['columns', {view: left, stood: null, follow}];
            rerender(<Canvas room={40} dock={1} />);
            foot = 140;
            rerender(<Canvas room={140} dock={1} />);
            await settle();
            await settle();
            expect([view, flow.setCenter.mock.calls.length]).toEqual([left, moves]);
            unmount();
        }
    });

    it('goes there in one way with the current card clear of what is told over it, and stays as that goes', async() => {
        const aim = jest.fn<ReturnType<Aim>, Parameters<Aim>>(({x, y, zoom}) =>
            ({x: (map.width / 2 - x) / zoom, y: (map.height / 2 - y - 60) / zoom}));
        clears = () => aim;
        const left = {x: -30, y: 12, zoom: 0.5};
        const {rerender} = await reshaped({view: left, stood: null, follow: false});
        expect([view, flow.setViewport.mock.calls.length]).toEqual([{...left, y: 72}, 1]);
        expect(aim.mock.lastCall?.[0]).toEqual(left);
        clears = () => null;
        rerender(<Canvas room={40} dock={1} />);
        await settle();
        expect([view.y, flow.setViewport.mock.calls.length]).toEqual([72, 1]);
        // The control: with nothing told it is exactly as it was left.
        [shape, was, board] = ['columns', {view: left, stood: null, follow: false}, null];
        rerender(<Canvas room={40} dock={1} />);
        await settle();
        expect(view).toEqual(left);
    });
});

it('of another arrangement shows the current card where nothing else is in sight any more where that was left', async() => {
    atOnce();
    card = {x: 40, y: 40, width: 200, height: 72};
    // Near what it was left over, and as far from it as where a branch was closed since.
    for (const [x, end] of [[620, -600], [40, 16 - 40]]) {
        [shape, board, was, boxes] = ['board', null, null, {c1: card, c2: {x, y: 40, width: 200, height: 72}}];
        const {rerender, unmount} = render(<Canvas room={40} />);
        await settle();
        [shape, was] = ['columns', {view: {x: -600, y: 0, zoom: 1}, stood: null, follow: false}];
        rerender(<Canvas room={40} />);
        await settle();
        expect(view).toEqual({x: end, y: 0, zoom: 1});
        unmount();
    }
});

describe('where somebody has the map', () => {
    beforeEach(atOnce);
    // The views it was told of while it was at rest: those that are kept.
    const kept: Viewport[] = [];
    beforeEach(() => {
        kept.length = 0;
        onView.mockImplementation((now: Viewport) => rests() && kept.push(now));
    });
    afterEach(() => onView.mockReset());
    const levels = (count: number, x: number): BoardFraming => ({view: () => ({x, y: 0, zoom: 0.75}), narrow: false, cards: count});

    it('is no first view that is still owed, but that one once all is read', async() => {
        // Another one once the page is laid out, a frame later.
        let turn = 10;
        const moving = (count: number): BoardFraming => ({...levels(count, 0), view: () => ({x: turn++, y: 0, zoom: 0.75})});
        board = moving(6);
        const {rerender} = render(<Canvas room={40} settled={false} />);
        await settle();
        board = moving(22);
        rerender(<Canvas room={40} settled={false} />);
        await settle();
        expect([turn > 12, rests(), kept]).toEqual([true, false, []]);
        board = levels(44, 3);
        rerender(<Canvas room={40} settled={true} />);
        await settle();
        expect([rests(), new Set(kept.map(({x}) => x))]).toEqual([true, new Set([3])]);
    });

    it('is where a hand left it, though more is still to come', async() => {
        board = levels(6, 1);
        render(<Canvas room={40} settled={false} />);
        await settle();
        expect(rests()).toBe(false);
        view = {x: 77, y: 0, zoom: 0.75};
        expect(rests()).toBe(true);
    });

    it('is none while the cards glide, and is told once they are there', async() => {
        glide = glideClock(flow);
        render(<Canvas room={40} />);
        await settle();
        kept.length = 0;
        const [from, to] = [{c1: {x: 0, y: 0}}, {c1: {x: 0, y: 300, width: 200, height: 72}}];
        act(() => glide?.start({from, to, before: () => ({c1: {...to.c1, y: 0}}), parentOf: () => null, moves: () => () => false,
            arrangement: false, glides: true, draw: () => undefined}));
        expect(rests()).toBe(false);
        act(() => glide?.finish());
        expect([rests(), kept.length]).toEqual([true, 1]);
    });

    it('is none of a shape that is drawn and was not framed yet, nor while it is put back, nor of a map that is gone', async() => {
        shape = 'columns';
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        rerender(<Canvas room={40} />);
        expect(asdrawn).toEqual([false, true]);
        shape = 'board';
        rerender(<Canvas room={40} />);
        expect(asdrawn.at(-1)).toBe(false);
        await settle();
        expect(rests()).toBe(true);
        restoring = true;
        expect(rests()).toBe(false);
        restoring = false;
        rerender(<Canvas room={40} drawn={false} />);
        expect([rests(), asdrawn.at(-1)]).toEqual([false, false]);
    });

    it('is being put back until somebody moves it', async() => {
        // Where it was left, or at a first view of its own.
        for (const left of [{view: {x: -120, y: 30, zoom: 0.9}, stood: null, follow: false}, null]) {
            [glide, restoring, back] = [glideClock(flow), true, left];
            const {unmount} = render(<Canvas room={40} />);
            await settle();
            const framed = view;
            expect(glide.still()).toBe(true);
            view = {...framed, x: -200};
            expect(glide.still()).toBe(false);
            [view, restoring] = [framed, false];
            expect(glide.still()).toBe(false);
            unmount();
        }
    });
});

describe('a foot that grows', () => {
    /**
     * Frame the map over a low foot, then make it grow.
     *
     * @param {object} given What else changes.
     * @returns {Promise} Resolves once done.
     */
    const grow = async(given: {shows?: unknown, dock?: number} = {}): Promise<void> => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        foot = 88;
        rerender(<Canvas room={88} {...given} />);
    };

    it('moves the current card out from under it, by the least and at the same zoom', async() => {
        await grow();
        // The card stood at 360 to 432 of 500; the legend now begins at 396, so it goes up 36.
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        expect(flow.setCenter).toHaveBeenCalledWith(300 - FRAMED.x, 250 - FRAMED.y + 36, expect.objectContaining({zoom: 1}));
    });

    it('moves nothing for a card it does not cover, or that is not drawn', async() => {
        card = {x: 40, y: 340, width: 200, height: 72};
        await grow();
        card = null;
        await grow();
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('leaves a card that was out of sight, or covered already, where the person left it', async() => {
        card = {x: 340, y: 900, width: 200, height: 72};
        await grow();
        card = {x: 340, y: 390, width: 200, height: 72};
        await grow();
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('is heard of though its height is the same: the dock raised it, or the legend came beside the toolbar', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        foot = 88;
        rerender(<Canvas room={40} dock={60} />);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        await settle();
        foot = 180;
        view = {...FRAMED, y: -16};
        rerender(<Canvas room={40} dock={60} shows="lens" />);
        expect(flow.setCenter).toHaveBeenCalledTimes(2);
    });
});

describe('a foot that grows while somebody has the map in their hand', () => {
    beforeEach(() => jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'queueMicrotask', 'nextTick']}));
    afterEach(() => jest.useRealTimers());

    /**
     * Frame the map over a low foot, take it, and make the foot grow.
     *
     * @param {Function} hold What takes the map.
     * @returns {Promise} Resolves once done.
     */
    const growUnder = async(hold: (map: HTMLElement) => void): Promise<void> => {
        render(<Canvas room={0} />).unmount();
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        hold(screen.getByTestId('canvas').firstElementChild as HTMLElement);
        foot = 88;
        rerender(<Canvas room={88} />);
        expect(flow.setCenter).not.toHaveBeenCalled();
    };
    const rest = (ms: number = 200): void => act(() => {
        jest.advanceTimersByTime(ms);
    });

    it('waits for the button to come up, wherever it does, and then uncovers the card', async() => {
        await growUnder((map) => fireEvent.pointerDown(map));
        rest(5000);
        expect(flow.setCenter).not.toHaveBeenCalled();
        fireEvent.pointerUp(window);
        rest();
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        expect(flow.setCenter).toHaveBeenCalledWith(300 - FRAMED.x, 250 - FRAMED.y + 36, expect.objectContaining({zoom: 1}));
    });

    it('waits for the wheel to rest, each turn of it anew', async() => {
        await growUnder((map) => fireEvent.wheel(map));
        rest(150);
        fireEvent.wheel(screen.getByTestId('canvas'));
        rest(150);
        expect(flow.setCenter).not.toHaveBeenCalled();
        rest(50);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        // Once, and not at the end of every later gesture.
        fireEvent.wheel(screen.getByTestId('canvas'));
        rest();
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    it('measures again then: a card taken out of sight is left there', async() => {
        await growUnder((map) => fireEvent.pointerDown(map));
        view = {...FRAMED, y: 900};
        fireEvent.pointerUp(window);
        rest();
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('forgets the hand with the map', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        fireEvent.pointerDown(screen.getByTestId('canvas'));
        rerender(<Canvas room={0} />);
        rerender(<Canvas room={40} />);
        await settle();
        foot = 88;
        rerender(<Canvas room={88} />);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });
});

describe('a map on its way to a view', () => {
    beforeEach(() => jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'queueMicrotask', 'nextTick']}));
    afterEach(() => jest.useRealTimers());
    const pass = (ms: number): Promise<void> => act(async() => {
        await jest.advanceTimersByTimeAsync(ms);
    });
    /**
     * Send the map to the card.
     *
     * @param {string} by How far it goes.
     * @returns {void}
     */
    const bring = (by: 'middle' | 'least' = 'least'): void => act(() => {
        go(cardAim(() => card, null, by)).catch(() => null);
    });

    it('gets there though the peek grows with what was selected, and what grew over the card is asked for then', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        act(() => place({...FRAMED, x: 0}));
        foot = 88;
        rerender(<Canvas room={40} dock={48} />);
        await pass(299);
        expect(flow.setCenter).not.toHaveBeenCalled();
        await pass(1);
        expect(been.at(-1)).toEqual({...FRAMED, x: 0});
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    it('stands where somebody has it only once it is there', async() => {
        render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        const kept: Viewport[] = [];
        onView.mockImplementation((now: Viewport) => rests() && kept.push(now));
        const end = {x: -300, y: 0, zoom: 1};
        act(() => place(end));
        await pass(100);
        expect([been.length > 3, rests(), kept]).toEqual([true, false, []]);
        await pass(300);
        expect([rests(), kept]).toEqual([true, [end]]);
        onView.mockReset();
    });

    it('is there when React Flow says so, however long a slow page takes, and not when the time for it is over', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        let there: (is: boolean) => void = () => undefined;
        flow.setViewport.mockImplementation(() => new Promise((resolve) => {
            there = resolve;
        }));
        act(() => place({...FRAMED, x: 0}));
        foot = 88;
        rerender(<Canvas room={88} />);
        await pass(5000);
        expect(flow.setCenter).not.toHaveBeenCalled();
        await act(async() => there(true));
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    /** What the page does of a message about a move: it draws it over the map's foot, and hears how tall that is a moment later. */
    type Page = {draws: () => void, hears: () => void};

    it.each([
        ['before the card is asked for', async({draws, hears}: Page) => {
            draws();
            hears();
            bring();
        }],
        ['with the landing, and is heard of after it', async({draws, hears}: Page) => {
            draws();
            bring();
            hears();
        }],
        ['with the landing, and is heard of half-way there', async({draws, hears}: Page) => {
            draws();
            bring();
            await pass(100);
            hears();
        }],
        ['half-way there', async({draws, hears}: Page) => {
            bring();
            await pass(100);
            draws();
            hears();
        }],
        ['once it is there', async({draws, hears}: Page) => {
            bring();
            await pass(400);
            draws();
            hears();
        }],
    ])('stands in one place after a landing, by the least and without turning back: the message comes %s', async(comes, land) => {
        // Its lower side at 472 of 500, over a foot that begins at 444 and at 396 with the message.
        card = {x: 340, y: 380, width: 200, height: 72};
        const needed = {...FRAMED, y: FRAMED.y - 76};
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        await land({
            draws: () => {
                foot = 88;
            },
            hears: () => rerender(<Canvas room={88} />),
        });
        await pass(1000);
        expect(view).toEqual(needed);
        const heights = been.map(({y}) => y);
        expect(heights).toEqual([...heights].sort((one, other) => other - one));
        expect(new Set(been.map(({x}) => x))).toEqual(new Set([FRAMED.x]));
        // The control: the middle, where a key brings a card that is hidden, is another place.
        view = {...FRAMED};
        bring('middle');
        await pass(1000);
        expect(view).toEqual({x: (600 - 200) / 2 - 340, y: (500 - 72) / 2 - 380, zoom: 1});
    });

    it('has its own way to a card ended by nothing that changes meanwhile either', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        glides();
        foot = 88;
        rerender(<Canvas room={88} />);
        await pass(100);
        foot = 120;
        rerender(<Canvas room={120} />);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        await pass(1000);
        expect(flow.setCenter).toHaveBeenCalledTimes(2);
        expect(view).toEqual({...FRAMED, y: FRAMED.y - 36 - 32});
    });

    it('is asked for a card as it will stand, and not as it passes by', async() => {
        render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        // Half-way there the card is in sight still; at the end it is over the map's head.
        act(() => place({...FRAMED, y: -500}));
        await pass(50);
        bring();
        await pass(1000);
        expect(view).toEqual({...FRAMED, y: 16 - 340});
        expect(been.length).toBeGreaterThan(10);
    });

    it.each([
        ['large', 2001, 'linear'],
        ['small', 200, undefined],
    ])('goes one way at a time on a %s map, each as such a map goes, and ends in one place', async(size, many, how) => {
        cards = many;
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        const told = jest.fn();
        const press = (at: number): Promise<void> => {
            card = {x: 340, y: 340 + 100 * at, width: 200, height: 72};
            act(() => {
                go(cardAim(() => card, null, 'middle')).then(told).catch(() => null);
            });
            return pass(30);
        };
        // An arrow held down a column: every other card is out of sight where the map will stand by then, and ends the way before.
        for (let at = 1; at <= 12; at++) {
            await press(at);
        }
        // The peek of the last one, which it covers, comes while the map is on its way there.
        foot = 150;
        rerender(<Canvas room={150} />);
        expect(flow.setCenter).not.toHaveBeenCalled();
        await pass(1000);
        const ways = [...flow.setViewport.mock.calls, ...flow.setCenter.mock.calls] as unknown[][];
        expect([flow.setViewport.mock.calls.length, flow.setCenter.mock.calls.length]).toEqual([6, 1]);
        expect(ways.map((way) => (way.at(-1) as {interpolate?: string}).interpolate)).toEqual(ways.map(() => how));
        const heights = been.map(({y}) => y);
        expect(heights).toEqual([...heights].sort((one, other) => other - one));
        expect(view).toEqual({x: -140, y: -1278, zoom: 1});
        expect(told).toHaveBeenCalledTimes(12);
        await pass(5000);
        expect([flow.setViewport.mock.calls.length, flow.setCenter.mock.calls.length]).toEqual([6, 1]);
    });

    it('has each step of the zoom whole, however fast the presses come, over the middle it had', async() => {
        render(<Canvas room={40} />);
        await settle();
        glides();
        view = {x: 100, y: 50, zoom: 1};
        const press = async(by: (zoom: number) => number): Promise<void> => {
            act(() => zoomed(by));
            await pass(50);
        };
        for (let at = 1; at <= 4; at++) {
            await press((zoom) => zoom / ZOOM_STEP);
        }
        await pass(1000);
        const far = 1 / ZOOM_STEP ** 4;
        expect(view.zoom).toBeCloseTo(far, 10);
        expect([view.x, view.y].map(Math.round)).toEqual([300 - 200 * far, 250 - 200 * far].map(Math.round));
        for (let at = 1; at <= 12; at++) {
            await press((zoom) => zoom / ZOOM_STEP);
        }
        await pass(1000);
        expect(view.zoom).toBe(ZOOM.min);
        for (let at = 1; at <= 14; at++) {
            await press((zoom) => zoom * ZOOM_STEP);
        }
        await pass(1000);
        expect(view.zoom).toBe(ZOOM.max);
        await press(() => 1);
        await pass(1000);
        expect(view.zoom).toBe(1);
    });

    it('goes over the whole tree to the end though it is sent on meanwhile, and from there by each', async() => {
        render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        const all = {x: -40, y: -600, zoom: 0.5};
        view = {x: 0, y: 0, zoom: 1};
        flow.fitView.mockImplementation(((options: {duration: number}) => flow.setViewport(all, options as never)) as never);
        act(() => refit());
        await pass(50);
        act(() => zoomed((zoom) => zoom / ZOOM_STEP));
        await pass(50);
        act(() => zoomed((zoom) => zoom / ZOOM_STEP));
        const told = jest.fn();
        act(() => {
            go(() => ({x: 10, y: 20})).then(told).catch(() => null);
        });
        await pass(199);
        expect([been.filter((stood) => stood === all).length, told.mock.calls.length]).toEqual([0, 0]);
        await pass(1000);
        expect(been).toContain(all);
        const zoom = 0.5 / ZOOM_STEP / ZOOM_STEP;
        expect(view).toEqual({x: 300 - 10 * zoom, y: 250 - 20 * zoom, zoom});
        expect(told).toHaveBeenCalledTimes(1);
        // One that is sent over the whole tree twice, and then on, is over it before that.
        act(() => refit());
        await pass(50);
        act(() => refit());
        act(() => zoomed((now) => now / ZOOM_STEP));
        await pass(1500);
        expect(view.zoom).toBe(0.5 / ZOOM_STEP);
    });

    it('sends nobody on once the map is gone on its way over the whole tree', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        glides();
        let over: (is: boolean) => void = () => undefined;
        flow.fitView.mockImplementationOnce(() => new Promise((resolve) => {
            over = resolve;
        }));
        act(() => refit());
        const told = jest.fn();
        act(() => {
            go(() => ({x: 0, y: 0})).then(told).catch(() => null);
        });
        // The next map is there by the time that way ends, and nobody asked for anything on it.
        rerender(<Canvas room={0} />);
        rerender(<Canvas room={40} />);
        await settle();
        await act(async() => over(true));
        await pass(1000);
        expect(told).toHaveBeenCalledTimes(1);
        expect(flow.setViewport).not.toHaveBeenCalled();
    });

    it('is asked from where it stands once a hand has stopped it', async() => {
        render(<Canvas room={40} />);
        await settle();
        const {stop} = glides();
        act(() => place({...FRAMED, y: -500}));
        await pass(50);
        await act(async() => stop());
        const stands = view;
        bring();
        await pass(1000);
        expect(view).toEqual(stands);
        expect(flow.setViewport).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['before its first view', 0, false],
        ['as its first view is to be framed again', 40, true],
        ['while the cards of its first view are measured', 40, false],
    ])('is taken from there by no first view: it is sent to a card %s', async(when, room, isMeasured) => {
        const {rerender} = render(<Canvas room={40} />);
        rerender(<Canvas room={0} />);
        await settle();
        flow.fitView.mockClear();
        const {been, stop} = glides();
        let measured = (): void => undefined;
        // React Flow frames once it has measured the cards, over whatever the map does then.
        flow.fitView.mockImplementationOnce(() => new Promise((resolve) => {
            measured = () => {
                stop();
                view = {...FRAMED};
                resolve(true);
            };
        }));
        rerender(<Canvas room={room} drawn />);
        if (isMeasured) {
            await act(async() => measured());
        }
        const framed = flow.fitView.mock.calls.length;
        expect(framed).toBe(room === 0 ? 0 : 1);
        act(() => place({...FRAMED, y: -500}));
        rerender(<Canvas room={40} />);
        // The frame of the second look comes before the map has moved.
        await settle();
        await pass(50);
        if (!isMeasured) {
            await act(async() => measured());
        }
        await settle();
        await pass(1000);
        expect(flow.fitView).toHaveBeenCalledTimes(framed);
        expect(been.at(-1)).toEqual({...FRAMED, y: -500});
        expect(view).toEqual({...FRAMED, y: -500});
    });

    it('goes with its map: the next one has its first view, and nobody waits for one that never came', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        flow.setViewport.mockImplementation(() => new Promise(() => undefined));
        act(() => place({...FRAMED, x: 0}));
        rerender(<Canvas room={0} />);
        flow.fitView.mockClear();
        flow.fitView.mockImplementationOnce(() => new Promise(() => undefined));
        rerender(<Canvas room={40} />);
        expect(flow.fitView).toHaveBeenCalledTimes(1);
        const told = jest.fn();
        act(() => {
            go(() => ({x: 0, y: 0})).then(told).catch(() => null);
        });
        await pass(1000);
        expect(told).not.toHaveBeenCalled();
        rerender(<Canvas room={0} />);
        await pass(0);
        expect(told).toHaveBeenCalledTimes(1);
    });

    it('tells when it is there, and at once where nothing has to move', async() => {
        render(<Canvas room={40} />);
        await settle();
        glides();
        const told = jest.fn();
        await act(async() => {
            go(() => null).then(() => told('stays')).catch(() => null);
        });
        expect(told.mock.calls).toEqual([['stays']]);
        act(() => {
            go(() => ({x: 0, y: 0})).then(() => told('there')).catch(() => null);
        });
        await pass(150);
        expect(told).toHaveBeenCalledTimes(1);
        await pass(100);
        expect(told).toHaveBeenCalledTimes(2);
    });
});

describe('a map that gets smaller or larger', () => {
    beforeEach(() => jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'queueMicrotask', 'nextTick']}));
    afterEach(() => {
        jest.useRealTimers();
        Object.defineProperty(window, 'innerHeight', {value: 768, configurable: true});
    });

    /**
     * Frame the map, let something happen, and give it another size.
     *
     * @param {object} next The size, and how far down the window it is.
     * @param {Function} meanwhile What happens before that.
     * @returns {Promise} Resolves once the size has rested.
     */
    const become = async(next: Partial<typeof map>, meanwhile: () => void = () => undefined): Promise<void> => {
        render(<Canvas room={40} />);
        await settle();
        meanwhile();
        map = {...map, ...next};
        resized();
        act(() => {
            jest.advanceTimersByTime(119);
        });
        expect(flow.setCenter).not.toHaveBeenCalled();
        act(() => {
            jest.advanceTimersByTime(1);
        });
    };

    it('waits for the size though something comes to its foot with it, as the peek does on a page made narrow', async() => {
        card = {x: 340, y: 100, width: 200, height: 72};
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        map = {...map, width: 420};
        // React Flow has not heard of the size yet, and would centre by the old one.
        rerender(<Canvas room={40} dock={116} />);
        expect(flow.setCenter).not.toHaveBeenCalled();
        resized();
        act(() => {
            jest.advanceTimersByTime(120);
        });
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    it('brings back a card that was in sight, by the least and at the same zoom, once the size rests', async() => {
        card = {x: 340, y: 100, width: 200, height: 72};
        await become({width: 420});
        // It stood at 350 to 550 of 600: 146 of it are out of a map of 420 with 16 round it.
        expect(flow.setCenter.mock.calls).toEqual([[210 - FRAMED.x + 146, 250 - FRAMED.y, expect.objectContaining({zoom: 1})]]);
        expect(flow.fitView).toHaveBeenCalledTimes(2);
    });

    it('leaves one that somebody had moved out of sight, and one that is in it still', async() => {
        card = {x: 640, y: 100, width: 200, height: 72};
        await become({width: 420});
        card = {x: 40, y: 100, width: 200, height: 72};
        await become({width: 420});
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('leaves one that the page was scrolled away from, whatever changes under it', async() => {
        // The control is a page that stands where it did.
        card = {x: 40, y: 100, width: 200, height: 72};
        await become({height: 180});
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
        flow.setCenter.mockClear();
        map = {width: 600, height: 500, top: 0};
        await become({height: 480}, () => {
            map = {...map, top: -150};
        });
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('brings back one that the window\'s own height took, as when a phone is turned', async() => {
        card = {x: 40, y: 340, width: 200, height: 72};
        await become({}, () => Object.defineProperty(window, 'innerHeight', {value: 390, configurable: true}));
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    it('waits for whoever has the map in their hand', async() => {
        card = {x: 340, y: 100, width: 200, height: 72};
        await become({width: 420}, () => fireEvent.pointerDown(screen.getByTestId('canvas')));
        expect(flow.setCenter).not.toHaveBeenCalled();
        fireEvent.pointerUp(window);
        act(() => {
            jest.advanceTimersByTime(200);
        });
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });
});

describe('a map that comes back', () => {
    const stood = {x: -120, y: 30, zoom: 0.9};

    it('stands where it was left, and is not framed over it', async() => {
        back = {view: stood, stood: null, follow: false};
        render(<Canvas room={40} />);
        await settle();
        expect([flow.setViewport.mock.calls, flow.fitView.mock.calls.length]).toEqual([[[stood]], 0]);
        expect(onView).toHaveBeenLastCalledWith(stood);
    });

    it('brings what became current since into sight, by the least', async() => {
        card = {x: 700, y: 100, width: 200, height: 72};
        back = {view: stood, stood: null, follow: true};
        render(<Canvas room={40} />);
        await settle();
        // At 510 to 690 of 600: 106 to the left, with 16 round it.
        const [[next]] = flow.setViewport.mock.calls;
        expect([Math.round(next.x), Math.round(next.y), next.zoom]).toEqual([-226, 30, 0.9]);
    });

    describe('smaller than it was', () => {
        // The map of a desk, 600 wide, and the narrow page's, 364.
        const desk: MapMeasure = {view: {width: 600, height: 500}, obstacles: [], sight: {top: 0, bottom: 768}};
        /**
         * Draw the narrow map where the desk's was left, the same card being current.
         *
         * @returns {Promise} Resolves to where it stands.
         */
        const drawn = async(): Promise<Viewport> => {
            map = {width: 364, height: 500, top: 0};
            back = {view: {x: 0, y: 0, zoom: 1}, stood: desk, follow: false};
            render(<Canvas room={40} />);
            await settle();
            return flow.setViewport.mock.lastCall?.[0] as Viewport;
        };

        it('brings back, by the least, the current card that was in sight there and is not here', async() => {
            card = {x: 380, y: 100, width: 200, height: 72};
            // It would end at 580: 232 further than a map of 364 has room for, with 16 round it.
            expect(await drawn()).toEqual({x: -232, y: 0, zoom: 1});
        });

        it('leaves one that somebody had moved out of sight there, and one that is in sight here', async() => {
            card = {x: 640, y: 100, width: 200, height: 72};
            expect(await drawn()).toEqual({x: 0, y: 0, zoom: 1});
            card = {x: 40, y: 100, width: 200, height: 72};
            expect(await drawn()).toEqual({x: 0, y: 0, zoom: 1});
        });
    });

    it('was as large as it was when it went, which is told once and as it goes', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        expect(onStands).not.toHaveBeenCalled();
        rerender(<Canvas room={0} />);
        expect(onStands.mock.calls.map(([{view: {width, height}}]) => [width, height])).toEqual([[600, 500]]);
    });
});

describe('the way back to the whole tree', () => {
    it('is framed over the foot as it stands now', async() => {
        render(<Canvas room={40} />);
        await settle();
        flow.fitView.mockClear();
        foot = 144;
        refit();
        expect(bottoms()).toEqual(['176px']);
    });

    it('counts the relations\' lines as they are drawn now, in the width the map has', async() => {
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', {configurable: true, get: () => 600});
        render(<Canvas room={40} />);
        await settle();
        flow.fitView.mockClear();
        refit();
        await act(async() => undefined);
        beside = {cards: 532, over: 100, rtl: false};
        refit();
        delete (HTMLElement.prototype as {clientWidth?: number}).clientWidth;
        expect(flow.fitView.mock.calls.map((call) => (call as unknown as [{padding: {right: string}}])[0].padding.right))
            .toEqual(['32px', '97px']);
    });

    it.each([[false, {right: '64px', left: '16px'}], [true, {right: '16px', left: '64px'}]])(
        'keeps a narrow map\'s margin and gives the lines their side of it (right to left: %s)', async(rtl, sides) => {
            Object.defineProperty(HTMLElement.prototype, 'clientWidth', {configurable: true, get: () => 374});
            jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'queueMicrotask', 'nextTick']});
            opening = {top: {x: 300, y: 100, width: 232, height: 72}, current: null};
            beside = {cards: 532, over: 100, rtl};
            render(<Canvas room={40} />);
            await settle();
            await act(async() => {
                refit();
                jest.advanceTimersByTime(350);
            });
            jest.useRealTimers();
            delete (HTMLElement.prototype as {clientWidth?: number}).clientWidth;
            expect((flow.fitView.mock.lastCall as unknown as [{padding: object}])[0].padding)
                .toEqual({...sides, top: '40px', bottom: '56px'});
        });
});

describe('the map of a narrow workspace', () => {
    // A column that begins at 300, 100 down, and nothing current in it.
    const COLUMN: Opening = {top: {x: 300, y: 100, width: 232, height: 72}, current: null};
    const over = {x: -236, y: -36, zoom: 1};
    beforeEach(() => {
        jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'queueMicrotask', 'nextTick']});
        opening = COLUMN;
    });
    afterEach(() => jest.useRealTimers());
    const pass = async(ms: number): Promise<void> => act(async() => {
        jest.advanceTimersByTime(ms);
    });

    it('opens over one column, again a frame later, and never over the whole tree', async() => {
        render(<Canvas room={40} />);
        await settle();
        expect(flow.setViewport.mock.calls.map(([next]) => next)).toEqual([over, over]);
        expect([flow.fitView.mock.calls.length, onView.mock.lastCall]).toEqual([0, [over]]);
    });

    it('knows that it came back to the whole, in another arrangement or drawn again, unless it was moved for a card', async() => {
        const left = {view: {...over, x: -10, zoom: 0.4}, stood: null, follow: false, whole: true};
        [shape, back] = ['columns', left];
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        expect([view, isWhole(view)]).toEqual([left.view, true]);
        // The same button leads from there to the column at the first press.
        refit();
        await pass(350);
        expect([view, flow.fitView.mock.calls.length]).toEqual([over, 0]);
        for (const [next, whole] of [[{...left, whole: false}, false], [left, true], [{...left, follow: true}, false]] as const) {
            [shape, was, card] = [shape === 'board' ? 'columns' : 'board', next, {x: 3000, y: 340, width: 200, height: 72}];
            rerender(<Canvas room={40} />);
            await pass(350);
            expect(isWhole(view)).toBe(whole);
        }
        // Nor is it framed anew for the foot of another arrangement.
        expect(flow.fitView).not.toHaveBeenCalled();
    });

    it('is not taken from under a hand by that frame', async() => {
        render(<Canvas room={40} />);
        await act(async() => undefined);
        view = {...over, x: -100};
        await settle();
        expect(flow.setViewport).toHaveBeenCalledTimes(1);
    });

    it('goes to the whole tree, with room for the toolbar that leaves its card, and knows that it is there', async() => {
        reserve = 60;
        render(<Canvas room={40} />);
        await settle();
        expect(isWhole(view)).toBe(false);
        refit();
        await pass(350);
        expect(bottoms()).toEqual(['116px']);
        expect([isWhole(view), isWhole({...view, x: view.x + 1})]).toEqual([true, false]);
        refit();
        await pass(350);
        expect([view, isWhole(view)]).toEqual([over, false]);
    });

    it('stays over the whole tree as its foot grows: framed again over a taller one, and moved for no card', async() => {
        reserve = 60;
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        refit();
        await pass(350);
        foot = 88;
        rerender(<Canvas room={88} />);
        await pass(0);
        expect([flow.fitView.mock.calls.length, flow.setCenter.mock.calls.length]).toEqual([1, 0]);
        reserve = 0;
        foot = 140;
        rerender(<Canvas room={140} />);
        await pass(0);
        expect(bottoms()).toEqual(['116px', '156px']);
        expect(flow.setCenter).not.toHaveBeenCalled();
    });

    it('uncovers a card whose toolbar was out of sight already, and leaves one that was too', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        view = {...FRAMED};
        // With its toolbar it began over the map's top.
        [card, bare] = [{x: 340, y: -60, width: 200, height: 472}, {x: 340, y: 340, width: 200, height: 72}];
        foot = 88;
        rerender(<Canvas room={88} />);
        expect(flow.setCenter.mock.calls).toEqual([[300 - FRAMED.x, 250 - FRAMED.y + 36, expect.objectContaining({zoom: 1})]]);
        bare = {...bare, y: 390};
        foot = 140;
        rerender(<Canvas room={140} />);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });

    it('ends a step of the zoom though the toolbar comes to its foot on the way', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        view = {...FRAMED};
        rerender(<Canvas room={40} shows="moved" />);
        glides();
        flow.setViewport.mockClear();
        zoomed((zoom) => zoom);
        expect(flow.setViewport).not.toHaveBeenCalled();
        zoomed((zoom) => zoom / ZOOM_STEP);
        foot = 88;
        rerender(<Canvas room={88} shows="moved" />);
        await pass(149);
        expect(flow.setCenter).not.toHaveBeenCalled();
        await pass(1);
        expect(view.zoom).toBe(1 / ZOOM_STEP);
        expect(flow.setCenter).toHaveBeenCalledTimes(1);
    });
});

describe('what covers the map\'s foot', () => {
    it('is at most half the map, and nothing without one', () => {
        const canvas = document.createElement('div');
        expect(coveredFoot(null)).toBe(0);
        expect(coveredFoot(canvas)).toBe(0);
        const box = document.createElement('div');
        box.className = 'local-dimensions-hubv2-mapfoot';
        canvas.append(box);
        expect(coveredFoot(canvas)).toBe(40);
        foot = 400;
        expect(coveredFoot(canvas)).toBe(250);
        // A few cards are seen in what is left, as long as one fits there.
        expect(coveredFoot(canvas, true)).toBe(500 - 104);
        foot = 300;
        expect(coveredFoot(canvas, true)).toBe(300);
    });

    it('is looked for where a component writes it', () => {
        expect(OVERLAYS.split(', ')).toEqual(
            ['.local-dimensions-hubv2-colheads', '.local-dimensions-hubv2-capsule--map', '.local-dimensions-hubv2-branchcapsule',
                '.local-dimensions-hubv2-fartools', '.local-dimensions-hubv2-maptools', '.local-dimensions-hubv2-mapnote',
                '.local-dimensions-hubv2-legend', '.react-flow__minimap',
                '.local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast', '.local-dimensions-hubv2-linetools']);
    });
});

describe('what the page shows of the map', () => {
    /**
     * Measure the map with the window ending somewhere down it.
     *
     * @param {number} end Where the window ends, in pixels.
     * @returns {object} The map's size and what of it is seen.
     */
    const viewTo = (end: number): unknown => {
        Object.defineProperty(window, 'innerHeight', {value: end, configurable: true});
        const canvas = document.createElement('div');
        canvas.innerHTML = '<div class="react-flow"></div>';
        return measureMap(canvas)?.view;
    };
    afterEach(() => Object.defineProperty(window, 'innerHeight', {value: 768, configurable: true}));

    it('ends at the window\'s end, under which a card is out of sight', () => {
        expect(viewTo(900)).toEqual({width: 600, height: 500, from: 0, to: 500});
        expect(viewTo(320)).toEqual({width: 600, height: 500, from: 0, to: 320});
    });

    it('is what the page shows wherever a card fits in it, as in a low window', () => {
        expect(viewTo(104)).toEqual({width: 600, height: 500, from: 0, to: 104});
    });

    it('is the whole map where the page hardly shows it: it will be scrolled to', () => {
        expect(viewTo(100)).toEqual({width: 600, height: 500, from: 0, to: 500});
    });
});

describe('showing the map for what is asked by a key', () => {
    afterEach(() => {
        window.innerHeight = 768;
    });

    /**
     * How far the page scrolls for a map of 500 pixels in a window of 768.
     *
     * @param {number} top Where the map begins.
     * @param {boolean} narrow Whether the panes stand one under the other.
     * @param {HTMLElement} inside What it stands in.
     * @returns {number} The distance.
     */
    const scrolled = (top: number, narrow: boolean, inside?: HTMLElement): number => {
        const scrollBy = jest.fn();
        window.scrollBy = scrollBy;
        const canvas = document.createElement('div');
        canvas.getBoundingClientRect = () => at(0, top, 600, 500);
        inside?.append(canvas);
        showMap(canvas, narrow);
        return scrollBy.mock.calls.reduce((sum, [{top: by}]) => sum + by, 0);
    };

    it('scrolls to one under the window\'s end, and to a part of one where nothing stands beside it', () => {
        expect([scrolled(800, true), scrolled(400, true), scrolled(200, true)]).toEqual([532, 132, 0]);
    });

    it.each([['stays at the page\'s head', 'sticky', 350], ['goes with the page, as in a low window', 'static', 393]])(
        'scrolls to one right under a bar that %s', (says, position, far) => {
            window.innerHeight = 500;
            const workspace = document.createElement('div');
            workspace.className = 'local-dimensions-hubv2-layout';
            workspace.innerHTML = `<div class="local-dimensions-hubv2-bar-stacked" style="position: ${position}; top: -50px">
                </div>`;
            const bar = workspace.firstElementChild as HTMLElement;
            Object.defineProperty(bar, 'offsetHeight', {value: 93});
            // In its place still, over the map: by that the map would begin where the page can be seen already.
            bar.getBoundingClientRect = () => at(0, 300, 390, 93);
            expect(scrolled(393, true, workspace)).toBe(far);
        });

    it('leaves one beside the tree alone, unless the page hardly shows it', () => {
        expect([scrolled(400, false), scrolled(700, false)]).toEqual([0, 432]);
    });
});

it('goes straight to where it is led on a large map, whose every card a flight would have made', async() => {
    const {rerender} = render(<Canvas room={40} />);
    await settle();
    const way = (): unknown => {
        flow.setViewport.mockClear();
        act(() => place({x: 0, y: -90000, zoom: 1}));
        return (flow.setViewport.mock.calls as unknown as [Viewport, {interpolate?: string}][])[0][1].interpolate;
    };
    expect(way()).toBeUndefined();
    cards = 2001;
    rerender(<Canvas room={40} />);
    expect(way()).toBe('linear');
    // The way to the whole of it too.
    flow.fitView.mockClear();
    act(() => refit());
    expect((flow.fitView.mock.calls as unknown as [{interpolate?: string}][])[0][0].interpolate).toBe('linear');
});

describe('a map whose cards glide', () => {
    let time = 0;
    /** Have the cards go to other places, as the map does once it is drawn with them (useglide.ts). */
    const setOut = (arrangement = true): void => glide?.start({
        from: {c1: {x: 0, y: 0}}, before: () => ({c1: {x: 0, y: 0, width: 232, height: 72}}), to: {c1: {x: 0, y: 400}},
        parentOf: () => null, moves: () => () => false, arrangement, glides: true, draw: () => undefined,
    });
    /** Let frames go by until all of it is over. */
    const next = (): Promise<void> => {
        time += 16;
        return act(async() => frames.splice(0).forEach((frame) => frame()));
    };
    const toEnd = async(): Promise<void> => {
        for (let count = 0; count < 60 && frames.length > 0; count++) {
            await next();
        }
    };
    const WHOLE = {x: 32, y: 56, zoom: 1};

    beforeEach(() => {
        time = 1000;
        window.matchMedia = (() => ({matches: false})) as unknown as typeof window.matchMedia;
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(() => frame(time)));
        glide = glideClock(flow as unknown as ReactFlowInstance);
        // As wide as the map between its margins, and as tall.
        boxes = {c1: {x: 0, y: 0, width: 536, height: 72}, c2: {x: 0, y: 300, width: 536, height: 72}};
        shape = 'columns';
    });

    it('goes to the first view of another arrangement with them, over the places they are going to', async() => {
        const {rerender} = render(<Canvas room={40} />);
        await settle();
        flow.fitView.mockClear();
        shape = 'board';
        setOut();
        rerender(<Canvas room={40} />);
        // React Flow would frame them where they are, and by another clock.
        await toEnd();
        expect([flow.fitView.mock.calls.length, view]).toEqual([0, WHOLE]);
        expect(flow.setViewport.mock.calls.every((call) => (call as unknown[])[1] === undefined)).toBe(true);
        expect(onView).toHaveBeenLastCalledWith(WHOLE);
        expect(isWhole(WHOLE)).toBe(true);
    });

    it('goes back to where the arrangement was left, or to the current card where they are closed on the way there', async() => {
        for (const [closes, end] of [[false, {x: -2000, y: 0, zoom: 1}], [true, {x: 16 - 40, y: 0, zoom: 1}]] as const) {
            const all = {c1: {x: 40, y: 40, width: 200, height: 72}, c2: {x: 2100, y: 40, width: 200, height: 72}};
            [card, shape, was, boxes] = [all.c1, 'board', null, all];
            const {rerender, unmount} = render(<Canvas room={40} />);
            await settle();
            [shape, was] = ['columns', {view: {x: -2000, y: 0, zoom: 1}, stood: null, follow: false}];
            setOut();
            rerender(<Canvas room={40} />);
            await next();
            boxes = closes ? {c1: all.c1} : all;
            setOut(false);
            await toEnd();
            expect(view).toEqual(end);
            unmount();
        }
    });

    it('goes on by their clock with a way it was on already', async() => {
        render(<Canvas room={40} />);
        await settle();
        const {been} = glides();
        jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'queueMicrotask', 'nextTick']});
        place({x: -300, y: -200, zoom: 1});
        await act(async() => jest.advanceTimersByTime(100));
        expect(been.at(-1)?.x).toBeGreaterThan(-300);
        jest.useRealTimers();
        setOut();
        await toEnd();
        expect(view).toEqual({x: -300, y: -200, zoom: 1});
    });

    describe('once a hand has left it over empty ground', () => {
        const FAR = {x: -5000, y: 0, zoom: 1};
        // The second is the nearest from there, 2,000 beyond the first.
        const two = {c1: {x: 0, y: 40, width: 200, height: 72}, c2: {x: 2000, y: 40, width: 200, height: 72}};
        const change = async(at: Viewport): Promise<Viewport> => {
            view = at;
            setOut(false);
            await toEnd();
            return view;
        };
        beforeEach(() => {
            boxes = two;
        });

        it('has the nearest card in sight after the next change, by the least, and stays where there is one', async() => {
            render(<Canvas room={40} />);
            await settle();
            expect(await change(FAR)).toEqual({x: 16 - 2000, y: 0, zoom: 1});
            expect(await change({...FAR, x: 700})).toEqual({x: 600 - 16 - 200, y: 0, zoom: 1});
            expect(await change({x: 0, y: 900, zoom: 1})).toEqual({x: 16, y: 500 - 16 - 112, zoom: 1});
            // Enough of one to be found.
            expect(await change({...FAR, x: -2150})).toEqual({...FAR, x: -2150});
        });

        it('stays there under that hand, while it is put back, or while it is owed a view', async() => {
            const {unmount} = render(<Canvas room={40} />);
            await settle();
            restoring = true;
            expect(await change({...FAR, x: -6000})).toEqual({...FAR, x: -6000});
            restoring = false;
            fireEvent.pointerDown(document.querySelector('.react-flow') as Element, {buttons: 1});
            expect(await change(FAR)).toEqual(FAR);
            fireEvent.pointerUp(window);
            unmount();
            // A view of its own over nothing, as of a board whose cards are on their way.
            board = {view: () => FAR, narrow: false, cards: 1};
            const owed = render(<Canvas room={40} settled={false} />);
            await settle();
            expect(await change(FAR)).toEqual(FAR);
            board = {...board, view: () => ({...FAR, x: -4000}), cards: 2};
            owed.rerender(<Canvas room={40} settled={true} />);
            await settle();
            expect(await change(FAR)).not.toEqual(FAR);
        });

        it('leaves a first view that is to be framed once more, a frame later, to that', async() => {
            const opens = jest.fn(() => FAR);
            board = {view: opens, narrow: false, cards: 1};
            render(<Canvas room={40} />);
            await act(async() => undefined);
            setOut(false);
            await toEnd();
            expect(opens).toHaveBeenCalledTimes(2);
        });

        it('has it once the hand that stopped the view on the way is off the map, and not for a pan alone', async() => {
            render(<Canvas room={40} />);
            await settle();
            jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'queueMicrotask', 'nextTick']});
            const letGo = (): Promise<void> => act(async() => {
                jest.advanceTimersByTime(200);
            });
            const map = document.querySelector('.react-flow') as Element;
            setOut(true);
            glide?.take({to: {x: 0, y: 0, zoom: 1}, again: null, time: 300}).catch(() => null);
            await next();
            fireEvent.wheel(map);
            glide?.hand(null);
            view = FAR;
            await toEnd();
            expect(view).toEqual(FAR);
            await letGo();
            expect(view).toEqual({x: 16 - 2000, y: 0, zoom: 1});
            fireEvent.wheel(map);
            view = FAR;
            await letGo();
            expect(view).toEqual(FAR);
            jest.useRealTimers();
        });

        it('takes no other arrangement anywhere before its own view, where the cards are there at once', async() => {
            const {rerender} = render(<Canvas room={40} />);
            await settle();
            [shape, view] = ['board', FAR];
            flow.setViewport.mockClear();
            // As the map is drawn with them, before it is framed (useglide.ts).
            ondraw = () => glide?.start({from: {}, before: () => ({}), to: {}, parentOf: () => null, moves: () => () => false,
                arrangement: true, glides: false, draw: () => undefined});
            rerender(<Canvas room={40} />);
            await settle();
            expect([flow.setViewport.mock.calls.length, view]).toEqual([0, FRAMED]);
        });

        it('is somebody\'s who is on a way', async() => {
            render(<Canvas room={40} />);
            await settle();
            flow.setViewport.mockImplementation(() => new Promise(() => undefined));
            place({x: 0, y: -50, zoom: 1});
            await act(async() => undefined);
            flow.setViewport.mockClear();
            view = FAR;
            // By no clock of the cards: where they do not glide nobody asks for the way.
            glide?.start({from: {}, before: () => ({}), to: {}, parentOf: () => null, moves: () => () => false,
                arrangement: false, glides: false, draw: () => undefined});
            await toEnd();
            expect(flow.setViewport).not.toHaveBeenCalled();
        });
    });

    it('is asked from where it will stand then, for a step of the zoom', async() => {
        render(<Canvas room={40} />);
        await settle();
        setOut();
        glide?.take({to: {x: -100, y: -50, zoom: 0.5}, again: null, time: 300}).catch(() => null);
        zoomed((zoom) => zoom * 2);
        await toEnd();
        expect(view).toEqual({x: -500, y: -350, zoom: 1});
    });

    it('holds nothing while its first view is owed, and says what is seen of it over its foot', async() => {
        const {rerender} = render(<Canvas room={40} settled={false} />);
        await settle();
        const held = jest.fn();
        glide?.follow(null);
        const follow = jest.spyOn(glide as Glide, 'follow').mockImplementation(held);
        document.body.replaceChildren();
        const second = render(<Canvas room={40} settled={false} />);
        await settle();
        const host = held.mock.calls.at(-1)?.[0];
        expect([host.owes(), host.still(), host.current()]).toEqual([true, false, 'c1']);
        second.rerender(<Canvas room={40} settled={true} shows="ready" />);
        await settle();
        expect(host.owes()).toBe(false);
        view = {x: -100, y: 50, zoom: 0.5};
        // 500 of the screen, less the foot of 40 and how far it stands off the edge.
        expect(host.sight()).toEqual({x: 200, y: -100, width: 1200, height: 888});
        follow.mockRestore();
        rerender(<Canvas room={0} />);
    });
});
