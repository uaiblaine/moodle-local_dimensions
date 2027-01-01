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
 * Tests for a popover of the bar: where the focus goes, what closes it, and the keys it keeps.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {createRef} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import Popover from '../../src/hubv2/Popover';
import {watchLayers} from './layers';

const onClose = jest.fn();
const heard = jest.fn();
const field = createRef<HTMLInputElement>();

/**
 * A button of the page with its popover, inside something that hears keys.
 *
 * @param {Function} passes Which keys are not the popover's.
 * @param {boolean} tied Whether it is tied to its button.
 * @returns {object} The page.
 */
const page = (passes?: (event: KeyboardEvent) => boolean, tied?: boolean): ReactNode => (
    <div onKeyDown={heard}>
        <Popover label="Places" region="places" id="places" anchor={document.getElementById('anchor') as HTMLElement} width={300}
            listroom={100} initialFocus={field} rtl={false} tied={tied} passes={passes} onClose={onClose}
            head={<input ref={field} aria-label="find" />}
            foot={<button type="button">last</button>}>
            <button type="button">one</button><button type="button" tabIndex={-1}>two</button>
        </Popover>
    </div>
);

/**
 * Press Tab, and say whether the popover took it.
 *
 * @param {boolean} shiftKey Whether Shift is down.
 * @returns {boolean} Whether it did.
 */
const tab = (shiftKey: boolean = false): boolean => !fireEvent.keyDown(document.activeElement as Element, {key: 'Tab', shiftKey});

beforeEach(() => {
    onClose.mockClear();
    heard.mockClear();
    window.matchMedia = jest.fn().mockReturnValue({matches: false});
    document.body.innerHTML = '<button id="anchor"></button><button id="beside"></button>'
        + '<div class="local-dimensions-hubv2-menu"><i id="inmenu"></i></div>'
        + '<div data-region="move-toast"><button id="undo"></button></div>';
    render(page());
});

