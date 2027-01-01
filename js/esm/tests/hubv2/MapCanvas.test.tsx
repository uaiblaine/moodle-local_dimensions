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
 * A map of thousands, of which only the cards in sight are in the page: what the keyboard does there. The library is a stand-in
 * that makes a card by the library's own rule (getNodesInside() of @xyflow/system): it was never told of its lines' ends, or is in
 * sight, or is dragged. hub_workspace_contract_test.php looks for that rule in the file that ships. As the library does, it is told
 * whether to choose at once and of the cards one drawing later, and knows where the lines end of a card it has made.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render} from '@testing-library/react';
import {useMemo, useRef} from 'react';
import type {ReactNode} from 'react';
import type {ReactFlowProps} from '../../vendor/xyflow/xyflow.js';
import {REACH, withinReach} from '../../src/hubv2/gestures';
import {FRAMEWORK_ID, buildGraph} from '../../src/hubv2/graph';
import type {CanvasEdge, CanvasNode} from '../../src/hubv2/graph';
import {keyAction, navOrder, panTarget} from '../../src/hubv2/keynav';
import type {CardStep} from '../../src/hubv2/cardstep';
import Dialog from '../../src/hubv2/Dialog';
import MapCanvas from '../../src/hubv2/MapCanvas';
import {MANY} from '../../src/hubv2/mapsize';
import {CanvasContext} from '../../src/hubv2/Nodes';
import type {CanvasActions} from '../../src/hubv2/Nodes';
import type {Crowd} from '../../src/hubv2/relationlines';
import {glideClock} from '../../src/hubv2/useglide';
import type {Glide} from '../../src/hubv2/useglide';
import {useRoving} from '../../src/hubv2/roving';
import type {Roving} from '../../src/hubv2/roving';
import {ROOT, createTree} from '../../src/hubv2/tree';
import type {Framework, StructureNode} from '../../src/hubv2/types';

const mockReact = jest.requireActual('react');

const VIEW = {width: 1000, height: 600};
// Where the library's map stands, and what it was drawn with last.
let mockView = {x: 0, y: 0, zoom: 1};
let mockLast: ReactFlowProps<CanvasNode, CanvasEdge>;
// Every card that was ever made.
const mockMade = new Set<string>();
// Whether what is on the cards is drawn too.
let mockWhole = false;

jest.mock('../../vendor/xyflow/xyflow.js', () => ({
    Position: {}, BackgroundVariant: {}, Background: () => null, Handle: () => null, NodeToolbar: () => null,
    EdgeLabelRenderer: ({children}: {children?: ReactNode}) => <>{children}</>,
    ReactFlow: (props: ReactFlowProps<CanvasNode, CanvasEdge>) => {
        mockLast = props;
        const {x, y, zoom} = mockView;
        const [held, setHeld] = mockReact.useState(props.nodes);
        const known = mockReact.useRef(new Set());
        mockReact.useEffect(() => setHeld(props.nodes), [props.nodes]);
        const made = (held as CanvasNode[]).filter(({id, position, width = 0, height = 0, handles, dragging}) =>
            !props.onlyRenderVisibleElements || !(handles || known.current.has(id)) || dragging
            || (position.x * zoom + x < 1000 && (position.x + width) * zoom + x > 0
                && position.y * zoom + y < 600 && (position.y + height) * zoom + y > 0));
        mockReact.useEffect(() => made.forEach(({id}) => {
            known.current.add(id);
            mockMade.add(id);
        }));
        return (
            <div className="react-flow">
                {made.map(({id, type, data, ariaLabel, domAttributes}) => {
                    const Card = props.nodeTypes?.[type as string] as unknown as (props: {data: unknown}) => ReactNode;
                    return (
                        <div key={id} className="react-flow__node" data-id={id} aria-label={ariaLabel} {...domAttributes}>
                            {mockWhole ? <Card data={data} /> : null}
                        </div>
                    );
                })}
                {props.children}
            </div>
        );
    },
}));

