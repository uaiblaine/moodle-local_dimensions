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
 * Tests for the zoom the map's canvas carries: written when the map is drawn and when it changes, and by no pan.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import type {Viewport} from '../../src/hubv2/keynav';
import {useZoom} from '../../src/hubv2/usezoom';
import {viewportFeed} from '../../src/hubv2/viewportfeed';

const PROPERTY = '--local-dimensions-hubv2-zoom';
const feed = viewportFeed();
let now: Viewport = {x: 0, y: 0, zoom: 0.5};
const read = (): Viewport => now;

/**
 * A canvas that is drawn or not, as the map is.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The canvas.
 */
const Canvas = ({drawn}: {drawn: boolean}): ReactNode => {
    const canvas = useRef<HTMLDivElement>(null);
    useZoom(canvas, drawn, read, feed.subscribe);
    return drawn ? <div data-testid="canvas" ref={canvas} /> : null;
};

describe('the zoom on the canvas', () => {
    it('is written when the map comes, and by no pan', () => {
        const {rerender, getByTestId} = render(<Canvas drawn={false} />);
        rerender(<Canvas drawn={true} />);
        const {style} = getByTestId('canvas');
        expect(style.getPropertyValue(PROPERTY)).toBe('0.5');
        const write = jest.spyOn(style, 'setProperty');
        feed.publish({x: 300, y: -40, zoom: 0.5});
        feed.publish({x: 310, y: -40, zoom: 0.51});
        expect(write).not.toHaveBeenCalled();
        feed.publish({x: 310, y: -40, zoom: 0.2});
        expect(style.getPropertyValue(PROPERTY)).toBe('0.2');
        // And as what the stylesheet picks a shape by.
        expect(getByTestId('canvas')).toHaveAttribute('data-zoomstep', '0.2');
        // Another map, after the view changed while none was drawn.
        now = {x: 0, y: 0, zoom: 1.5};
        rerender(<Canvas drawn={false} />);
        rerender(<Canvas drawn={true} />);
        expect(getByTestId('canvas').style.getPropertyValue(PROPERTY)).toBe('1');
    });

    it('is written a handful of times by a zoom from one end to the other: every card takes its style again each time', () => {
        now = {x: 0, y: 0, zoom: 1};
        const {getByTestId} = render(<Canvas drawn={true} />);
        const write = jest.spyOn(getByTestId('canvas').style, 'setProperty');
        for (let percent = 100; percent >= 20; percent--) {
            feed.publish({x: 0, y: 0, zoom: percent / 100});
        }
        expect(write.mock.calls.map(([, value]) => value)).toEqual(['0.75', '0.5', '0.4', '0.34', '0.25', '0.2']);
    });
});
