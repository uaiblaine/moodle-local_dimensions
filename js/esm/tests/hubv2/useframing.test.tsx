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
 * least move that uncovers the current card when the foot grows.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import type {ReactFlowInstance} from '../../vendor/xyflow/xyflow.js';
import type {Rect, Viewport} from '../../src/hubv2/keynav';
import {OVERLAYS, coveredFoot, measureMap, showMap, useFraming} from '../../src/hubv2/useframing';

const FRAMED: Viewport = {x: 10, y: 20, zoom: 1};
// A map of 600 by 500, with a foot of `foot` pixels whose legend covers its end half; the current card, near its foot.
let foot = 40;
let view: Viewport;
let card: Rect | null;
let beside: {cards: number, over: number, rtl: boolean};
let frames: (() => void)[];
let refit: () => void;
const flow = {
    fitView: jest.fn(async() => {
        view = {...FRAMED};
        return true;
    }),
    setCenter: jest.fn(async() => true),
    getViewport: () => view,
    getZoom: () => view.zoom,
};
const onView = jest.fn();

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
 * @param {object} props How tall the foot is, what it shows and whether that is drawn as it will be.
 * @returns {ReactNode} The map.
 */
const Canvas = ({room, dock = 0, shows = null, settled = true}: {room: number, dock?: number, shows?: unknown, settled?: boolean}):
    ReactNode => {
    const canvas = useRef<HTMLDivElement>(null);
    refit = useFraming({flow: flow as unknown as ReactFlowInstance, canvas, foot: room, dock, shows, settled,
        current: () => card, beside: () => beside, onView});
    return room === 0 ? null : (
        <div ref={canvas} data-testid="canvas">
            <div className="react-flow" />
            <div className="local-dimensions-hubv2-mapfoot"><div className="local-dimensions-hubv2-legend" /></div>
        </div>
    );
};

/** Let the framing end: its promise, then its frame. */
const settle = async(): Promise<void> => {
    await act(async() => undefined);
    await act(async() => frames.splice(0).forEach((frame) => frame()));
};

const bottoms = (): unknown[] => flow.fitView.mock.calls.map((call) =>
    (call as unknown as [{padding: {bottom: string}}])[0].padding.bottom);

beforeEach(() => {
    foot = 40;
    view = {x: 0, y: 0, zoom: 1};
    card = {x: 340, y: 340, width: 200, height: 72};
    beside = {cards: 532, over: 0, rtl: false};
    frames = [];
    jest.clearAllMocks();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(() => frame(0)));
    const rects: Record<string, () => DOMRect> = {
        'local-dimensions-hubv2-mapfoot': () => at(16, 484 - foot, 568, foot),
        'local-dimensions-hubv2-legend': () => at(300, 484 - foot, 284, foot),
    };
    const measure = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');
    measure.mockImplementation(() => {
        const {className} = measure.mock.contexts.at(-1) as HTMLElement;
        return rects[className]?.() ?? at(0, 0, 600, 500);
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
        beside = {cards: 532, over: 100, rtl: false};
        refit();
        delete (HTMLElement.prototype as {clientWidth?: number}).clientWidth;
        expect(flow.fitView.mock.calls.map((call) => (call as unknown as [{padding: {right: string}}])[0].padding.right))
            .toEqual(['32px', '97px']);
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
    });

    it('is looked for where a component writes it', () => {
        expect(OVERLAYS.split(', ')).toEqual(
            ['.local-dimensions-hubv2-colheads', '.local-dimensions-hubv2-maptools',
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

    it('is the whole map where the page hardly shows it: it will be scrolled to', () => {
        expect(viewTo(100)).toEqual({width: 600, height: 500, from: 0, to: 500});
    });
});

describe('showing the map for what is asked by a key', () => {
    /**
     * How far the page scrolls for a map of 500 pixels in a window of 768.
     *
     * @param {number} top Where the map begins.
     * @param {boolean} narrow Whether the panes stand one under the other.
     * @returns {number} The distance.
     */
    const scrolled = (top: number, narrow: boolean): number => {
        const scrollBy = jest.fn();
        window.scrollBy = scrollBy;
        const canvas = document.createElement('div');
        canvas.getBoundingClientRect = () => at(0, top, 600, 500);
        showMap(canvas, narrow);
        return scrollBy.mock.calls.reduce((sum, [{top: by}]) => sum + by, 0);
    };

    it('scrolls to one under the window\'s end, and to a part of one where nothing stands beside it', () => {
        expect([scrolled(800, true), scrolled(400, true), scrolled(200, true)]).toEqual([532, 132, 0]);
    });

    it('leaves one beside the tree alone, unless the page hardly shows it', () => {
        expect([scrolled(400, false), scrolled(700, false)]).toEqual([0, 432]);
    });
});
