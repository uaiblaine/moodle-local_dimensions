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
 * Tests for the line drawn from one card to another, by the presses, the mode and the one request as the workspace wires them: what
 * is stored after it is let go of on a card, on nothing, off the map, on the card it began on or given up, and who is chosen then.
 *
 * jsdom has no layout: the cards stand where the map's own numbers have them, and what is under the pointer is told by a list.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import {EDGE_WAIT} from '../../src/hubv2/connector';
import ConnectorLayer from '../../src/hubv2/ConnectorLayer';
import {CARD, itemOf} from '../../src/hubv2/graph';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {useConnector} from '../../src/hubv2/useconnector';
import {useLinkMode} from '../../src/hubv2/uselinkmode';
import type {Link, LinkHost} from '../../src/hubv2/uselinkmode';
import {useLinkPress} from '../../src/hubv2/uselinkpress';

const labels = Object.fromEntries(KEYS.map((key) => [key, key])) as unknown as Labels;
// The structure's card, three of a column and one far off, at half their size, 100 px from the window's corner.
const PLACES: Record<string, {x: number, y: number}> = {
    f: {x: -300, y: 0}, c1: {x: 0, y: 0}, c2: {x: 0, y: 100}, c3: {x: 0, y: 200}, 'm-0': {x: 0, y: 300}, c9: {x: 2000, y: 0},
};
const ZOOM = 0.5;
const write = jest.fn();
const selected = jest.fn();
const said = jest.fn();
const moved = jest.fn();
let link: Link;
/** Who may, and what the page knows of who is related. */
const at = {may: true, known: '1-3'};
let turn: (drawn: boolean) => void;

/**
 * Where a card's middle is in the window, or a place beside it.
 *
 * @param {string} key The card.
 * @param {number} beside How far off its end side, in pixels of the screen; in its middle when not said.
 * @returns {object} The point.
 */
const on = (key: string, beside?: number): {x: number, y: number} => ({
    x: 400 + (PLACES[key].x + (beside === undefined ? CARD.width / 2 : CARD.width)) * ZOOM + (beside ?? 0),
    y: 100 + (PLACES[key].y + CARD.height / 2) * ZOOM,
});

/**
 * A map with its cards, a tool that stands on it, and the line.
 *
 * @param {object} props Whether the map is drawn.
 * @returns {object} The map.
 */
const Stage = ({drawn = true}: {drawn?: boolean}) => {
    const canvas = useRef<HTMLDivElement>(null);
    const host = useRef<LinkHost | null>(null);
    link = useLinkMode(labels, host);
    host.current = {
        facts: () => ({may: at.may, moving: () => false, related: (a, b) => [a, b].sort().join('-') === at.known}),
        nameOf: (id) => `C${id}`, way: () => 'draw', pane: () => 'map', say: said, afterwards: (task) => task(),
        clear: () => '', start: () => undefined, select: (id) => selected(id), write: (a, b) => write(`${a}-${b}`),
        open: (a, b) => {
            write(`line ${a}-${b}`);
            return true;
        },
        release: () => undefined,
    };
    const connector = useConnector(canvas, link.searching === 'line', {
        positions: () => PLACES, itemOf, read: () => ({x: 300, y: 0, zoom: ZOOM}), move: moved, rtl: false,
        verdict: link.verdict, draw: link.draw, drop: link.drop, giveUp: link.giveUp, close: link.closed, drawn,
    });
    useLinkPress(canvas, drawn && link.mode !== null, {
        item: '.react-flow__node', idOf: ({dataset}) => itemOf(dataset.id ?? ''), press: (id) => link.press(id, 'map'),
        round: connector.round, line: connector.line,
    });
    return !drawn ? null : (
        <div ref={canvas} data-testid="canvas">
            <div className="react-flow"><div className="react-flow__renderer" data-testid="ground">
                {Object.keys(PLACES).map((key) => <div key={key} data-id={key} className="react-flow__node" tabIndex={-1} />)}
            </div></div>
            <div data-testid="tool" />
            {connector.from === null ? null : (
                <ConnectorLayer labels={labels} aim={connector.aim} rests={link.searching === 'line'} layerRef={connector.layer}
                    place={connector.place} subscribe={() => () => undefined} positions={PLACES}>
                    {() => <i data-testid="search" />}
                </ConnectorLayer>
            )}
        </div>
    );
};

const {getBoundingClientRect} = Element.prototype;
/** What is under the pointer, when that is no card and no ground. */
let over: string | null = null;
let clock = 0;

/**
 * Send what a browser does of a mouse.
 *
 * @param {string} type `down`, `move` or `up`.
 * @param {object} point Where.
 * @param {number} takes How long after the event before it, in milliseconds.
 * @returns {void}
 */
