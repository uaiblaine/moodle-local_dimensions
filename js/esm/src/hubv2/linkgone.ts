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
 * The competency an address names, met once: core draws the tab again as the page opens, and "Refresh" draws it from the same
 * pane, whose data goes on naming it.
 *
 * What the page knows of it is this module's, since each drawing is another workspace: one that was not here is told once, and one
 * that was here is not told to be missing once somebody has deleted it.
 *
 * @module     local_dimensions/hubv2/linkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {rememberSelection, withCompetency} from './deeplink';

/** The competencies the page's address named and that were dealt with. */
const met = new Set<number>();

/**
 * The link led somewhere.
 *
 * @param {number} id The competency.
 * @returns {void}
 */
export const meetLink = (id: number): void => {
    met.add(id);
};

/**
 * The link leads nowhere: the pane names nothing from now on, nor does the address, unless something else was selected since.
 *
 * @param {HTMLElement|null} pane The tab's pane, whose data the server was asked with.
 * @returns {boolean} Whether that is still to be told.
 */
export const dropLink = (pane: HTMLElement | null): boolean => {
    const id = Number(pane?.dataset.competencyid) || 0;
    if (!pane || id === 0) {
        return false;
    }
    pane.dataset.competencyid = '0';
    if (window.location.href === withCompetency(window.location.href, id)) {
        rememberSelection(null);
    }
    const told = met.has(id);
    met.add(id);
    return !told;
};