/** What the test holds of the map. */
let stop: Roving;
let redraw: (count?: number) => void;
const reported = jest.fn();
let crowd: Crowd | null = null;
// What the zoom leaves of a card, and whether a dialogue is open over the map.
let step: CardStep;
let layer: boolean;
const lost = jest.fn();
const labels = new Proxy({}, {get: (words, key) => String(key)}) as CanvasActions['labels'];

/**
 * A dialogue over the map.
 *
 * @returns {ReactNode} It.
 */
const Layer = (): ReactNode => {
    const title = useRef<HTMLHeadingElement>(null);
    return (
        <Dialog labelledby="t" className="box" initialFocus={title} returnTo="opener" onClose={jest.fn()} onLostFocus={lost}>
            <h2 id="t" ref={title} tabIndex={-1}>Commands</h2>
        </Dialog>
    );
};

/**
 * A flat structure on its map, with the keys of the workspace.
 *
 * @param {object} props How many competencies it has, which is selected, and how often it was drawn.
 * @returns {ReactNode} It.
 */
const Map = ({count, selected}: {count: number, selected: number | null}): ReactNode => {
    const canvas = useRef<HTMLDivElement>(null);
    const tree = useMemo(() => createTree({total: count, items: Array.from({length: count}, (nothing, index) =>
        ({id: index + 1, parentid: ROOT, shortname: `C${index + 1}`, idnumber: 'N', haschildren: true}) as StructureNode)}),
    [count]);
    const graph = useMemo(() => buildGraph({tree, framework: {id: 1, shortname: 'F'} as Framework, selected, related: [],
        labels: {roledescription: '', more: () => ({state: 'more', line: '', action: '', name: ''})}}), [tree, selected]);
    const order = useMemo(() => navOrder(tree), [tree]);
    stop = useRoving({
        order, tree, selected, container: canvas, item: '.react-flow__node', keyOf: (element) => element.dataset.id,
        find: (key) => canvas.current?.querySelector<HTMLElement>(`[data-id="${key}"]`) ?? null,
        beforeFocus: (key, pan) => {
            const target = pan ? panTarget(graph.boxes[key], mockView, VIEW, []) : null;
            if (target) {
                mockView = {x: VIEW.width / 2 - target.x, y: VIEW.height / 2 - target.y, zoom: 1};
            }
            return true;
        },
    });
    return (
        <>
            <button type="button">Before</button>
            <div ref={canvas} onFocus={stop.onFocus} onBlur={stop.onBlur} onKeyDown={(event) => {
                const action = keyAction(order, stop.activeRef.current, event);
                if (action?.type === 'focus') {
                    stop.focusKey(action.key);
                }
            }}>
                <CanvasContext.Provider value={{labels, rtl: false, step, coarse: true, multiselect: true,
                    hover: () => undefined, toggle: () => undefined, pick: () => undefined} as unknown as CanvasActions}>
                    <MapCanvas name="F" aria={{}} rtl={false} step={step} canvas={canvas} graph={graph} glide={glide}
                        stop={stop.active}
                        current={selected} menu={null} first={null} linking={false} standing={false} read={() => mockView}
                        publish={() => undefined} onNodesChange={reported}
                        lines={{lines: [], edges: [], crowd, open: null, hears: mockHears}} />
                </CanvasContext.Provider>
            </div>
            {layer ? <Layer /> : null}
        </>
    );
};

let frames: FrameRequestCallback[] = [];

// What the cards glide by, over the map's own view.
let glide: Glide;
const mockHears = jest.fn(() => true);
const mockMarks = jest.fn();
jest.mock('../../src/hubv2/LineMarks', () => ({'__esModule': true, 'default': (props: unknown) => {
    mockMarks(props);
    return null;
}}));

/**
 * Draw one.
 *
 * @param {number} count How many competencies it has.
 * @param {number|null} selected Which is selected.
 * @returns {void}
 */
