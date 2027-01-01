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
 * Tests for which card has the focus by nobody's doing as a mode begins.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useGivenFocus} from '../../src/hubv2/usegivenfocus';

const stage = () => renderHook(({over}) => useGivenFocus(over), {initialProps: {over: false}});

it('is the one it was given to, until the focus is on another, and not as it comes back', () => {
    const {result} = stage();
    act(() => result.current.give('f'));
    act(() => result.current.came('f'));
    expect(result.current.given).toBe('f');
    act(() => result.current.came('c1'));
    act(() => result.current.came('f'));
    expect(result.current.given).toBeNull();
});

it('is nobody once a press is refused or the mode is over, also after that', () => {
    const {result, rerender} = stage();
    act(() => result.current.give('f'));
    rerender({over: true});
    expect(result.current.given).toBeNull();
    rerender({over: false});
    expect(result.current.given).toBeNull();
});
