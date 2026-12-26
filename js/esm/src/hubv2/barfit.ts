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
 * How much the workspace's bar says: the steps by which its words give way, and which of them it stands at.
 *
 * The bar is one line, and the words of two languages, a long name or a lens change what it needs. So nothing is worked out
 * from a width: the bar is drawn at each step in turn until its parts fit (usebarfit.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/barfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * What gives way at each step, those before it included. The stylesheet hides it by the bar's `data-step`: a word goes on being
 * the name of its control, and the control's tooltip says it from then on.
 */
export const STEPS = [
    // Everything is said.
    'whole',
    // The words of the lens and of the check.
    'tools',
    // Those of the views, and of a hidden structure.
    'views',
    // The context's name.
    'context',
    // The search's field, for which a button stands.
    'search',
] as const;

/** The classes of a control of the bar with a tooltip: it opens downwards, since what is around the workspace clips it upwards. */
export const BAR_TIP = 'local-dimensions-tip local-dimensions-tip-bottom';

/** The step from which the search is a button, which is the last one. */
export const SEARCH_STEP = STEPS.indexOf('search');

/**
 * The first step at which the bar fits its room; the last one when none does, and it is then as short as it can be.
 *
 * @param {Function} fits Whether the bar fits, drawn at a step.
 * @returns {number} The step.
 */
export const firstFit = (fits: (step: number) => boolean): number => {
    const step = STEPS.findIndex((name, index) => fits(index));
    return step < 0 ? STEPS.length - 1 : step;
};
