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
 * Tests for the rectangle of picking by area as the pointer draws it: what reaches the map and what does not, what a press that did
 * not travel is, what gives the rectangle up, and where the tool is offered.
 *
 * jsdom has no layout and drops what a pointer event carries: the map has a box here, and the events are mouse events of the
 * pointer's types.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef} from 'react';
import AreaLayer from '../../src/hubv2/AreaLayer';
import {useArea} from '../../src/hubv2/usearea';
import type {Area, AreaHost} from '../../src/hubv2/usearea';
import {boxesAt} from './boxes';

let area: Area;
let may: boolean;
let fine: boolean;
const pick = jest.fn();
const lands = jest.fn();
/** What the map hears: the press it pans by, and the click it selects by. */
const [pans, clicks] = [jest.fn(), jest.fn()];
const host: AreaHost = {may: () => may, boxes: () => boxesAt({c1: {x: 0, y: 0}, c2: {x: 0, y: 100}}),
    viewport: () => ({x: 0, y: 0, zoom: 1}), pick, lands};

/**
 * The map with a card, its button, and the pane.
 *
 * @param {object} props Whether the map is drawn, and how it is arranged.
 * @returns {object} The map.
 */
const Map = ({drawn = true, laid = 'columns'}: {drawn?: boolean, laid?: string}) => {
    const box = useRef<HTMLDivElement>(null);
    area = useArea(box, drawn, {...host, laid});
    return drawn ? (
        <div ref={box}>
            <div className="react-flow">
                <div className="react-flow__renderer" onMouseDown={pans} onClick={clicks}>
                    <div data-testid="pane">pane</div>
                    <div className="react-flow__node" data-id="c1" tabIndex={-1}>card<button type="button">open</button></div>
                </div>
            </div>
            {area.touched === null ? null : <AreaLayer layerRef={area.layer} place={area.place} count={area.touched.length} />}
        </div>
    ) : null;
};

/**
 * Send what a browser does of a pointer: the pointer's event, then the mouse's.
 *
 * @param {string} type `down`, `move` or `up`; an `up` brings its click.
 * @param {number} x Where, from the left.
 * @param {number} y Where, from the top.
 * @param {object} extra What else the events carry.
 * @param {string} on What it is on.
 * @returns {Promise} Resolves with the mouse's event.
 */
const send = async(
    type: 'down' | 'move' | 'up',
    x: number,
    y: number,
    extra: MouseEventInit & {pointerType?: string} = {},
    on: string = '[data-testid=pane]',
): Promise<Event> => {
    const target = document.querySelector(on) as Element;
    const given = {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, ...extra};
    const pointer = Object.assign(new MouseEvent(`pointer${type}`, given),
        {pointerId: 1, pointerType: extra.pointerType ?? 'mouse'});
    const mouse = new MouseEvent(`mouse${type}`, given);
    act(() => {
        target.dispatchEvent(pointer);
        target.dispatchEvent(mouse);
        if (type === 'up') {
            target.dispatchEvent(new MouseEvent('click', given));
        }
    });
    // What keeps the click from everybody is gone in the next task.
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
    return mouse;
};

beforeEach(() => {
    [may, fine] = [true, true];
    [pick, pans, clicks, lands].forEach((mock) => mock.mockClear());
    // The map's box: 600 by 400 at the window's top left corner.
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({left: 0, top: 0, right: 600, bottom: 400, width: 600, height: 400} as DOMRect);
    window.matchMedia = jest.fn((query: string) => ({
        matches: query === '(any-pointer: fine)' && fine, addEventListener: jest.fn(), removeEventListener: jest.fn(),
    })) as unknown as typeof window.matchMedia;
});

afterEach(() => jest.restoreAllMocks());

