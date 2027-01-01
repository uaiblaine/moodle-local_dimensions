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
 * Tests for a dialogue drawn beside another: the keys of the one over are its own, and the focus goes back into the one under.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import Dialog from '../../src/hubv2/Dialog';

const closed = jest.fn();

/**
 * A dialogue with a title and two buttons.
 *
 * @param {object} props Its name, and whether it holds a form.
 * @returns {ReactNode} The dialogue.
 */
const Box = ({name, form = false}: {name: string, form?: boolean}): ReactNode => {
    const title = useRef<HTMLHeadingElement>(null);
    return (
        <Dialog labelledby={`${name}-title`} className="box" initialFocus={title} returnTo="opener"
            holds={form ? 'form' : 'controls'} onClose={() => closed(name)} onLostFocus={() => closed(`${name} lost`)}>
            <h2 id={`${name}-title`} ref={title} tabIndex={-1} data-region="title">{name}</h2>
            <button type="button">{`${name} first`}</button>
            <button type="button">{`${name} last`}</button>
        </Dialog>
    );
};

/**
 * A button.
 *
 * @param {string} name Its name.
 * @returns {HTMLElement} It.
 */
const button = (name: string): HTMLElement => screen.getByRole('button', {name});

beforeEach(() => {
    closed.mockReset();
});

describe('a dialogue over another', () => {
    it('has its Tab and its Escape to itself, and gives the focus back to the control of the one under', () => {
        const {rerender} = render(<Box name="under" form />);
        button('under last').focus();
        rerender(<><Box name="under" form /><Box name="over" /></>);
        const title = screen.getByRole('heading', {name: 'over'});
        expect(document.activeElement).toBe(title);
        expect(button('under last').closest('[inert]')).not.toBeNull();
        fireEvent.keyDown(title, {key: 'Tab', shiftKey: true});
        expect(document.activeElement).toBe(button('over last'));
        fireEvent.keyDown(button('over last'), {key: 'Tab'});
        expect(document.activeElement).toBe(button('over first'));
        fireEvent.keyDown(button('over first'), {key: 'Escape'});
        expect(closed.mock.calls).toEqual([['over']]);
        rerender(<Box name="under" form />);
        expect(document.activeElement).toBe(button('under last'));
        expect(button('under last').closest('[inert]')).toBeNull();
    });

    it('is found by its title, as each of core\'s is', () => {
        render(<Box name="alone" />);
        expect(screen.getByRole('heading', {name: 'alone'}).closest('[data-region="modal"]')).toBe(screen.getByRole('dialog'));
    });
});

describe('the page behind a dialogue', () => {
    const scrollTo = jest.fn();

    /**
     * Move the page, as a browser does.
     *
     * @param {number} top Where to.
     * @returns {void}
     */
    const scroll = (top: number): void => {
        Object.defineProperty(window, 'scrollY', {value: top, configurable: true});
        fireEvent.scroll(window);
    };

    /**
     * A page 120 px down, with a button and, once asked for, a dialogue with a field over it.
     *
     * @param {object} props Whether the dialogue is open, and whether its title has the focus first, and not its field.
     * @returns {ReactNode} The page.
     */
    const Page = ({open, titled = false}: {open: boolean, titled?: boolean}): ReactNode => {
        const field = useRef<HTMLInputElement>(null);
        const title = useRef<HTMLHeadingElement>(null);
        return (
            <>
                <button type="button">opener</button>
                {open ? (
                    <Dialog labelledby="t" className="box" initialFocus={titled ? title : field} returnTo="opener" holds="form"
                        onClose={jest.fn()} onLostFocus={jest.fn()}>
                        <h2 id="t" ref={title} tabIndex={-1}>Form</h2><input ref={field} aria-label="field" />
                    </Dialog>
                ) : null}
            </>
        );
    };

    /**
     * Open it, do something, and close it.
     *
     * @param {Function} during What happens meanwhile.
     * @param {boolean} titled Whether its title has the focus first.
     * @returns {Array} Where the page was put.
     */
    const after = (during: () => void, titled = false): unknown[] => {
        scroll(120);
        scrollTo.mockReset();
        const {rerender, unmount} = render(<Page open={false} />);
        button('opener').focus();
        rerender(<Page open titled={titled} />);
        during();
        scrollTo.mockImplementation(() => {
            // Before the focus returns, or the browser would bring what has it into sight from where the keyboard left the page.
            expect(document.activeElement).not.toBe(button('opener'));
        });
        rerender(<Page open={false} />);
        expect(document.activeElement).toBe(button('opener'));
        unmount();
        return scrollTo.mock.calls.map(([to]) => to.top);
    };

    beforeEach(() => {
        window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
        Object.defineProperty(window, 'scrollY', {value: 0, configurable: true});
    });

    it('is put back where a phone\'s keyboard took it from, before the focus returns', () => {
        expect(after(() => {
            fireEvent.pointerDown(screen.getByRole('textbox'));
            scroll(420);
        })).toEqual([120]);
    });

    it('is left where it is when nothing moved it, and where a person scrolled it, before the keyboard or after', () => {
        expect(after(() => undefined)).toEqual([]);
        expect(after(() => {
            fireEvent.wheel(document.body);
            scroll(420);
        })).toEqual([]);
        expect(after(() => {
            scroll(420);
            fireEvent.pointerDown(document.body);
            fireEvent.touchMove(document.body);
            scroll(600);
            fireEvent.pointerDown(document.body);
            scroll(640);
        })).toEqual([]);
        // A finger that moved the form, and not the page, is not what moves the page after the next press.
        expect(after(() => {
            fireEvent.touchMove(screen.getByRole('dialog'));
            fireEvent.pointerDown(screen.getByRole('textbox'));
            scroll(420);
        })).toEqual([120]);
        // The arrows of a field are the field's.
        expect(after(() => {
            fireEvent.keyDown(screen.getByRole('textbox'), {key: 'ArrowDown'});
            scroll(420);
        })).toEqual([120]);
    });

    it('is left where it is by what no keyboard came for: before any field had the focus, or with none at all', () => {
        expect(after(() => scroll(420), true)).toEqual([]);
        expect(after(() => {
            scroll(420);
            screen.getByRole('textbox').focus();
        }, true)).toEqual([]);
        // The browser tells of a scroll a frame later: closed before that, the page has moved and nothing was heard.
        expect(after(() => {
            Object.defineProperty(window, 'scrollY', {value: 420, configurable: true});
        }, true)).toEqual([]);
        // The same dialogue, with the field pressed first.
        expect(after(() => {
            screen.getByRole('textbox').focus();
            scroll(420);
        }, true)).toEqual([120]);
    });
});
