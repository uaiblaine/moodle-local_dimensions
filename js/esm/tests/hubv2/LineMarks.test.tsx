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
 * What shows which two cards a line joins (LineMarks.tsx), and which line is under the pointer (uselinepointer.ts).
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import type {ReactNode} from 'react';
import LineMarks from '../../src/hubv2/LineMarks';
import {placeLines, relationLines} from '../../src/hubv2/relationlines';
import {linesUnder} from '../../src/hubv2/uselinepointer';
import {boxesAt} from './boxes';

jest.mock('../../vendor/xyflow/xyflow.js', () => ({EdgeLabelRenderer: ({children}: {children?: ReactNode}) => <>{children}</>}));

const boxes = boxesAt({
    f: {x: 0, y: 0}, c1: {x: 300, y: 0}, c2: {x: 300, y: 100}, c3: {x: 300, y: 200}, c4: {x: 336, y: 300, width: 196, height: 48},
});
const lines = placeLines(relationLines([[1, 2], [3, 4], [3, 9]], {drawn: new Set([1, 2, 3, 4]), above: () => [1]}),
    boxes, false);
const canvas = createRef<HTMLDivElement>();
let may = true;

/**
 * The map with the layer.
 *
 * @param {string|null} open The line that is open.
 * @returns {ReactNode} It.
 */
const map = (open: string | null = null): ReactNode => (
    <div ref={canvas} data-testid="canvas">
        <div className="react-flow">
            <div className="react-flow__renderer">
                <div data-testid="pane" />
                <div className="react-flow__node" data-testid="card" />
            </div>
        </div>
        <LineMarks canvas={canvas} lines={lines} boxes={boxes} open={open} read={() => ({x: 0, y: 0, zoom: 1})}
            may={() => may} />
    </div>
);

/**
 * Move the pointer to a line's middle, and let the browser draw a frame.
 *
 * @param {string} key The line.
 * @param {object} facts Over what, and what else the event has.
 * @returns {Promise} Resolves after it.
 */
const move = (key: string, {over = 'pane', type = 'pointermove', ...facts}: {over?: string, type?: string, buttons?: number,
    pointerType?: string} = {}): Promise<void> => act(async() => {
    const {x, y} = lines.find((line) => line.key === key)?.curve.middle ?? {x: 0, y: 0};
    const event = new MouseEvent(type, {bubbles: true, clientX: x, clientY: y, buttons: facts.buttons ?? 0});
    Object.defineProperty(event, 'pointerType', {value: facts.pointerType ?? 'mouse'});
    fireEvent(screen.getByTestId(over), event);
    await new Promise((resolve) => {
        window.requestAnimationFrame(resolve);
    });
});

const marks = () => [...document.querySelectorAll('g')].map((mark) => [mark.querySelector('path')?.getAttribute('d'),
    mark.querySelectorAll('rect').length,
    [...(mark.getAttribute('class') ?? '').matchAll(/--(\w+)/g)].map(([, look]) => look).join()]);
const pathOf = (key: string) => lines.find((line) => line.key === key)?.curve.path;
const states = () => screen.getByTestId('canvas').getAttributeNames().filter((name) => name.startsWith('data-line'));

beforeEach(() => {
    may = true;
});

describe('a point of the screen', () => {
    it.each([0.5, 1, 2])('is on a line within 12 px of it as the map is seen, wherever the map stands, at %f', (zoom) => {
        const box = document.createElement('div');
        box.getBoundingClientRect = () => ({left: 40, top: 200} as DOMRect);
        const {x, y} = lines[0].curve.middle;
        const at = (off: number) => linesUnder(box, {x: 40 + 15 + x * zoom + off, y: 200 - 7 + y * zoom},
            {x: 15, y: -7, zoom}, lines);
        expect(at(11.9)).toContain('1-2');
        expect(at(12.1)).not.toContain('1-2');
    });
});

describe('the marks of a line', () => {
    it('are none at rest', () => {
        render(map());
        expect([marks(), states()]).toEqual([[], []]);
    });

    it('show the one under the pointer with both its cards, and go with it', async() => {
        render(map());
        await move('1-2');
        expect(marks()).toEqual([[pathOf('1-2'), 2, '']]);
        expect(states()).toEqual(['data-line', 'data-line-over']);
        await move('3-4');
        expect(marks()).toEqual([[pathOf('3-4'), 2, '']]);
        // Round each card, as large as that one is.
        expect([...document.querySelectorAll('rect')].map((rect) =>
            ['x', 'y', 'width', 'height'].map((name) => Number(rect.getAttribute(name)))))
            .toEqual([[296, 196, 240, 80], [332, 296, 204, 56]]);
        await move('3-4', {over: 'canvas', type: 'pointerleave'});
        expect([marks(), states()]).toEqual([[], []]);
    });

    it('show the one that is open too, once though the pointer is on it', async() => {
        const {rerender} = render(map('1-2'));
        expect([marks(), states()]).toEqual([[[pathOf('1-2'), 2, 'on']], ['data-line', 'data-line-open']]);
        await move('3-4');
        expect(marks().map(([path]) => path)).toEqual([pathOf('1-2'), pathOf('3-4')]);
        await move('1-2');
        expect(marks()).toHaveLength(1);
        expect(states()).toEqual(['data-line', 'data-line-over', 'data-line-open']);
        rerender(map());
        expect(marks()).toEqual([[pathOf('1-2'), 2, '']]);
    });

    it('show one that leads elsewhere by its dots', async() => {
        render(map());
        await move('c1~c3');
        expect(marks()).toEqual([[pathOf('c1~c3'), 2, 'away']]);
    });

    it.each([
        ['over a card', {over: 'card'}], ['while a button is down, as in a pan', {buttons: 1}],
        ['of a finger', {pointerType: 'touch'}],
    ])('do not show %s', async(name, facts) => {
        render(map());
        await move('1-2', facts);
        expect(marks()).toEqual([]);
        // The control: the same place, with nothing against it.
        await move('1-2');
        expect(marks()).toHaveLength(1);
    });

    it('do not show while no line can be pressed', async() => {
        may = false;
        render(map());
        await move('1-2');
        expect(marks()).toEqual([]);
    });
});
