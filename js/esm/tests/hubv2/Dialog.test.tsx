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
