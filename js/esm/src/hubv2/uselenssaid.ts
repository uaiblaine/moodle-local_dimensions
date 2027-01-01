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
 * Says a lens once it is on, whatever turned it on: the menu, the palette, the framework's summary.
 *
 * Once for each lens, or measure of the usage one, and never for the lens the page opened with. While the answer is on its way
 * nothing is said, and an answer read again later is not news.
 *
 * @module     local_dimensions/hubv2/uselenssaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {Lens, Measure} from './insights';
import {legendSaid} from './legendview';
import type {LegendView} from './legendview';
import type {Labels} from './strings';

/**
 * What tells two choices apart.
 *
 * @param {string} lens The lens.
 * @param {string} measure The measure, which only the usage lens has.
 * @returns {string} The choice.
 */
const choiceOf = (lens: Lens, measure: Measure): string => (lens === 'usage' ? `${lens} ${measure}` : lens);

/**
 * Announce the lens.
 *
 * @param {object} labels The labels.
 * @param {string} lens The lens.
 * @param {string} measure The measure.
 * @param {object|null} view Its legend.
 * @param {Function} say Says it to assistive technology.
 * @param {boolean} muted Whether what turned it on says so itself: nothing is said of it then, nor later.
 * @returns {void}
 */
export const useLensSaid = (
    labels: Labels, lens: Lens, measure: Measure, view: LegendView | null, say: (words: string) => void,
    muted: boolean = false,
): void => {
    const choice = choiceOf(lens, measure);
    const said = useRef(choice);
    const latest = useRef(say);
    latest.current = say;
    useEffect(() => {
        if (muted) {
            said.current = choice;
            return;
        }
        if (choice === said.current || (view && view.status !== 'ready')) {
            return;
        }
        said.current = choice;
        latest.current(legendSaid(labels, lens, view));
    }, [labels, choice, lens, view, muted]);
};
