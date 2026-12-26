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
 * Tests for the live region: the same words twice are two changes of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import type {ReactNode} from 'react';
import {useAnnouncer} from '../../src/hubv2/useannouncer';

let announce: (message: string) => void;
let frame: FrameRequestCallback | null = null;

/**
 * The region.
 *
 * @returns {ReactNode} The region.
 */
const Region = (): ReactNode => {
    const said = useAnnouncer();
    announce = said.announce;
    return <div aria-live="polite">{said.words}</div>;
};

/**
 * What the region has.
 *
 * @returns {string} The words.
 */
const words = (): string => document.querySelector('[aria-live]')?.textContent ?? '';

/**
 * Let the next frame come.
 *
 * @returns {void}
 */
const paint = (): void => act(() => {
    const due = frame;
    frame = null;
    due?.(0);
});

beforeEach(() => {
    frame = null;
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
        frame = callback;
        return 1;
    });
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {
        frame = null;
    });
    render(<Region />);
});
afterEach(() => jest.restoreAllMocks());

describe('the live region', () => {
    it('is emptied before it says the same again', () => {
        act(() => announce('Changed on 2.'));
        expect([words(), frame]).toEqual(['Changed on 2.', null]);
        act(() => announce('Changed on 2.'));
        expect(words()).toBe('');
        paint();
        expect(words()).toBe('Changed on 2.');
    });

    it('says something else at once, which what was about to be said again does not cover', () => {
        act(() => announce('Changed on 2.'));
        act(() => announce('Changed on 2.'));
        act(() => announce('Selection cleared.'));
        paint();
        expect(words()).toBe('Selection cleared.');
        act(() => announce(''));
        expect([words(), frame]).toEqual(['', null]);
    });
});
