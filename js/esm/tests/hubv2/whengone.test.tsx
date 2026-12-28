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
 * Tests for closing what is open for something that is not there any more.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import {useClosedOver} from '../../src/hubv2/whengone';

it('closes it once, as it goes missing, with what closes it by then', () => {
    const [old, close] = [jest.fn(), jest.fn()];
    const {rerender} = renderHook(({missing, how}) => useClosedOver(missing, how), {initialProps: {missing: false, how: old}});
    expect(old).not.toHaveBeenCalled();
    rerender({missing: true, how: close});
    rerender({missing: true, how: close});
    expect([old.mock.calls.length, close.mock.calls.length]).toEqual([0, 1]);
    rerender({missing: false, how: close});
    rerender({missing: true, how: close});
    expect(close).toHaveBeenCalledTimes(2);
});
