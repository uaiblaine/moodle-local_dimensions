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
 * Tests for the workspace over the whole page, and for the Escape that gives the page back.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import type {EscapeFacts} from '../../src/hubv2/escape';
import {useExpanded} from '../../src/hubv2/useexpanded';

/** What an Escape could be for, as the workspace says it at that moment. */
let uses: Omit<EscapeFacts, 'expanded'>;

/** Ends what the Escape is for, as the workspace does: before the page hears the key. */
let act: (() => void) | null;

/**
 * A workspace with one button.
 *
 * @param {object} props Whether it starts expanded.
 * @returns {ReactNode} It.
 */
const Workspace = ({expanded}: {expanded: boolean}): ReactNode => {
    const root = useRef<HTMLDivElement>(null);
    const [on, setOn] = useState(expanded);
    useExpanded(root, on, {uses: () => uses, leave: () => setOn(false)});
    return <div ref={root} data-testid="workspace" data-on={on} onKeyDown={() => act?.()}><button type="button">In</button></div>;
};

/**
 * Draw the workspace beside something of the page's.
 *
 * @param {boolean} expanded Whether it starts expanded.
 * @returns {object} The button in it, the element of the page, whether it is expanded, and what takes it away.
 */
const page = (expanded: boolean = true) => {
    const view = render(<><p>Page</p><Workspace expanded={expanded} /></>);
    return {
        button: view.getByText('In'), beside: view.getByText('Page'), unmount: view.unmount,
        on: () => view.getByTestId('workspace').dataset.on === 'true',
    };
};

beforeEach(() => {
    uses = {layer: false, field: false, move: false, picks: false};
    act = null;
});

describe('the workspace over the page', () => {
    it('gives the page back on an Escape that is nobody else\'s', () => {
        const {button, beside, on} = page();
        expect(beside).toHaveAttribute('inert');
        fireEvent.keyDown(button, {key: 'a'});
        expect(on()).toBe(true);
        fireEvent.keyDown(button, {key: 'Escape'});
        expect(on()).toBe(false);
        expect(beside).not.toHaveAttribute('inert');
    });

    it('keeps the page on the Escape that ends something else, which is over by the time the page hears it', () => {
        const {button, on} = page();
        uses.picks = true;
        act = () => {
            uses.picks = false;
        };
        fireEvent.keyDown(button, {key: 'Escape'});
        expect([uses.picks, on()]).toEqual([false, true]);
        fireEvent.keyDown(button, {key: 'Escape'});
        expect(on()).toBe(false);
    });

    it('keeps the page while an Escape is held down', () => {
        const {button, on} = page();
        fireEvent.keyDown(button, {key: 'Escape', repeat: true});
        expect(on()).toBe(true);
    });

    it('keeps the page on an Escape that somebody took', () => {
        const {button, on} = page();
        button.addEventListener('keydown', (event) => event.preventDefault(), {once: true});
        fireEvent.keyDown(button, {key: 'Escape'});
        expect(on()).toBe(true);
    });

    it('lets go of the page when the workspace goes', () => {
        const outside = document.body.appendChild(document.createElement('nav'));
        const {unmount} = page();
        expect(outside).toHaveAttribute('inert');
        unmount();
        expect(outside).not.toHaveAttribute('inert');
        outside.remove();
    });

    it('touches nothing when it is not expanded', () => {
        const {beside, button} = page(false);
        expect(beside).not.toHaveAttribute('inert');
        expect(fireEvent.keyDown(button, {key: 'Escape'})).toBe(true);
    });
});
