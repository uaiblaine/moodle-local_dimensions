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
 * Tests for the room that the window leaves the page's text.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useTextRoom} from '../../src/hubv2/usetextroom';

const size = (width: number, height: number, text: number): void => {
    Object.defineProperty(window, 'innerWidth', {value: width, configurable: true});
    Object.defineProperty(window, 'innerHeight', {value: height, configurable: true});
    document.documentElement.style.fontSize = `${text}px`;
};
afterEach(() => size(1024, 768, 16));

it.each([
    ['a phone that lies down', 932, 430, 16, [true, false]], ['one that stands', 390, 800, 16, [false, false]],
    ['a small one', 320, 640, 16, [false, false]], ['a small one with large letters', 320, 800, 24, [false, true]],
    ['a desk', 1366, 768, 16, [false, false]], ['a desk with larger letters', 1366, 768, 24, [false, false]],
    ['a desk with letters twice as large', 1366, 768, 32, [true, false]],
] as const)('is by the size of the letters, and not of the window alone: %s', (what, width, height, text, [low, slim]) => {
    size(width, height, text);
    expect(renderHook(() => useTextRoom(true)).result.current).toEqual({low, slim});
});

it('follows the window and the letters, for as long as anybody asks', () => {
    const {result, rerender} = renderHook(({on}) => useTextRoom(on), {initialProps: {on: true}});
    expect(result.current.low).toBe(false);
    size(844, 390, 16);
    act(() => {
        window.dispatchEvent(new Event('resize'));
    });
    expect(result.current.low).toBe(true);
    rerender({on: false});
    expect(result.current.low).toBe(false);
    size(1366, 768, 32);
    rerender({on: true});
    expect(result.current.low).toBe(true);
});
