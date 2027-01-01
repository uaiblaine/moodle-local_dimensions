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
 * Tests for a press that may become more than a click (mappress.ts): how far it goes before it does, what it keeps from the pane
 * and from everybody, and what gives it up.
 *
 * jsdom drops what a pointer event carries, so the events are mouse events of the pointer's types.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {hearPresses} from '../../src/hubv2/mappress';
import type {PressHost, Presses} from '../../src/hubv2/mappress';

const [begins, follows, drops, pans, clicks] = [jest.fn(), jest.fn(), jest.fn(), jest.fn(), jest.fn()];
let ends: jest.Mock;
let takes: jest.Mock;
let presses: Presses;

/**
 * Send what a browser does of a pointer: its event, then the mouse's.
 *
 * @param {string} type `down`, `move`, `up` or `cancel`; an `up` brings its click.
 * @param {number} x Where, from the left.
 * @param {object} extra What else the events carry.
 * @param {string} on What it is on.
 * @returns {Promise} Resolves with the mouse's event.
 */
const send = async(type: string, x: number, extra: MouseEventInit & {pointerId?: number} = {}, on: string = '#pane'):
    Promise<Event> => {
    const target = document.querySelector(on) as Element;
    const given = {bubbles: true, cancelable: true, clientX: x, clientY: 0, ...extra};
    target.dispatchEvent(Object.assign(new MouseEvent(`pointer${type}`, given), {pointerId: extra.pointerId ?? 1}));
    const mouse = new MouseEvent(`mouse${type}`, given);
    target.dispatchEvent(mouse);
    if (type === 'up') {
        target.dispatchEvent(new MouseEvent('click', given));
    }
    // What keeps the click from everybody is gone in the next task.
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
    return mouse;
};

beforeEach(() => {
    [begins, follows, drops, pans, clicks].forEach((mock) => mock.mockReset());
    ends = jest.fn(() => true);
    takes = jest.fn(() => true);
    document.body.innerHTML = '<div id="box"><div id="inner"><i id="pane"></i><b class="item"><u id="in"></u></b></div></div>';
    const inner = document.getElementById('inner') as HTMLElement;
    inner.addEventListener('mousedown', pans);
    inner.addEventListener('click', clicks);
    const host: PressHost = {item: '.item', takes, begins, follows, ends, drops};
    presses = hearPresses(document.getElementById('box') as HTMLElement, host);
});

afterEach(() => presses.release());

describe('a press', () => {
    it.each([[5, false], [6, true]])('that goes %i px has begun something: %s', async(far, begun) => {
        await send('down', 100);
        await send('move', 100 + far);
        expect([begins.mock.calls.length, follows.mock.calls.length, presses.drawing()])
            .toEqual([Number(begun), Number(begun), begun]);
        await send('up', 100 + far);
        expect(ends.mock.calls[0][1]).toMatchObject({pointer: {x: 100 + far, y: 0}, travelled: begun});
        expect(presses.drawing()).toBe(false);
    });

    it('keeps the pane from panning, and its click from everybody when its host says so', async() => {
        await send('down', 100);
        await send('up', 100);
        expect([pans.mock.calls.length, clicks.mock.calls.length]).toEqual([0, 0]);
        ends.mockReturnValue(false);
        await send('down', 100);
        await send('up', 100);
        expect([pans.mock.calls.length, clicks.mock.calls.length]).toEqual([0, 1]);
    });

    it('that is not taken is the pane\'s, whole', async() => {
        takes.mockReturnValue(false);
        await send('down', 100);
        await send('move', 200);
        await send('up', 200);
        expect([pans.mock.calls.length, clicks.mock.calls.length, begins.mock.calls.length, ends.mock.calls.length])
            .toEqual([1, 1, 0, 0]);
    });

    it('takes the focus from nobody on the empty pane, and gives it to an item', async() => {
        const on = async(where: string, extra: MouseEventInit = {}): Promise<boolean> => {
            const event = await send('down', 0, extra, where);
            await send('up', 0, {}, where);
            return event.defaultPrevented;
        };
        expect([await on('#pane'), await on('#in'), await on('#in', {shiftKey: true})]).toEqual([true, false, true]);
        expect(ends.mock.calls.map(([press]) => press.item?.className ?? null)).toEqual([null, 'item', 'item']);
    });

    it('is followed by its own pointer alone', async() => {
        await send('down', 100);
        await send('down', 300, {pointerId: 2});
        await send('move', 400, {pointerId: 2});
        await send('up', 400, {pointerId: 2});
        expect([takes.mock.calls.length, begins.mock.calls.length, ends.mock.calls.length]).toEqual([1, 0, 0]);
        await send('up', 100);
        expect(ends).toHaveBeenCalledTimes(1);
    });
});

describe('what was begun is given up', () => {
    const escape = (): KeyboardEvent => {
        const event = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true});
        document.body.dispatchEvent(event);
        return event;
    };

    it('by an Escape, which is nobody else\'s, and the release after it does nothing', async() => {
        const heard = jest.fn();
        document.body.addEventListener('keydown', heard);
        await send('down', 100);
        // Before anything has begun the key is the page's.
        expect(escape().defaultPrevented).toBe(false);
        await send('move', 200);
        expect(escape().defaultPrevented).toBe(true);
        expect([heard.mock.calls.length, drops.mock.calls.length, presses.drawing()]).toEqual([1, 1, false]);
        await send('move', 300);
        await send('up', 300);
        expect([follows.mock.calls.length, ends.mock.calls.length, clicks.mock.calls.length]).toEqual([1, 0, 0]);
        // The next press is a press again.
        await send('down', 100);
        await send('up', 100);
        expect(ends).toHaveBeenCalledTimes(1);
    });

    it('by the browser, and by who stops hearing', async() => {
        await send('down', 100);
        await send('move', 200);
        await send('cancel', 200);
        await send('up', 200);
        expect([drops.mock.calls.length, ends.mock.calls.length]).toEqual([1, 0]);
        await send('down', 100);
        await send('move', 200);
        presses.release();
        await send('up', 200);
        expect([drops.mock.calls.length, ends.mock.calls.length]).toEqual([2, 0]);
    });
});
