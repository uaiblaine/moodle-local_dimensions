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
 * When a map is a large one: past it only the cards in sight are made (mapnodes.ts), and the view goes straight to where it is led
 * (motion.ts).
 *
 * One number for whatever is another matter on a large map: up to it a map has every card in the page, where the page's own search,
 * a screen reader and a test find each of them. A tree with more rows than that lays out only those in sight, and keeps every one
 * in the page (Outline.tsx).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapsize
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The most cards a map has all in the page, the structure's own and the "load more" ones among them. */
export const MANY = 200;

/**
 * Whether a map is a large one.
 *
 * @param {number} cards How many cards it has.
 * @returns {boolean} Whether it is.
 */
export const isMany = (cards: number): boolean => cards > MANY;
