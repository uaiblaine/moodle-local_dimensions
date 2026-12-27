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
 * Tests for a menu in a window lower than it: how tall it may be, what of it is in sight, and what moves it.
 *
 * jsdom lays nothing out, so an item is given a place and a height here, and the menu the height its rule gives it: that of its
 * content, but never more than the property the menu writes less the rem of the stylesheet.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import Menu from '../../src/hubv2/Menu';
import {watchLayers} from './layers';

const onRun = jest.fn();
const onClose = jest.fn();

/** An item's height, and that of what is written over the first one, in pixels. */
const ITEM = 40;
const HEAD = 24;

/** Fourteen items: 584 pixels with what is over them. */
const items = Array.from({length: 14}, (_, index) =>
    ({id: `i${index}`, label: `Item ${index}`, heading: index ? undefined : 'Only this'}));
const CONTENT = HEAD + items.length * ITEM;

const real = {inner: window.innerHeight};
let reads: number[] = [];

/**
 * How tall the menu is drawn: its content, held by the property it writes.
 *
 * @param {HTMLElement} menu The menu.
 * @returns {number} The height.
 */
const drawn = (menu: HTMLElement): number => {
    const bound = parseFloat(menu.style.getPropertyValue('--local-dimensions-hubv2-window'));
    return Number.isNaN(bound) ? CONTENT : Math.min(CONTENT, bound - 16);
};

/**
 * Open the menu under an anchor near the window's top.
 *
 * @param {number} height The window's height.
 * @returns {HTMLElement} The menu.
 */
const open = (height: number): HTMLElement => {
    window.innerHeight = height;
    document.body.innerHTML = '<button id="anchor"></button>';
    render(<Menu label="Actions" items={items} anchor={document.getElementById('anchor') as HTMLElement} pane={null} rtl={false}
        mac={false} onRun={onRun} onClose={onClose} />);
    return screen.getByRole('menu', {name: 'Actions'});
};

/**
 * The part of the content that is in sight.
 *
 * @param {HTMLElement} menu The menu.
 * @returns {Array} Where it begins and ends.
 */
const sight = (menu: HTMLElement): [number, number] => [menu.scrollTop, menu.scrollTop + drawn(menu)];

/** The sizes every element is lent. */
class Sized extends HTMLElement {
    override get offsetHeight(): number {
        if (this.getAttribute('role') !== 'menu') {
            return ITEM;
        }
        reads.push(drawn(this));
        return drawn(this);
    }

    override get clientHeight(): number {
        return this.getAttribute('role') === 'menu' ? drawn(this) : 0;
    }

    override get offsetTop(): number {
        return HEAD + ITEM * screen.getAllByRole('menuitem').indexOf(this);
    }
}
const LENT = ['offsetHeight', 'clientHeight', 'offsetTop'] as const;
const own = LENT.map((name) => Object.getOwnPropertyDescriptor(HTMLElement.prototype, name));

beforeEach(() => {
    reads = [];
    onRun.mockClear();
    onClose.mockClear();
    LENT.forEach((name) => Object.defineProperty(HTMLElement.prototype, name,
        Object.getOwnPropertyDescriptor(Sized.prototype, name) as PropertyDescriptor));
});

afterEach(() => {
    window.innerHeight = real.inner;
    LENT.forEach((name, index) => {
        const descriptor = own[index];
        if (descriptor) {
            Object.defineProperty(HTMLElement.prototype, name, descriptor);
        } else {
            Reflect.deleteProperty(HTMLElement.prototype, name);
        }
    });
    jest.restoreAllMocks();
});

describe('a menu whose items change while it is open', () => {
    it('leaves the focus to what has the place of an item that is taken out', () => {
        const anchor = document.body.appendChild(document.createElement('button'));
        const menu = (from: number) => (
            <Menu label="Actions" items={items.slice(from, 3)} anchor={anchor} pane={null} rtl={false}
                mac={false} onRun={onRun} onClose={onClose} />
        );
        const {rerender} = render(menu(0));
        expect(screen.getByRole('menuitem', {name: 'Item 0'})).toHaveFocus();
        rerender(menu(1));
        expect(screen.getByRole('menuitem', {name: 'Item 1'})).toHaveFocus();
        anchor.remove();
    });
});