describe('the popover', () => {
    it('is a dialogue with a name, and gives the search the focus', () => {
        expect(screen.getByRole('dialog', {name: 'Places'})).not.toHaveAttribute('aria-modal');
        expect(field.current).toHaveFocus();
    });

    it('gives its button the focus on Escape, and on Tab past either end alone', () => {
        fireEvent.keyDown(field.current as Element, {key: 'Escape'});
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(document.getElementById('anchor')).toHaveFocus();

        act(() => field.current?.focus());
        expect(tab()).toBe(false);
        act(() => screen.getByText('last').focus());
        expect(tab(true)).toBe(false);
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(tab()).toBe(true);
        expect(document.getElementById('anchor')).toHaveFocus();
        act(() => field.current?.focus());
        expect(tab(true)).toBe(true);
        expect(onClose).toHaveBeenCalledTimes(3);
        expect(document.getElementById('anchor')).toHaveFocus();
    });

    it('is laid out first where it goes, and moved from there', () => {
        cleanup();
        const anew = watchLayers();
        render(page());
        const layer = screen.getByRole('dialog', {name: 'Places'});
        expect(anew(layer)).toBe(true);
        expect(layer.style.width).toBe('300px');
        act(() => document.getElementById('beside')?.focus());
        const moved = watchLayers();
        fireEvent.scroll(window);
        expect(moved(layer)).toBe(false);
    });

    it('keeps every key it hears from the workspace', () => {
        ['Escape', 'Delete', 'a', 'F8'].forEach((key) => fireEvent.keyDown(field.current as Element, {key}));
        expect(heard).not.toHaveBeenCalled();
    });

    it('hands on the one its content says is the workspace\'s, and no other', () => {
        cleanup();
        render(page((event) => event.key === 'z'));
        ['z', 'Delete', 'Escape'].forEach((key) => fireEvent.keyDown(field.current as Element, {key}));
        expect(heard.mock.calls.map(([event]) => event.key)).toEqual(['z']);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('leaves an Escape that something in it used', () => {
        field.current?.addEventListener('keydown', (event) => event.preventDefault());
        fireEvent.keyDown(field.current as Element, {key: 'Escape'});
        expect(onClose).not.toHaveBeenCalled();
    });

    it('closes on a press outside and leaves the focus alone, and not on one that belongs to it', () => {
        ['anchor', 'inmenu', 'undo'].forEach((id) => fireEvent.pointerDown(document.getElementById(id) as Element));
        fireEvent.pointerDown(screen.getByText('one'));
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.pointerDown(document.getElementById('beside') as Element);
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(field.current).toHaveFocus();
    });
});

describe('its place in a short window', () => {
    const top = (): string => screen.getByRole('dialog', {name: 'Places'}).style.top;
    /**
     * Give the popover's head or its foot a height, which jsdom does not work out.
     *
     * @param {string} part Which.
     * @param {number} height The height.
     * @returns {void}
     */
    const tall = (part: 'head' | 'foot', height: number): void => {
        Object.defineProperty(document.querySelector(`.local-dimensions-hubv2-popover-${part}`), 'offsetHeight',
            {value: height, configurable: true});
        fireEvent.scroll(window);
    };
    beforeEach(() => {
        jest.spyOn(document.getElementById('anchor') as HTMLElement, 'getBoundingClientRect')
            .mockReturnValue({left: 10, right: 90, top: 300, bottom: 340} as DOMRect);
        window.innerHeight = 500;
    });
    afterEach(() => {
        jest.restoreAllMocks();
        window.innerHeight = 768;
    });

    it('does not come down when an answer takes a line from its foot, and rises when one adds a line', () => {
        tall('head', 100);
        tall('foot', 100);
        expect(top()).toBe('192px');
        tall('foot', 90);
        expect(top()).toBe('192px');
        tall('foot', 130);
        expect(top()).toBe('162px');
        // A window of another size is another matter.
        tall('foot', 100);
        expect(top()).toBe('162px');
        fireEvent(window, new Event('resize'));
        expect(top()).toBe('192px');
    });
});

describe('one that is tied to its button', () => {
    const box = (): CSSStyleDeclaration => screen.getByRole('dialog', {name: 'Places'}).style;
    const button = (left: number, top: number): jest.SpyInstance => jest.spyOn(document.getElementById('anchor') as HTMLElement,
        'getBoundingClientRect').mockReturnValue({left, right: left + 80, top, bottom: top + 40} as DOMRect);
    /** What tells the popover that a part of it is another size. */
    let grown: () => void = () => undefined;
    const {ResizeObserver: observer, innerHeight} = window;
    beforeEach(() => {
        cleanup();
        window.ResizeObserver = class {
            /**
             * Keep what is to be told.
             *
             * @param {Function} told It.
             */
            constructor(told: () => void) {
                grown = () => act(told);
            }
            observe = (): void => undefined;
            unobserve = (): void => undefined;
            disconnect = (): void => undefined;
        } as unknown as typeof ResizeObserver;
        window.innerHeight = 500;
    });
    afterEach(() => {
        jest.restoreAllMocks();
        Object.assign(window, {ResizeObserver: observer, innerHeight});
    });

    it('stays where it is while what is done in it moves the button, however the page is scrolled', () => {
        for (const [tied, left] of [[true, '100px'], [false, '160px']] as const) {
            button(100, 40);
            render(page(undefined, tied));
            button(160, 90);
            fireEvent.scroll(window);
            expect(box().left).toBe(left);
            cleanup();
        }
        button(100, 40);
        render(page(undefined, true));
        button(160, 40);
        fireEvent(window, new Event('resize'));
        expect(box().left).toBe('160px');
    });

    it('ends right at a button under it from the first, and does not come down once its list was taller', () => {
        button(100, 400);
        render(page(undefined, true));
        const dialog = screen.getByRole('dialog', {name: 'Places'});
        const tall = (height: number): void => {
            ['offsetHeight', 'clientHeight'].forEach((name) =>
                Object.defineProperty(dialog, name, {value: height, configurable: true}));
            grown();
        };
        // Six over the button, whatever it holds; jsdom's window is 500 tall.
        expect([box().bottom, box().top]).toEqual(['106px', '']);
        tall(60);
        expect(box().minHeight).toBe('60px');
        tall(90);
        tall(40);
        expect([box().minHeight, box().bottom]).toEqual(['90px', '106px']);
        // It is as tall as the least it asked for at most.
        tall(400);
        expect([box().minHeight, box().maxHeight]).toEqual(['100px', '100px']);
    });

    it('is held by its top when it is not, as the lists of the bar are', () => {
        button(100, 400);
        render(page());
        expect([box().bottom, box().minHeight, box().top !== '']).toEqual(['', '', true]);
    });
});

describe('a press where its own button is, under it', () => {
    /**
     * Press the first row there.
     *
     * @param {string} pointerType What with.
     * @param {number} clientY How far down.
     * @returns {boolean} Whether the row heard it.
     */
    const press = (pointerType: string, clientY: number): boolean => {
        const row = screen.getByText('one');
        const chosen = jest.fn();
        row.addEventListener('click', chosen);
        const click = new MouseEvent('click', {bubbles: true, cancelable: true, clientX: 50, clientY});
        fireEvent(row, Object.assign(click, {pointerType}));
        return chosen.mock.calls.length > 0;
    };
    const move = (movementX: number): boolean =>
        fireEvent(document.body, Object.assign(new Event('pointermove', {bubbles: true}), {movementX, movementY: 0}));
    beforeEach(() => {
        jest.spyOn(document.getElementById('anchor') as HTMLElement, 'getBoundingClientRect')
            .mockReturnValue({left: 10, right: 90, top: 300, bottom: 340} as DOMRect);
    });
    afterEach(() => jest.restoreAllMocks());

    it('is the button\'s while the mouse has not moved, and closes it', () => {
        // What moved under a pointer that did not.
        move(0);
        expect([press('mouse', 320), onClose.mock.calls.length]).toEqual([false, 1]);
        expect(document.getElementById('anchor')).toHaveFocus();
    });

    it('is the row\'s for a finger, beside the button, and once the mouse has moved', () => {
        expect([press('touch', 320), press('mouse', 350)]).toEqual([true, true]);
        move(3);
        expect(press('mouse', 320)).toBe(true);
        expect(onClose).not.toHaveBeenCalled();
    });
});

describe('on a touch screen', () => {
    it('it takes the focus itself, which opens no keyboard over the list', () => {
        window.matchMedia = jest.fn().mockReturnValue({matches: true});
        render(page());
        expect(document.activeElement).toBe(screen.getAllByRole('dialog', {name: 'Places'})[1]);
    });
});
