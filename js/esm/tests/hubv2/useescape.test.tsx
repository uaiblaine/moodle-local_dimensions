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
 * Tests for the Escape that ends the area tool or the picks: once for each, after what comes before them, and from anywhere.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {useEscape} from '../../src/hubv2/useescape';

const NOTHING = {layer: false, field: false, line: false, first: false, mode: false, move: false, area: false, picks: false};
let facts = NOTHING;
const ends = {area: jest.fn(), picks: jest.fn()};

/**
 * Press Escape with the focus on nothing.
 *
 * @param {boolean} repeat Whether it is held down.
 * @returns {object} The key event.
 */
const press = (repeat: boolean = false): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true, repeat});
    document.body.dispatchEvent(event);
    return event;
};

beforeEach(() => {
    [ends.area, ends.picks].forEach((end) => end.mockReset());
    ends.area.mockImplementation(() => {
        facts = {...facts, area: false};
    });
    renderHook(() => useEscape(true, {uses: () => facts, ends}));
});

describe('an Escape', () => {
    it('ends the tool, and the next one the picks', () => {
        facts = {...NOTHING, area: true, picks: true};
        expect(press().defaultPrevented).toBe(true);
        expect([ends.area.mock.calls.length, ends.picks.mock.calls.length]).toEqual([1, 0]);
        press();
        expect(ends.picks).toHaveBeenCalledTimes(1);
    });

    it.each(['layer', 'field', 'line', 'first', 'mode', 'move'] as const)('is for what comes before them: %s', (before) => {
        facts = {...NOTHING, picks: true, area: true, [before]: true};
        expect(press().defaultPrevented).toBe(false);
        expect(ends.area).not.toHaveBeenCalled();
        expect(ends.picks).not.toHaveBeenCalled();
    });

    it('held down, or taken by somebody, ends nothing', () => {
        facts = {...NOTHING, picks: true};
        press(true);
        const taker = (event: Event): void => event.preventDefault();
        document.body.addEventListener('keydown', taker);
        press();
        document.body.removeEventListener('keydown', taker);
        expect(ends.picks).not.toHaveBeenCalled();
    });
});
