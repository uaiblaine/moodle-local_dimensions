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
 * Tests for who answers when the tab is about to draw itself again.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {REDRAW_EVENT} from '../../src/hubv2/selection';
import {useRedraw} from '../../src/hubv2/useredraw';

/**
 * Ask as the tab does (whenNothingIsOpen() in amd/src/central/structure.js).
 *
 * @param {Function} task What draws.
 * @returns {boolean} Whether nobody took it, and the tab would draw at once.
 */
const ask = (task: () => void): boolean =>
    document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}));

describe('a workspace on the page', () => {
    it('takes what is to be drawn: at once with nothing open, else once it is closed', () => {
        const order: string[] = [];
        const task = (): number => order.push('drawn');
        const before = (): number => order.push('before');
        const {rerender, unmount, result} = renderHook(({open}) => useRedraw({busy: () => open, before}, [open]),
            {initialProps: {open: false}});
        act(() => {
            expect(ask(task)).toBe(false);
        });
        expect(order).toEqual(['before', 'drawn']);
        expect(result.current).toBe(false);

        rerender({open: true});
        act(() => {
            expect(ask(task)).toBe(false);
        });
        rerender({open: true});
        expect(order).toHaveLength(2);
        // And says that it waits, for whoever has something to do about it.
        expect(result.current).toBe(true);
        rerender({open: false});
        expect(order).toEqual(['before', 'drawn', 'before', 'drawn']);
        expect(result.current).toBe(false);

        // Once it is gone nobody answers for it.
        unmount();
        expect(ask(task)).toBe(true);
        expect(order).toHaveLength(4);
    });
});
