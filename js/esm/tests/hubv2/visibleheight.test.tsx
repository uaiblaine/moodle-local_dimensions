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
 * what has the focus in a dialogue stays in sight, and once they are closed nothing does.
 *
 * jsdom has no visual viewport, so one is lent to the window here.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import Dialog from '../../src/hubv2/Dialog';
import Popover from '../../src/hubv2/Popover';
import {LEAST, LOW, REST, inSight} from '../../src/hubv2/visibleheight';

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
            <input aria-label="Name" />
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

describe('how low the window is for a dialogue', () => {
    /**
     * What its veil says of it, with so much in sight.
     *
     * @param {object} shape What of the visual viewport changes.
     * @returns {Array} The classes.
     */
    const said = (shape: Parameters<typeof becomes>[0]): string[] => {
        becomes(shape);
        frame();
        const {classList} = screen.getByRole('dialog').parentElement as HTMLElement;
        return [LOW, LEAST].filter((name) => classList.contains(name));
    };

    it('is what is in sight of it, which a keyboard makes less in a window as tall as before', () => {
        render(<Box />);
        expect(said({height: 481})).toEqual([]);
        expect(said({height: 480})).toEqual([LOW]);
        expect(said({height: 241})).toEqual([LOW]);
        expect(said({height: 240})).toEqual([LOW, LEAST]);
        // A pinch covers nothing.
        expect(said({height: 200, scale: 4})).toEqual([]);
        // Whoever has larger letters has less room for the same: rem, as in the stylesheet.
        document.documentElement.style.fontSize = '20px';
        expect(said({height: 600, scale: 1})).toEqual([LOW]);
        document.documentElement.style.fontSize = '';
    });

    it('is known before the first paint', () => {
        Object.assign(view, {height: 200});
        render(<Box />);
        expect(frames).toEqual([]);
        expect(screen.getByRole('dialog').parentElement).toHaveClass(LOW, LEAST);
    });
});

describe('what has the focus in a dialogue', () => {
    const shown = jest.fn();
    beforeEach(() => {
        jest.useFakeTimers({doNotFake: ['requestAnimationFrame', 'cancelAnimationFrame']});
        shown.mockClear();
        Element.prototype.scrollIntoView = function(this: Element, how) {
            shown(this, how);
        };
    });
    afterEach(() => {
        jest.useRealTimers();
        Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    });

    /**
     * Let the keyboard rest.
     *
     * @param {number} time For how long, in milliseconds.
     * @returns {number} How often it has been brought into sight by then.
     */
    const rests = (time: number = REST): number => {
        act(() => jest.advanceTimersByTime(time));
        return shown.mock.calls.length;
    };

    /**
     * How often it was brought into sight for a change of what is in sight.
     *
     * @param {object} shape What of the visual viewport changes.
     * @returns {number} How often.
     */
    const brought = (shape: Parameters<typeof becomes>[0]): number => {
        shown.mockClear();
        becomes(shape);
        frame();
        // Never in the frame that makes the dialogue shorter: Safari may not draw what is scrolled then.
        expect(shown).not.toHaveBeenCalled();
        frame();
        return shown.mock.calls.length;
    };

    it('is brought back into sight as a keyboard takes the room it was in, and as something else scrolls', () => {
        render(<Box />);
        const field = screen.getByRole('textbox', {name: 'Name'});
        field.focus();
        expect(brought({height: 600})).toBe(1);
        expect(shown).toHaveBeenCalledWith(field, {block: 'nearest'});
        expect(brought({height: 240})).toBe(1);
        // The whole of it scrolled, and now its body does, from the top.
        expect(brought({height: 400})).toBe(1);
    });

    it('is left where the person scrolled it while there is as much room or more', () => {
        render(<Box />);
        screen.getByRole('textbox', {name: 'Name'}).focus();
        expect(brought({height: 600})).toBe(1);
        expect(brought({offsetTop: 90})).toBe(0);
        expect(brought({height: 700})).toBe(0);
    });

    it('is brought there once more when the keyboard is at rest, for a browser that places the page itself as it comes', () => {
        render(<Box />);
        screen.getByRole('textbox', {name: 'Name'}).focus();
        expect(brought({height: 600})).toBe(1);
        expect(rests(REST - 1)).toBe(1);
        // The page goes on moving under it: the rest begins again, and nothing more is asked.
        becomes({offsetTop: 90}, 'scroll');
        expect(frame()).toBe(1);
        expect(rests(REST - 1)).toBe(1);
        expect(rests(1)).toBe(2);
        becomes({offsetTop: 40}, 'scroll');
        frame();
        expect(rests(10 * REST)).toBe(2);
    });

    it('is the person\'s to scroll from the first press on, and nobody\'s once the dialogue is closed', () => {
        const {unmount} = render(<Box />);
        const field = screen.getByRole('textbox', {name: 'Name'});
        field.focus();
        expect(brought({height: 600})).toBe(1);
        fireEvent.pointerDown(field);
        expect(rests()).toBe(1);
        becomes({height: 500});
        frame();
        shown.mockClear();
        unmount();
        frame();
        expect(rests()).toBe(0);
    });

    it('is not looked for in what lies over it', () => {
        document.body.innerHTML = '<input id="over">';
        render(<Box />);
        document.getElementById('over')?.focus();
        expect(brought({height: 240})).toBe(0);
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
