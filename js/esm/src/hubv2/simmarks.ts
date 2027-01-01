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
 * What each item shows while a rule is simulated. For now a plain mark: a word on what is proficient, and by the pointer what a
 * press does.
 *
 * Each look is one object for every item that has it, so that a press draws again the few cards it changes.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {LinkLook} from './linkmode';
import type {Simulation} from './simulation';
import type {Labels} from './strings';
import {ROOT} from './tree';

/**
 * How each item looks.
 *
 * @param {object} labels The labels.
 * @param {object} sim What follows from the marks.
 * @returns {Function} Tells it of an item, ROOT for the structure.
 */
export const simLooks = (labels: Labels, {marked, byrule}: Pick<Simulation, 'marked' | 'byrule'>): ((id: number) => LinkLook) => {
    const [mine, done] = [labels.hubv2_sim_ismarked, labels.hubv2_sim_isdone];
    const refused: LinkLook = {look: 'refused', words: labels.hubv2_sim_structure, said: labels.hubv2_sim_structure};
    const open: LinkLook = {look: 'open', words: labels.hubv2_sim_press, said: ''};
    const taken: LinkLook = {look: 'told', words: labels.hubv2_sim_unpress, said: mine, part: mine};
    const completed: LinkLook = {look: 'told', words: labels.hubv2_sim_already, said: done, part: done};
    return (id) => {
        if (id === ROOT) {
            return refused;
        }
        if (marked.has(id)) {
            return taken;
        }
        return byrule.has(id) ? completed : open;
    };
};
