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
 * Tests for the open dialogues: the one under another is out of reach, and the page is held until the last window lets go of it.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {enter} from '../../src/hubv2/dialogstack';

const HELD = 'local-dimensions-hubv2-held';

/**
 * Something on the page's body.
 *
 * @returns {HTMLElement} It.
 */
const part = (): HTMLElement => document.body.appendChild(document.createElement('div'));

/**
 * Which of some parts are inert.
 *
 * @param {Array} parts The parts.
 * @returns {Array} Whether each is.
 */
const inert = (...parts: HTMLElement[]): boolean[] => parts.map((one) => one.hasAttribute('inert'));

describe('dialogues one over another', () => {
    it('leave the last one alone within reach, whichever goes first', () => {
        const [a, b, c] = [part(), part(), part()];
        const first = enter(a);
        expect(inert(a, b, c)).toEqual([false, false, false]);
        const second = enter(b);
        const third = enter(c);
        expect(inert(a, b, c)).toEqual([true, true, false]);
        // The one in the middle: the last is still the last.
        second();
        expect(inert(a, b, c)).toEqual([true, false, false]);
        third();
        expect(inert(a, b, c)).toEqual([false, false, false]);
        first();
    });
});

describe('the page behind', () => {
    it.each([[0, 1], [1, 0]])('is held until the last window lets go of it (%i first)', (one, other) => {
        const page = part();
        const leaves = [enter(part(), page), enter(part(), page)];
        expect([...inert(page), document.body.classList.contains(HELD)]).toEqual([true, true]);
        leaves[one]();
        expect([...inert(page), document.body.classList.contains(HELD)]).toEqual([true, true]);
        leaves[other]();
        expect([...inert(page), document.body.classList.contains(HELD)]).toEqual([false, false]);
        expect(document.body.style.getPropertyValue('--local-dimensions-hubv2-scrollbar')).toBe('');
    });

    it('is not held by a dialogue that holds none, nor let go of by it', () => {
        const page = part();
        const question = enter(part());
        expect(document.body.classList.contains(HELD)).toBe(false);
        const window = enter(part(), page);
        question();
        expect([...inert(page), document.body.classList.contains(HELD)]).toEqual([true, true]);
        window();
    });

    it('stays inert when somebody else had made it so', () => {
        const page = part();
        page.setAttribute('inert', '');
        enter(part(), page)();
        expect(inert(page)).toEqual([true]);
    });
});