const draw = (count: number, selected: number | null = null): void => {
    const {rerender} = render(<Map count={count} selected={selected} />);
    redraw = (now = count) => rerender(<Map count={now} selected={selected} />);
};

/**
 * Bring a finger, or a mouse, to something or lift it.
 *
 * @param {string} name The event.
 * @param {Element|Window|null} target Where.
 * @param {string} pointerType What points.
 * @param {number} pointerId Which finger.
 * @returns {void}
 */
const touch = (name: string, target: Element | Window | null, pointerType = 'touch', pointerId = 4): void => {
    act(() => {
        target?.dispatchEvent(Object.assign(new MouseEvent(name, {bubbles: true}), {pointerType, pointerId}));
    });
};

/**
 * Let the map be drawn as it stands now, and a frame go by.
 *
 * @returns {void}
 */
const pass = (): void => {
    act(() => redraw());
    act(() => frames.splice(0).forEach((frame) => frame(0)));
};

/**
 * Move the map away by hand.
 *
 * @param {number} y Where to.
 * @returns {void}
 */
const pan = (y: number): void => {
    mockView = {x: 0, y, zoom: 1};
    pass();
};

/**
 * Press a key where the focus is.
 *
 * @param {string} key The key.
 * @returns {void}
 */
const press = (key: string): void => {
    fireEvent.keyDown(document.activeElement as Element, {key});
    pass();
};

const drawn = (): string[] => [...document.querySelectorAll<HTMLElement>('.react-flow__node')].map(({dataset}) => dataset.id ?? '');
const card = (key: string): HTMLElement | null => document.querySelector(`[data-id="${key}"]`);
const at = (): string | undefined => (document.activeElement as HTMLElement).dataset.id;
const stops = (): (string | undefined)[] =>
    [...document.querySelectorAll<HTMLElement>('[tabindex="0"]')].map(({dataset}) => dataset.id);

beforeEach(() => {
    [frames, crowd, step, layer, mockWhole] = [[], null, 'whole', false, false];
    lost.mockClear();
    mockMade.clear();
    mockView = {x: 0, y: 0, zoom: 1};
    glide = glideClock({
        getViewport: () => mockView,
        setViewport: async(next) => {
            mockView = next;
            return true;
        },
    });
    reported.mockClear();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
});
afterEach(() => jest.restoreAllMocks());