const send = (type: string, point: {x: number, y: number}, takes: number = 100): void => act(() => {
    clock += takes;
    const under = document.elementFromPoint(point.x, point.y) as Element;
    const event = Object.assign(new MouseEvent(`pointer${type}`, {bubbles: true, cancelable: true, clientX: point.x,
        clientY: point.y, button: 0}), {pointerId: 1, pointerType: 'mouse'});
    Object.defineProperty(event, 'timeStamp', {value: clock});
    under.dispatchEvent(event);
});
/**
 * Press a card and drag from it.
 *
 * @param {object} from Where it is pressed.
 * @param {Array} way Where the pointer goes then.
 * @returns {void}
 */
const drag = (from: {x: number, y: number}, ...way: {x: number, y: number}[]): void => {
    send('down', from);
    way.forEach((point) => send('move', point));
};
const line = (): string | null => screen.queryByText(/./, {selector: '[data-region="link-line"] div'})?.textContent
    ?? (document.querySelector('[data-region="link-line"]') ? '' : null);
const GROUND = {x: 700, y: 400};

beforeEach(() => {
    [write, selected, said, moved].forEach((mock) => mock.mockClear());
    Object.assign(at, {may: true, known: '1-3'});
    over = null;
    const boxOf = (element: Element): DOMRect => {
        const place = PLACES[(element as HTMLElement).dataset?.id ?? ''];
        const [left, top, width, height] = place
            ? [400 + place.x * ZOOM, 100 + place.y * ZOOM, CARD.width * ZOOM, CARD.height * ZOOM] : [100, 100, 900, 500];
        return {left, top, width, height, right: left + width, bottom: top + height} as DOMRect;
    };
    Element.prototype.getBoundingClientRect = function() {
        return boxOf(this as Element);
    };
    document.elementFromPoint = (x, y) => {
        if (over !== null) {
            return screen.getByTestId(over);
        }
        const card = [...document.querySelectorAll('.react-flow__node')].find((element) => {
            // The stylesheet has the ground beside a card belong to it, as the workspace counts it.
            const [box, round] = [boxOf(element), 8 * ZOOM];
            return x >= box.left - round && x <= box.right + round && y >= box.top - round && y <= box.bottom + round;
        });
        return card ?? screen.getByTestId('ground');
    };
    const {rerender} = render(<Stage />);
    turn = (drawn) => rerender(<Stage drawn={drawn} />);
    act(() => link.begin());
    said.mockClear();
});

afterEach(() => {
    jest.restoreAllMocks();
    Element.prototype.getBoundingClientRect = getBoundingClientRect;
});

describe('let go of', () => {
    it.each<[string, {x: number, y: number}, {x: number, y: number}]>([
        ['from the card to another', on('c1'), on('c2')], ['from the dot on its side', on('c1', 3), on('c2')],
        ['on the dot of the other', on('c1'), on('c2', 3)],
    ])('relates the two, %s, and selects the first', (name, from, to) => {
        drag(from, to);
        expect([line(), link.first(), write.mock.calls]).toEqual(['hubv2_aim_relate', 1, []]);
        send('up', to);
        expect([line(), link.first(), write.mock.calls, selected.mock.calls]).toEqual([null, null, [['1-2']], [[1]]]);
    });

    it('on one related already opens their line', () => {
        drag(on('c1'), on('c3'));
        expect(line()).toBe('hubv2_relate_already');
        send('up', on('c3'));
        expect([write.mock.calls, link.first()]).toEqual([[['line 1-3']], 1]);
    });

    it('on the structure relates nobody, says why, and gives back who was chosen before', () => {
        act(() => {
            link.press(3, 'map');
        });
        drag(on('c1'), on('f'));
        expect(line()).toBe('hubv2_relate_structure');
        send('up', on('f'));
        expect([write.mock.calls, link.first(), said.mock.calls.at(-1)]).toEqual([[], 3, ['hubv2_relate_structure']]);
    });

    it.each<[string, string]>([['off the map', 'canvas'], ['on what stands on the map, over a card', 'tool']])(
        '%s is given up', (name, what) => {
            act(() => {
                link.press(3, 'map');
            });
            drag(on('c1'), GROUND);
            over = what;
            send('move', on('c2'));
            expect(line()).toBe('');
            send('up', on('c2'));
            expect([write.mock.calls, link.first(), link.searching, line()]).toEqual([[], 3, null, null]);
        });

    it.each<[string, {x: number, y: number}]>([['the ground', GROUND], ['what loads more', on('m-0')]])(
        'on %s opens the search, and stays drawn until that is closed', (name, where) => {
            act(() => {
                link.press(3, 'map');
            });
            drag(on('c1'), where);
            expect(line()).toBe('hubv2_aim_search');
            send('up', where);
            expect([link.searching, link.first(), line(), screen.queryByTestId('search') !== null]).toEqual(['line', 1, '', true]);
            act(() => link.closed());
            expect([link.searching, link.first(), line(), write.mock.calls]).toEqual([null, 3, null, []]);
        });
});

