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
 * What lies over what on the map, written once: the frames round a part of it, the tree's lines, the crowd of the relations' lines,
 * the lines of their own, what marks one of them, and the cards.
 *
 * They all share one stacking context, the library's zoomed layer. Each line of its own is an element with its number; the crowd
 * and the marks are in the layer that comes after all of those, and the cards after that one, so the two that are over the lines
 * need none, and what lies under them has to say so.
 *
 * @module     local_dimensions/hubv2/maplayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The layers, the lowest first. The marks and the cards are at the lines' own level, and come after them. */
export const LAYERS = {frames: -3, tree: -2, crowd: -1, lines: 0} as const;
