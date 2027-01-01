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
 * What a zoom leaves of a card: all of it, its name alone at a size that is read, or its colour (Design System D210).
 *
 * The name is as large on the screen at any zoom of its step, so a map of another size gives it more room or less, and never
 * smaller letters. From furthest off only the first level has names, each over its card and what is beside it.
 *
 * What is only another size or another direction of the same parts is the stylesheet's, by the step it divides by
 * (viewportfeed.ZOOM_STEPS), which the canvas has as an attribute (usezoom.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardstep
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Viewport} from './keynav';
import {HAIR} from './viewportfeed';

/** What is left of a card. */
export type CardStep = 'whole' | 'names' | 'blocks';

/** The least zoom of a whole card, and that of a name. The second is a step of the stylesheet's too: both change at once. */
export const WHOLE_FROM = 0.62;
export const NAMES_FROM = 0.34;

/**
 * What a zoom leaves of a card.
 *
 * @param {number} zoom The map's zoom.
 * @returns {string} The step.
 */
export const stepOf = (zoom: number): CardStep => {
    const near = zoom + HAIR;
    if (near >= WHOLE_FROM) {
        return 'whole';
    }
    return near >= NAMES_FROM ? 'names' : 'blocks';
};

/**
 * The same of a view, for who follows it (useviewvalue.ts).
 *
 * @param {object} view The view.
 * @returns {string} The step.
 */
export const stepAt = (view: Viewport): CardStep => stepOf(view.zoom);

/**
 * Whether a card has the button that opens its children. What is pressed is never under 24 px on the screen, nor under 44 for a
 * finger, which a card is not as tall as from where it shows its name alone.
 *
 * @param {string} step The step.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @returns {boolean} Whether it has. The current one's stands at the map's foot elsewhere.
 */
export const opensOnCard = (step: CardStep, coarse: boolean): boolean => step === 'whole' || (step === 'names' && !coarse);

/** The least zoom at which a row of a board has that button, for a mouse and for a finger: a row is 48 px tall there. */
export const ROW_OPENS_FROM = {fine: 0.5, coarse: 0.92};

/**
 * The same of a row of a board.
 *
 * @param {number} zoom The map's zoom.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @returns {boolean} Whether it has.
 */
export const opensOnRow = (zoom: number, coarse: boolean): boolean =>
    zoom + HAIR >= (coarse ? ROW_OPENS_FROM.coarse : ROW_OPENS_FROM.fine);