it('takes its search with it as the map goes, and gives back who was chosen before', () => {
    act(() => {
        link.press(3, 'map');
    });
    drag(on('c1'), GROUND);
    send('up', GROUND);
    expect([link.searching, link.first()]).toEqual(['line', 1]);
    act(() => turn(false));
    expect([link.searching, link.first(), link.on()]).toEqual([null, 3, true]);
    // The search of the button is none of its own.
    act(() => link.search());
    expect(link.searching).toBe('button');
});

describe('given up', () => {
    const escape = (): boolean => {
        const event = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true});
        act(() => {
            document.body.dispatchEvent(event);
        });
        return event.defaultPrevented;
    };

    it('with Escape relates nobody as the button comes up, where the same line let go of does', () => {
        act(() => {
            link.press(3, 'map');
        });
        drag(on('c1'), on('c2'));
        expect(escape()).toBe(true);
        expect([line(), link.first()]).toEqual([null, 3]);
        send('up', on('c2'));
        expect([write.mock.calls, link.first(), link.on()]).toEqual([[], 3, true]);
        // The control.
        drag(on('c1'), on('c2'));
        send('up', on('c2'));
        expect(write.mock.calls).toEqual([['1-2']]);
    });

    it('as the map goes, with the button still down', () => {
        drag(on('c1'), on('c2'));
        act(() => link.end());
        expect(line()).toBeNull();
        send('up', on('c2'));
        expect(write).not.toHaveBeenCalled();
    });
});

describe('a press that comes back', () => {
    it('to the card it began on is a press on it, with who was chosen before', () => {
        act(() => {
            link.press(3, 'map');
        });
        drag(on('c2'), GROUND, on('c2'));
        expect(line()).toBe('');
        send('up', on('c2'));
        expect([write.mock.calls, link.first(), line()]).toEqual([[['3-2']], null, null]);
    });

    it.each([
        ['its middle', on('c2')], ['its dot', on('c2', 3)],
    ])('never left it draws no line, however it trembled, from %s', (name, from) => {
        const {x, y} = from;
        drag(from, {x, y: y + 12}, {x: x - 9, y: y + 6});
        expect([line(), link.first()]).toEqual([null, null]);
        send('up', {x, y: y + 6});
        expect(link.first()).toBe(2);
    });

    it('off it before 200 ms have passed is a press on it, and opens no search', () => {
        send('down', on('c2'));
        send('move', GROUND, 60);
        send('up', GROUND, 60);
        expect([link.first(), link.searching, line(), write.mock.calls]).toEqual([2, null, null, []]);
    });
});

it('is drawn from no card that cannot be the first', () => {
    drag(on('f'), on('c2'));
    expect([line(), said.mock.calls]).toEqual([null, [['hubv2_relate_structure']]]);
    send('up', on('c2'));
    expect(write).not.toHaveBeenCalled();
});

it('of a reader relates nobody, where a manager\'s does', () => {
    at.may = false;
    drag(on('c1'), on('c2'));
    send('up', on('c2'));
    expect([write.mock.calls, line()]).toEqual([[], null]);
    at.may = true;
    act(() => link.begin());
    drag(on('c1'), on('c2'));
    send('up', on('c2'));
    expect(write.mock.calls).toEqual([['1-2']]);
});

it('moves the map once the pointer stays near an edge of it, and no more once it is let go of', async() => {
    const frames: FrameRequestCallback[] = [];
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
    const frame = (time: number): void => act(() => frames.splice(0).forEach((run) => run(time)));
    drag(on('c1'), {x: 999, y: 300});
    const start = performance.now();
    // A card there stays where it is for whoever comes to let go on it.
    frame(start + 16);
    frame(start + 16 + EDGE_WAIT - 1);
    expect(moved).not.toHaveBeenCalled();
    frame(start + 16 + EDGE_WAIT);
    expect(moved).toHaveBeenCalledTimes(1);
    expect(moved.mock.calls[0][0].x).toBeLessThan(300);
    // Away from it and back, it is counted anew.
    send('move', {x: 500, y: 300});
    frame(start + 700);
    send('move', {x: 999, y: 300});
    frame(start + 716);
    expect(moved).toHaveBeenCalledTimes(1);
    frame(start + 716 + EDGE_WAIT);
    expect(moved).toHaveBeenCalledTimes(2);
    send('up', {x: 999, y: 300});
    frame(start + 2000);
    expect(moved).toHaveBeenCalledTimes(2);
});
