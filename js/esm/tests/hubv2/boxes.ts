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
 * Boxes of cards for the tests of what reads them.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Rect} from '../../src/hubv2/keynav';
import {CARD} from '../../src/hubv2/layout';
import type {Point} from '../../src/hubv2/layout';

/**
 * A card at each place, as large as every card of the columns where it says nothing else.
 *
 * @param {object} places The places, by key.
 * @returns {object} The boxes, by key.
 */
export const boxesAt = (places: Record<string, Point & Partial<Rect>>): Record<string, Rect> =>
    Object.fromEntries(Object.entries(places).map(([key, place]) => [key, {...CARD, ...place}]));
