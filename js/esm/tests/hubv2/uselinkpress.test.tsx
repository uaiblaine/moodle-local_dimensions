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
 * Tests for a press on an item by a hand that does not stay still, while a press links two: where it may end and still be one, what
 * it keeps from the map, and whose presses are not taken here.
 *
 * jsdom has no layout: each item has a box here, and the events are mouse events of the pointer's types.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import {useRef} from 'react';
import {useLinkPress} from '../../src/hubv2/uselinkpress';

const [press, pans, clicks] = [jest.fn(), jest.fn(), jest.fn()];
// What is done with the items and a line, in order.
const acts: string[] = [];
const line = {
    begin: () => {
        acts.push('begin');
        return true;
    },
    follow: () => undefined, strayed: () => false, end: () => undefined, drop: () => undefined,
};

/**
 * A pane with two items, one that is none of the tree's, and a control in the first.
 *
 * @param {object} props Whether a press links.
 * @returns {object} The pane.
 */
const Pane = ({on}: {on: boolean}) => {
    const box = useRef<HTMLDivElement>(null);
    useLinkPress(box, on, {item: '[data-id]', idOf: ({dataset}) => (dataset.id === 'more' ? null : Number(dataset.id)), press,
        line, lands: ({dataset}) => acts.push(`land ${dataset.id}`)});
    return (
        <div ref={box}>
            <div onMouseDown={pans} onClick={clicks}>
                <p data-testid="ground" />
                {['1', '2', 'more'].map((id) => <div key={id} data-id={id} tabIndex={-1}><button type="button">open</button></div>)}
            </div>
        </div>
    );
};

/**
 * A press on an item: it goes down 10 px inside it, travels, and comes up.
 *
 * @param {string} on What it is on.
 * @param {object} way How far it goes, how long it takes, and what the events carry.
 * @returns {Promise} Resolves once it is over.
 */
const go = async(on: string, {far = 0, takes = 0, end = on, ...extra}: {far?: number, takes?: number, end?: string,
    pointerType?: string} & MouseEventInit = {}): Promise<void> => {
    const send = (type: string, x: number, at: number, where: string): void => {
        const given = {bubbles: true, cancelable: true, clientX: x, clientY: 10, button: 0, ...extra};
        const target = document.querySelector(where) as Element;
        const pointer = Object.assign(new MouseEvent(`pointer${type}`, given),
            {pointerId: 1, pointerType: extra.pointerType ?? 'mouse'});
        Object.defineProperty(pointer, 'timeStamp', {value: at});
        target.dispatchEvent(pointer);
        target.dispatchEvent(new MouseEvent(`mouse${type}`, given));
    };
    send('down', 10, 1000, on);
    if (far > 0) {
        send('move', 10 + far, 1000 + takes, end);
    }
    send('up', 10 + far, 1000 + takes, end);
    // The browser clicks what the press went down and came up on.
    document.querySelector(end === on ? on : '[data-testid=ground]')?.dispatchEvent(new MouseEvent('click', {bubbles: true}));
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
};

beforeEach(() => {
    [press, pans, clicks].forEach((mock) => mock.mockClear());
    acts.length = 0;
    // Each item is 100 px wide, from the left of the window.
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40} as DOMRect);
});

afterEach(() => jest.restoreAllMocks());

describe('while a press links two', () => {
    beforeEach(() => {
        render(<Pane on />);
    });

    it.each<[string, {far: number, takes: number, end?: string}, number]>([
        ['12 px inside its item, however long it took', {far: 12, takes: 5000}, 1],
        ['off its item, before 200 ms', {far: 150, takes: 199, end: '[data-id="2"]'}, 1],
        ['off its item, after them', {far: 150, takes: 200, end: '[data-id="2"]'}, 0],
    ])('one that comes up %s is a press on it: %#', async(name, way, times) => {
        await go('[data-id="1"]', way);
        // With where and when it came up: the second press of a double click is known by it.
        expect(press.mock.calls).toEqual(Array.from({length: times}, () => [1, {x: 10 + way.far, y: 10, at: 1000 + way.takes}]));
        // Nobody else hears of it, nor does the map go with it.
        expect([clicks.mock.calls.length, pans.mock.calls.length]).toEqual([0, 0]);
    });

    it('has the items at their places as it sets out from one, and again as its line begins, and not for a click', async() => {
        await go('[data-id="1"]', {far: 5});
        expect(acts).toEqual([]);
        await go('[data-id="1"]', {far: 12});
        expect(acts).toEqual(['land 1']);
        await go('[data-id="1"]', {far: 150, takes: 300, end: '[data-id="2"]'});
        expect(acts).toEqual(['land 1', 'land 1', 'land 1', 'begin']);
    });

    it('one that did not travel is its click, for the one way in that a finger has too', async() => {
        await go('[data-id="1"]', {far: 5});
        expect([press.mock.calls.length, clicks.mock.calls.length, pans.mock.calls.length]).toEqual([0, 1, 0]);
    });

    it.each<[string, string, {pointerType?: string} & MouseEventInit]>([
        ['a finger\'s, which moves the map', '[data-id="1"]', {pointerType: 'touch'}],
        ['the other button\'s', '[data-id="1"]', {button: 2}],
        ['one with Ctrl held', '[data-id="1"]', {ctrlKey: true}],
        ['one on what is no item', '[data-testid="ground"]', {}],
        ['one on what loads more', '[data-id="more"]', {}],
        ['one on a control of the item', '[data-id="1"] button', {}],
    ])('takes no other: %s', async(name, on, extra) => {
        await go(on, {far: 12, ...extra});
        expect([press.mock.calls.length, pans.mock.calls.length]).toEqual([0, 1]);
    });
});

it('takes none while no press links', async() => {
    const {rerender} = render(<Pane on={false} />);
    await go('[data-id="1"]', {far: 12});
    expect([press.mock.calls.length, pans.mock.calls.length]).toEqual([0, 1]);
    rerender(<Pane on />);
    await go('[data-id="1"]', {far: 12});
    expect(press).toHaveBeenCalledTimes(1);
    rerender(<Pane on={false} />);
    await go('[data-id="1"]', {far: 12});
    expect(press).toHaveBeenCalledTimes(1);
});
