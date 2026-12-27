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
 * Tests for what scrolls in a window that holds a list.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {scrollerOf} from '../../src/hubv2/listscroll';
import {LOW} from '../../src/hubv2/visibleheight';

it('is the list, and the whole window where the browser\'s is low', () => {
    document.body.innerHTML = '<div id="veil"><div role="dialog"><div id="list"></div></div></div><div id="alone"></div>';
    const [veil, list, alone] = ['veil', 'list', 'alone'].map((id) => document.getElementById(id));
    expect(scrollerOf(list)).toBe(list);
    veil?.classList.add(LOW);
    expect(scrollerOf(list)).toBe(document.querySelector('[role="dialog"]'));
    expect(scrollerOf(alone)).toBe(alone);
    expect(scrollerOf(null)).toBeNull();
});
