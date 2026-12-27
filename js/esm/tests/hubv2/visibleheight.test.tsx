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
/**
 * Tests for how tall the window really is: a keyboard makes it shorter and a pinch does not, a dialogue and a popover follow it,
 * and once they are closed nothing does.
 *
 * jsdom has no visual viewport, so one is lent to the window here.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import Dialog from '../../src/hubv2/Dialog';
import Popover from '../../src/hubv2/Popover';
import {inSight} from '../../src/hubv2/visibleheight';

type View = EventTarget & {height: number, scale: number, offsetTop: number};

const real = {inner: window.innerHeight};
let view: View;
let frames: (FrameRequestCallback | null)[] = [];

/**
 * Give the visual viewport another shape, and say so.
 *
 * @param {object} shape What of it changes.
 * @param {string} event What is told.
 * @returns {void}
 */
const becomes = (shape: Partial<{height: number, scale: number, offsetTop: number}>, event: string = 'resize'): void => {
    Object.assign(view, shape);
    act(() => {
        view.dispatchEvent(new Event(event));
    });
};

/**
 * Draw the frame that was asked for.
 *
 * @returns {number} How many were asked for.
 */
const frame = (): number => {
    const asked = frames;
    frames = [];
    act(() => asked.forEach((run) => run?.(0)));
    return asked.length;
};

/**
 * A dialogue.
 *
 * @returns {ReactNode} It.
 */
const Box = (): ReactNode => {
    const title = useRef<HTMLHeadingElement>(null);
    return (
        <Dialog labelledby="t" className="box" initialFocus={title} returnTo="opener" onClose={jest.fn()} onLostFocus={jest.fn()}>
            <h2 id="t" ref={title} tabIndex={-1}>Keys</h2>
        </Dialog>
    );
};

/**
 * What a dialogue's veil has.
 *
 * @returns {Array} The window's height it tells the stylesheet, and how far down it stands.
 */
const veil = (): [string, string] => {
    const {style} = screen.getByRole('dialog').parentElement as HTMLElement;
    return [style.getPropertyValue('--local-dimensions-hubv2-window'), style.top];
};

beforeEach(() => {
    window.innerHeight = 800;
    view = Object.assign(new EventTarget(), {height: 800, scale: 1, offsetTop: 0});
    Object.defineProperty(window, 'visualViewport', {configurable: true, value: view});
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
    frames = [];
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((run) => frames.push(run));
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
        if (id) {
            frames[id - 1] = null;
        }
    });
});

afterEach(() => {
    window.innerHeight = real.inner;
    Reflect.deleteProperty(window, 'visualViewport');
    jest.restoreAllMocks();
});

describe('the height of what is in sight', () => {
    it('is shorter for a keyboard', () => {
        Object.assign(view, {height: 480, offsetTop: 40});
        expect(inSight()).toEqual({height: 480, top: 40});
    });

    it('is not shorter for a pinch, which moves nothing either', () => {
        Object.assign(view, {height: 320, scale: 2.5, offsetTop: 210});
        expect(inSight()).toEqual({height: 800, top: 0});
    });

    it('is told apart when the page is pinched under a keyboard, and is never more than the window', () => {
        Object.assign(view, {height: 240, scale: 2, offsetTop: 90});
        expect(inSight()).toEqual({height: 480, top: 0});
        Object.assign(view, {height: 900, scale: 1, offsetTop: 0});
        expect(inSight().height).toBe(800);
    });

    it('is the window\'s for a browser that does not say', () => {
        Reflect.deleteProperty(window, 'visualViewport');
        expect(inSight()).toEqual({height: 800, top: 0});
    });
});

describe('a dialogue over a phone\'s keyboard', () => {
    it('is as tall as what is in sight, and stands there', () => {
        render(<Box />);
        expect(veil()).toEqual(['800px', '0px']);
        becomes({height: 480});
        becomes({offsetTop: 40}, 'scroll');
        expect(veil()).toEqual(['800px', '0px']);
        // Two things told, one frame.
        expect(frame()).toBe(1);
        expect(veil()).toEqual(['480px', '40px']);
        becomes({height: 800, offsetTop: 0});
        frame();
        expect(veil()).toEqual(['800px', '0px']);
    });

    it('follows nothing once it is closed, not even a frame asked for before', () => {
        const heard = jest.spyOn(view, 'removeEventListener');
        const {unmount} = render(<Box />);
        becomes({height: 480});
        unmount();
        expect(frames).toEqual([null]);
        expect(heard.mock.calls.map(([name]) => name)).toEqual(['resize', 'scroll']);
    });

    it('is told nothing by a browser that does not say', () => {
        Reflect.deleteProperty(window, 'visualViewport');
        render(<Box />);
        expect(veil()).toEqual(['', '']);
    });
});

describe('a popover over a phone\'s keyboard', () => {
    it('ends where the keyboard begins, and is placed again as that comes and goes', () => {
        document.body.innerHTML = '<button id="anchor"></button>';
        const anchor = document.getElementById('anchor') as HTMLElement;
        anchor.getClientRects = () => [{}] as unknown as DOMRectList;
        anchor.getBoundingClientRect = () => ({left: 8, right: 48, top: 60, bottom: 100}) as DOMRect;
        render(
            <Popover label="Search" region="s" id="s" anchor={anchor} width={300} listroom={160} initialFocus={{current: null}}
                rtl={false} onClose={jest.fn()} head={null}>hits</Popover>
        );
        const {style} = screen.getByRole('dialog', {name: 'Search'});
        const ends = (): number => parseFloat(style.top) + parseFloat(style.maxHeight);
        expect(ends()).toBe(792);
        becomes({height: 480});
        frame();
        expect(ends()).toBe(472);
        becomes({height: 800});
        frame();
        expect(ends()).toBe(792);
    });
});