describe('with the tool on', () => {
    beforeEach(() => {
        render(<Map />);
        act(() => area.turn(true));
    });

    it('a drag draws and does not pan, picks what it touches once it is let go of, and selects nothing', async() => {
        await send('down', 300, 60);
        await send('move', 200, 110);
        expect(area.touched).toEqual([1, 2]);
        const layer = document.querySelector<HTMLElement>('.local-dimensions-hubv2-area');
        expect([layer?.style.left, layer?.style.top, layer?.style.width, layer?.style.height, layer?.textContent])
            .toEqual(['200px', '60px', '100px', '50px', '2']);
        expect(pick).not.toHaveBeenCalled();
        await send('up', 200, 60);
        // Where it was let go of, not where it had been.
        expect(pick.mock.calls).toEqual([[[1]]]);
        expect([area.touched, area.on]).toEqual([null, true]);
        expect(pans).not.toHaveBeenCalled();
        expect(clicks).not.toHaveBeenCalled();
    });

    it('a press that did not travel does nothing on the empty map, and is the card\'s on a card', async() => {
        await send('down', 300, 60);
        await send('up', 302, 61);
        expect(clicks).not.toHaveBeenCalled();
        await send('down', 100, 30, {}, '.react-flow__node');
        await send('up', 101, 30, {}, '.react-flow__node');
        expect(clicks).toHaveBeenCalledTimes(1);
        expect(pick).not.toHaveBeenCalled();
    });

    it('a rectangle has the cards at their places as it begins, by the one it begins on, and a mere press does not', async() => {
        await send('down', 300, 60);
        await send('up', 302, 61);
        expect(lands).not.toHaveBeenCalled();
        await send('down', 300, 60);
        await send('move', 200, 110);
        await send('move', 190, 110);
        await send('up', 190, 110);
        await send('down', 100, 30, {}, '.react-flow__node');
        await send('move', 130, 30);
        await send('up', 130, 30);
        expect(lands.mock.calls).toEqual([[null], ['c1']]);
    });

    it('a press on the empty map takes the focus from nobody, and one on a card gives it to the card', async() => {
        expect((await send('down', 300, 60)).defaultPrevented).toBe(true);
        await send('up', 300, 60);
        expect((await send('down', 100, 30, {}, '.react-flow__node')).defaultPrevented).toBe(false);
    });

    it('Escape gives the rectangle up and keeps the tool, and what follows is no click', async() => {
        await send('down', 300, 60);
        await send('move', 200, 110);
        const after = jest.fn();
        document.addEventListener('keydown', after);
        const key = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true});
        act(() => {
            document.body.dispatchEvent(key);
        });
        document.removeEventListener('keydown', after);
        expect([area.touched, area.on, after.mock.calls.length]).toEqual([null, true, 0]);
        await send('move', 100, 110);
        await send('up', 100, 110);
        expect([area.touched, pick.mock.calls.length, clicks.mock.calls.length]).toEqual([null, 0, 0]);
    });

    it('a pointer that is lost picks nothing', async() => {
        await send('down', 300, 60);
        await send('move', 200, 110);
        act(() => {
            document.body.dispatchEvent(Object.assign(new MouseEvent('pointercancel', {bubbles: true}), {pointerId: 1}));
        });
        expect([area.touched, pick.mock.calls.length]).toEqual([null, 0]);
    });

    it('a capture that ends with the button still down gives nothing up', async() => {
        await send('down', 300, 60);
        await send('move', 200, 110);
        act(() => {
            document.querySelector('[data-testid=pane]')?.dispatchEvent(
                Object.assign(new MouseEvent('lostpointercapture', {bubbles: true}), {pointerId: 1}));
        });
        expect(area.touched).toEqual([1, 2]);
        await send('up', 200, 110);
        expect(pick.mock.calls).toEqual([[[1, 2]]]);
    });

    it('a finger pans, and a control of a card is pressed', async() => {
        await send('down', 300, 60, {pointerType: 'touch'});
        await send('move', 200, 110, {pointerType: 'touch'});
        expect([area.touched, pans.mock.calls.length]).toEqual([null, 1]);
        await send('up', 200, 110, {pointerType: 'touch'});
        await send('down', 220, 30, {}, 'button');
        expect(pans).toHaveBeenCalledTimes(2);
    });
});

describe('without the tool', () => {
    it('Shift draws and anything else pans; the empty map is pressed as ever', async() => {
        render(<Map />);
        await send('down', 300, 60);
        await send('move', 200, 110);
        expect([area.touched, pans.mock.calls.length]).toEqual([null, 1]);
        await send('up', 200, 110);
        clicks.mockClear();
        await send('down', 300, 60, {shiftKey: true});
        await send('up', 300, 60, {shiftKey: true});
        expect(clicks).toHaveBeenCalledTimes(1);
        await send('down', 300, 60, {shiftKey: true});
        await send('move', 200, 110, {shiftKey: true});
        await send('up', 200, 110, {shiftKey: true});
        expect(pick.mock.calls).toEqual([[[1, 2]]]);
    });

    it('who may not pick pans with Shift too', async() => {
        may = false;
        render(<Map />);
        await send('down', 300, 60, {shiftKey: true});
        await send('move', 200, 110, {shiftKey: true});
        expect([area.touched, pans.mock.calls.length]).toEqual([null, 1]);
    });
});

describe('the tool', () => {
    it('is offered where a mouse or a pen points, and goes with its map', async() => {
        const {rerender} = render(<Map />);
        act(() => area.turn(true));
        expect([area.offered, area.on, area.active()]).toEqual([true, true, true]);
        rerender(<Map drawn={false} />);
        expect([area.on, area.active()]).toEqual([false, false]);
        // It does not come back by itself.
        rerender(<Map />);
        expect(area.on).toBe(false);
        fine = false;
        render(<Map />);
        expect(area.offered).toBe(false);
    });
});

it('gives a rectangle up as the map is arranged in another way, keeps the tool, and draws the next one', async() => {
    const {rerender} = render(<Map />);
    act(() => area.turn(true));
    await send('down', 300, 60);
    await send('move', 200, 110);
    // Drawn again as it is, it goes on.
    rerender(<Map />);
    expect(area.touched).toEqual([1, 2]);
    rerender(<Map laid="board" />);
    expect([area.touched, area.on]).toEqual([null, true]);
    await send('up', 200, 110);
    expect(pick).not.toHaveBeenCalled();
    await send('down', 300, 60);
    await send('move', 200, 110);
    await send('up', 200, 110);
    expect(pick.mock.calls).toEqual([[[1, 2]]]);
});
