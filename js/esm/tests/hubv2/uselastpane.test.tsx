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
 * Tests for the pane last acted in: what Tab only crosses is not it, and has the toolbar all the same.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen} from '@testing-library/react';
import {useState} from 'react';
import type {ReactNode} from 'react';
import {useLastPane} from '../../src/hubv2/uselastpane';

/**
 * The two panes and the dock after them, whose button gives the focus to the pane last acted in, as "Clear selection" does.
 *
 * @returns {ReactNode} The page.
 */
const Page = (): ReactNode => {
    const {last, acted, act, arrive, press} = useLastPane();
    const [picked, setPicked] = useState(0);
    const pane = (name: 'outline' | 'map'): ReactNode => (
        <div onFocus={() => arrive(name)} onClick={() => act(name)}
            onKeyDown={(event) => {
                press(name, event.key);
                setPicked((count) => count + (event.key === ' ' ? 1 : 0));
            }}>
            <button type="button">{name}</button>
        </div>
    );
    return (
        <div data-acted={acted}>
            {pane('outline')}
            {pane('map')}
            <button type="button" onClick={() => screen.getByRole('button', {name: last.current ?? 'nowhere'}).focus()}>
                {`clear ${picked}`}
            </button>
        </div>
    );
};

/**
 * Press Tab, which gives the focus to the next button.
 *
 * @param {string|RegExp} name The button.
 * @returns {void}
 */
const tabTo = (name: string | RegExp): void => {
    const from = document.activeElement as Element;
    fireEvent.keyDown(from, {key: 'Tab'});
    act(() => screen.getByRole('button', {name}).focus());
    fireEvent.keyUp(document.activeElement as Element, {key: 'Tab'});
};

/**
 * The button that has the focus.
 *
 * @returns {string} Its words.
 */
const focused = (): string => document.activeElement?.textContent ?? '';

/** Something done in a pane, by its name. */
type Use = [string, () => void];

describe('the pane last acted in', () => {
    beforeEach(() => {
        render(<Page />);
        act(() => screen.getByRole('button', {name: 'outline'}).focus());
        fireEvent.keyDown(document.activeElement as Element, {key: ' '});
        fireEvent.keyUp(document.activeElement as Element, {key: ' '});
    });

    it('is where something was picked, though Tab crossed the map on its way to the dock', () => {
        tabTo('map');
        expect(document.querySelector('[data-acted]')?.getAttribute('data-acted')).toBe('map');
        tabTo(/clear/);
        fireEvent.click(document.activeElement as Element);
        expect(focused()).toBe('outline');
    });

    it.each<Use>([
        ['a key', () => fireEvent.keyDown(document.activeElement as Element, {key: 'ArrowDown'})],
        ['a key of the whole workspace', () => fireEvent.keyDown(document.activeElement as Element, {key: 'F8'})],
        ['a press', () => fireEvent.click(document.activeElement as Element)],
    ])('is the map once it is used there: %s', (_, use) => {
        tabTo('map');
        use();
        tabTo(/clear/);
        fireEvent.click(document.activeElement as Element);
        expect(focused()).toBe('map');
    });

    it('is not one that Shift only went by', () => {
        tabTo('map');
        fireEvent.keyDown(document.activeElement as Element, {key: 'Shift'});
        tabTo(/clear/);
        fireEvent.click(document.activeElement as Element);
        expect(focused()).toBe('outline');
    });

    it('is the one the workspace gives the focus to', () => {
        act(() => screen.getByRole('button', {name: 'map'}).focus());
        tabTo(/clear/);
        fireEvent.click(document.activeElement as Element);
        expect(focused()).toBe('map');
    });
});