describe('of a map of thousands', () => {
    it('only the cards in sight are made', () => {
        draw(2000);
        // Six in a view of 600 pixels, and the structure's, which stands beside their middle: it is the Tab stop.
        expect(drawn()).toEqual([FRAMEWORK_ID, 'c1', 'c2', 'c3', 'c4', 'c5', 'c6']);
    });

    it('makes none of them for the drawing in which few are left, and all of the few after it', () => {
        draw(2000);
        const made = mockMade.size;
        redraw(9);
        redraw(9);
        // The structure's stands beside their middle now; three are out of sight, and there all the same.
        expect([made, drawn().length, mockMade.size]).toEqual([7, 10, 10]);
        // And none more than what is in sight the other way round.
        redraw(2000);
        expect(mockMade.size).toBeLessThan(20);
    });

    it('keeps the focus on a card that the map was moved away from, and goes on from there by a key', () => {
        draw(2000);
        act(() => stop.focusKey('c3'));
        pan(-50000);
        expect(drawn()).toContain('c3');
        expect(at()).toBe('c3');
        press('ArrowDown');
        expect([at(), mockView.y > -1000]).toEqual(['c4', true]);
    });

    it('keeps the one Tab stop in the page, wherever the map stands', () => {
        draw(2000, 9);
        pan(-50000);
        expect(stops()).toEqual(['c9']);
        act(() => document.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
        expect(at()).toBe('c9');
    });

    it('reaches the last by End, which was never made', () => {
        draw(2000);
        act(() => stop.focusKey('c3'));
        press('End');
        pass();
        expect(at()).toBe('c2000');
        expect(drawn()).not.toContain('c3');
    });

    it('walks on by twenty-five presses of the same key', () => {
        draw(2000);
        act(() => stop.focusKey('c3'));
        for (let count = 0; count < 25; count++) {
            press('ArrowDown');
        }
        expect(at()).toBe('c28');
        expect(stops()).toEqual(['c28']);
    });

    it('hears a key that is held while the card it goes to is not made yet', () => {
        draw(2000);
        act(() => stop.focusKey('c3'));
        // The first press leads out of what is in sight, and the map is drawn there before the card is.
        fireEvent.keyDown(document.activeElement as Element, {key: 'End'});
        act(() => redraw());
        expect(at()).toBe('c3');
        press('ArrowUp');
        pass();
        expect(at()).toBe('c1999');
        expect(drawn()).not.toContain('c3');
    });

    it('keeps the card a finger came down on until it is lifted, and not that of a mouse', () => {
        draw(2000);
        touch('pointerdown', card('c5'));
        pan(-50000);
        expect(drawn()).toContain('c5');
        touch('pointerup', window);
        pass();
        expect(drawn()).not.toContain('c5');
        pan(0);
        touch('pointerdown', card('c5'), 'mouse');
        pan(-50000);
        expect(drawn()).not.toContain('c5');
    });

    it('lets go of the card of a touch that the browser took for itself', () => {
        draw(2000);
        touch('pointerdown', card('c5'));
        pan(-50000);
        expect(drawn()).toContain('c5');
        touch('pointercancel', window);
        pass();
        expect(drawn()).not.toContain('c5');
    });

    it('is entered at the card it is told, which has not had the focus and is not the current one', () => {
        draw(2000, 9);
        act(() => stop.standAt('c7'));
        pan(-50000);
        expect(stops()).toEqual(['c7']);
    });

    it('gives the focus back from a dialogue to the card that had it, and not to the current one', () => {
        draw(2000, 9);
        act(() => stop.focusKey('c3'));
        pan(-50000);
        const had = card('c3');
        layer = true;
        pass();
        expect(document.activeElement).toHaveTextContent('Commands');
        // The Tab stop is the current one's meanwhile.
        expect(stops()).toEqual(['c9']);
        expect(card('c3')).toBe(had);
        layer = false;
        pass();
        expect([at(), lost.mock.calls]).toEqual(['c3', []]);
        press('ArrowDown');
        expect(at()).toBe('c4');
    });

    it('keeps the current one, whose toolbar it carries, and lets it go with the selection', () => {
        draw(2000, 9);
        act(() => stop.focusKey('c1500'));
        pass();
        expect(drawn()).toContain('c9');
    });
});

describe('of a map of two hundred cards', () => {
    it('every one is made, and nothing is passed that has the library choose', () => {
        draw(MANY - 1);
        pan(-50000);
        expect(drawn()).toHaveLength(MANY);
        expect(mockLast.onlyRenderVisibleElements).toBe(false);
        expect(mockLast.nodes.some((node) => node.handles || node.measured)).toBe(false);
    });

    it('those that something goes on from stay in the page as one more makes it a large one', () => {
        draw(MANY - 1, 9);
        act(() => stop.focusKey('c3'));
        touch('pointerdown', card('c5'));
        pan(-50000);
        const [had, under] = [card('c3'), card('c5')];
        act(() => redraw(MANY));
        expect([at(), card('c3'), card('c5')]).toEqual(['c3', had, under]);
        expect(drawn()).toEqual(['c3', 'c5', 'c9']);
        fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowDown'});
        act(() => redraw(MANY));
        act(() => frames.splice(0).forEach((frame) => frame(0)));
        expect(at()).toBe('c4');
    });
});

describe('a finger on what a smaller zoom takes off a card', () => {
    it.each([
        ['the line under its name', '.local-dimensions-hubv2-card-sub'],
        ['the button that opens it', '.local-dimensions-hubv2-open'],
    ])('goes on being heard by %s until it is lifted, and that goes then', (name, part) => {
        mockWhole = true;
        draw(9);
        const [under, other] = ['c5', 'c6'].map((key) => card(key)?.querySelector(part));
        touch('pointerdown', under as Element);
        step = 'names';
        pass();
        expect([under?.isConnected, other?.isConnected]).toEqual([true, false]);
        // A second one on the same card finds it as it is, and it stays so for the one that is left.
        touch('pointerdown', card('c5'), 'touch', 7);
        touch('pointerup', window);
        pass();
        expect(under?.isConnected).toBe(true);
        touch('pointerup', window, 'touch', 7);
        expect(under?.isConnected).toBe(false);
    });
});

it('hands back the sizes the library measured, and tells the workspace what was reported', () => {
    draw(3);
    const changes = {getByType: (type: string) => (type === 'dimensions'
        ? [{id: 'c2', type, dimensions: {width: 232, height: 72}}, {id: 'c3', type}] : [])};
    act(() => mockLast.onNodesChange?.(changes as never));
    expect(mockLast.nodes.map(({measured}) => measured)).toEqual([undefined, undefined, {width: 232, height: 72}, undefined]);
    expect(reported).toHaveBeenCalledWith(changes);
});

it('pans only past the five pixels a hand that means to stay still may go: a press on a card or a line until then', () => {
    draw(3);
    // By default the library pans from the first pixel, and no click comes after that.
    expect(mockLast.paneDragThreshold).toBe(REACH);
    expect(withinReach({x: 0, y: 0}, {x: REACH, y: 0})).toBe(true);
    expect(withinReach({x: 0, y: 0}, {x: REACH + 1, y: 0})).toBe(false);
});

it('draws a crowd of lines where there is one', () => {
    draw(3);
    expect(document.querySelector('[data-region="line-crowd"]')).toBeNull();
    crowd = {drawn: 'M0,0', away: ''};
    pass();
    expect(document.querySelector('[data-region="line-crowd"] path')).toHaveAttribute('d', 'M0,0');
});

describe('while the cards glide', () => {
    /** Let a frame go by. */
    const tick = (at: number): void => act(() => frames.splice(0).forEach((frame) => frame(at)));

    beforeEach(() => {
        window.matchMedia = (() => ({matches: false})) as unknown as typeof window.matchMedia;
    });

    it('what is drawn at their last places waits, and no line is there to be pointed at', () => {
        draw(3);
        const may = (): boolean => (mockMarks.mock.lastCall?.[0] as {may: () => boolean}).may();
        expect([mockLast.className, may()]).toEqual([undefined, true]);
        act(() => redraw(5));
        expect([mockLast.className, may()]).toEqual(['local-dimensions-hubv2-map--glides', false]);
        tick(1000);
        tick(1100);
        expect(may()).toBe(false);
        tick(2000);
        expect([mockLast.className, may()]).toEqual([undefined, true]);
    });

    it('what is on a card is drawn no more for another place of it', () => {
        draw(3);
        const Card = mockLast.nodeTypes?.competency as unknown as {compare: (one: object, other: object) => boolean};
        const card = {id: 'c1', data: {}, selected: false, positionAbsoluteX: 0};
        expect(Card.compare(card, {...card, positionAbsoluteX: 90})).toBe(true);
        expect(Card.compare(card, {...card, data: {}})).toBe(false);
        expect(Card.compare(card, {...card, selected: true})).toBe(false);
    });

    it('hands the library the same cards when it measures again what it measured', () => {
        draw(3);
        const measure = (height: number): void => act(() => mockLast.onNodesChange?.({
            getByType: () => [{id: 'c1', dimensions: {width: 232, height}}],
        } as never));
        measure(72);
        const before = mockLast;
        expect(before.nodes.find(({id}) => id === 'c1')?.measured).toEqual({width: 232, height: 72});
        // Not so much as drawn again for it: every card would be gone through for nothing each time it measures.
        measure(48);
        expect(mockLast).toBe(before);
    });
});
