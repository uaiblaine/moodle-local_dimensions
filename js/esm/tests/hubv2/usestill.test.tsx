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
 * Tests for whether the person did anything since a press: what lies under a pointer that did not move came there by itself, and
 * what they brought there did not.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createEvent, fireEvent, renderHook} from '@testing-library/react';
import {useStill} from '../../src/hubv2/usestill';

/**
 * Move the pointer, which jsdom gives no place of its own.
 *
 * @param {number} x Where to.
 * @returns {void}
 */
const move = (x: number): void => {
    const event = createEvent.pointerMove(document.body);
    Object.defineProperties(event, {clientX: {value: x}, clientY: {value: 40}});
    fireEvent(document.body, event);
};

it('is so from a press on, for as long as the pointer stays within what a still hand goes', () => {
    const {result} = renderHook(() => useStill());
    expect(result.current.still()).toBe(false);
    result.current.pressed({x: 100, y: 40});
    move(104);
    expect(result.current.still()).toBe(true);
    // Away and back again is a person who went there.
    move(120);
    move(100);
    expect(result.current.still()).toBe(false);
    result.current.pressed({x: 100, y: 40});
    expect(result.current.still()).toBe(true);
});

/** Something a person does. */
type Deed = () => void;

it.each<[string, Deed]>([
    ['the wheel', () => fireEvent.wheel(document.body)],
    ['a finger that scrolls', () => fireEvent.touchMove(document.body)],
    ['a key', () => fireEvent.keyDown(document.body, {key: 'ArrowDown'})],
])('is over with %s, which brings something else under the pointer', (name, does) => {
    const {result, unmount} = renderHook(() => useStill());
    result.current.pressed({x: 100, y: 40});
    does();
    expect(result.current.still()).toBe(false);
    // Nobody listens once it is gone.
    result.current.pressed({x: 100, y: 40});
    unmount();
    does();
    expect(result.current.still()).toBe(true);
});