describe('a menu\'s place', () => {
    it('is where it is laid out first, before an item has the focus, and it is moved from there with the focus in it', () => {
        const anew = watchLayers();
        const menu = open(700);
        expect(anew(menu)).toBe(true);
        expect([menu.style.left, menu.style.top]).toEqual(['8px', '6px']);
        expect(screen.getByRole('menuitem', {name: 'Item 0'})).toHaveFocus();
        const moved = watchLayers();
        (document.getElementById('anchor') as HTMLElement).getBoundingClientRect = () =>
            ({left: 100, right: 140, top: 20, bottom: 40}) as DOMRect;
        fireEvent.scroll(document);
        expect([menu.style.left, menu.style.top]).toEqual(['140px', '46px']);
        expect(moved(menu)).toBe(false);
        expect(screen.getByRole('menuitem', {name: 'Item 0'})).toHaveFocus();
    });
});

describe('a menu taller than the window', () => {
    it('is held by the height that places it before it is measured, so that its end is on the screen', () => {
        // Shorter than 100vh, which on a phone is the window without its bars, and taller than what the bars leave.
        const menu = open(500);
        expect(CONTENT).toBeGreaterThan(500);
        expect(menu.style.getPropertyValue('--local-dimensions-hubv2-window')).toBe('500px');
        expect(reads[0]).toBe(484);
        expect(parseFloat(menu.style.top) + drawn(menu)).toBeLessThanOrEqual(500 - 8);
    });

    it('is held again as the window gets another height', () => {
        const menu = open(700);
        expect(drawn(menu)).toBe(CONTENT);
        window.innerHeight = 320;
        act(() => {
            window.dispatchEvent(new Event('resize'));
        });
        expect(drawn(menu)).toBe(304);
        expect(parseFloat(menu.style.top) + drawn(menu)).toBeLessThanOrEqual(320 - 8);
    });

    it('keeps the item in focus in sight as the window gets lower, and leaves it be as the page scrolls', () => {
        const menu = open(700);
        fireEvent.keyDown(document.activeElement as Element, {key: 'End'});
        expect(sight(menu)).toEqual([0, CONTENT]);
        window.innerHeight = 320;
        act(() => {
            window.dispatchEvent(new Event('resize'));
        });
        expect(document.activeElement).toHaveTextContent('Item 13');
        expect(sight(menu)).toEqual([CONTENT - 304, CONTENT]);
        // Somebody looks at the first ones with the wheel: the page behind it moving is no reason to take them back.
        menu.scrollTop = 0;
        fireEvent.scroll(document);
        expect(menu.scrollTop).toBe(0);
    });

    it('scrolls to the item the arrows reach, and to what is written over the first', () => {
        const menu = open(320);
        expect(sight(menu)).toEqual([0, 304]);
        fireEvent.keyDown(document.activeElement as Element, {key: 'End'});
        expect(document.activeElement).toHaveTextContent('Item 13');
        expect(sight(menu)).toEqual([CONTENT - 304, CONTENT]);
        for (let step = 0; step < 9; step++) {
            fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowUp'});
        }
        expect(document.activeElement).toHaveTextContent('Item 4');
        expect(menu.scrollTop).toBe(HEAD + 4 * ITEM);
        fireEvent.keyDown(document.activeElement as Element, {key: 'Home'});
        expect(menu.scrollTop).toBe(0);
    });

    it('is not moved by its own scroll, and is by the page\'s', () => {
        const menu = open(320);
        const anchor = document.getElementById('anchor') as HTMLElement;
        const asked = jest.spyOn(anchor, 'getBoundingClientRect');
        fireEvent.scroll(menu);
        expect(asked).not.toHaveBeenCalled();
        fireEvent.scroll(document);
        expect(asked).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });
});

describe('an item\'s icon', () => {
    it('turns with the page when its action says so', () => {
        document.body.innerHTML = '<button id="anchor"></button>';
        render(<Menu label="Actions" items={[{id: 'a', label: 'New child', icon: 'fa-indent', turns: true},
            {id: 'b', label: 'Edit', icon: 'fa-pen'}]} anchor={document.getElementById('anchor') as HTMLElement} pane={null} rtl
            mac={false} onRun={onRun} onClose={onClose} />);
        const turned = screen.getAllByRole('menuitem').map((item) =>
            item.querySelector('.local-dimensions-hubv2-chevron') !== null);
        expect(turned).toEqual([true, false]);
    });
});
