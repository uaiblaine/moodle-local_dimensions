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
 * Tests for the imports whose window was closed: until when the page says that one goes on.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {OUT_FOR, leaveImport, useImporting} from '../../src/hubv2/importing';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('an import that goes on without its window', () => {
    it('is said to until the last of them has ended, each once', () => {
        const {result} = renderHook(() => useImporting());
        const lost = jest.fn();
        expect(result.current).toBe(false);
        const ends: (() => void)[] = [];
        act(() => {
            ends.push(leaveImport(lost), leaveImport(lost));
        });
        expect(result.current).toBe(true);
        act(() => {
            ends[0]();
            ends[0]();
        });
        expect(result.current).toBe(true);
        act(() => ends[1]());
        expect(result.current).toBe(false);
        act(() => {
            jest.advanceTimersByTime(OUT_FOR);
        });
        expect(lost).not.toHaveBeenCalled();
    });

    it('is taken for lost when no answer ever comes, and told once', () => {
        const {result} = renderHook(() => useImporting());
        const lost = jest.fn();
        let end: () => void = () => undefined;
        act(() => {
            end = leaveImport(lost);
        });
        act(() => {
            jest.advanceTimersByTime(OUT_FOR - 1);
        });
        expect([result.current, lost.mock.calls.length]).toEqual([true, 0]);
        act(() => {
            jest.advanceTimersByTime(1);
        });
        expect([result.current, lost.mock.calls.length]).toEqual([false, 1]);
        // The answer that comes after all takes nothing out twice.
        act(() => end());
        expect(result.current).toBe(false);
        act(() => {
            end = leaveImport(lost);
        });
        expect(result.current).toBe(true);
        act(() => end());
    });
});
