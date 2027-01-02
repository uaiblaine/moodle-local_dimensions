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
 * Where a competency goes in a template's order, and what the person did to that order which is not stored yet.
 *
 * A place is the two neighbours the person saw, never a number: the server takes the same two (local\template_order slot()), so a
 * colleague's change meanwhile shifts nothing. What is being written lies over what was read, one after the other, so one that is
 * refused goes alone and the others stay.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/order
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Laid, Spot, TemplateCompetency} from './types';

/**
 * How many come before a place.
 *
 * @param {Array} rest The order, without the one that goes there.
 * @param {object} spot The place.
 * @returns {number|null} How many, null when neither neighbour is there.
 */
export const slotOf = (rest: number[], {after, before}: Spot): number | null => {
    if (after === 0) {
        return 0;
    }
    const above = rest.findIndex((id) => id === after);
    const below = rest.findIndex((id) => id === before);
    if (above >= 0) {
        return above + 1;
    }
    return below >= 0 ? below : null;
};

/**
 * The place with so many before it.
 *
 * @param {Array} ids The order, with the one that goes there.
 * @param {number} id The one that goes there.
 * @param {number} at How many come before it then.
 * @returns {object|null} The place, null for none.
 */
export const spotAt = (ids: number[], id: number, at: number): Spot | null => {
    const rest = ids.filter((one) => one !== id);
    return at < 0 || at > rest.length ? null : {after: rest[at - 1] ?? 0, before: rest[at] ?? null};
};

/**
 * Whether something is at a place.
 *
 * @param {Array} order The order.
 * @param {number} id It.
 * @param {object} spot The place.
 * @returns {boolean} Whether it is, between both neighbours.
 */
export const isAt = (order: number[], id: number, {after, before}: Spot): boolean => {
    const at = order.indexOf(id);
    return at >= 0 && (order[at - 1] ?? 0) === after && (order[at + 1] ?? null) === before;
};

/**
 * The competencies with one change over them, as the server makes it: one whose neighbours both left stays where it is, and one
 * that comes back goes last then, or stays when somebody put it back before.
 *
 * @param {Array} competencies The competencies.
 * @param {object} laid The change.
 * @returns {Array} The competencies.
 */
const over = (competencies: TemplateCompetency[], laid: Laid): TemplateCompetency[] => {
    const there = competencies.find(({id}) => id === laid.id);
    const rest = competencies.filter((one) => one !== there);
    if (laid.does === 'remove') {
        return rest.filter(({id}) => !laid.others?.includes(id));
    }
    const at = slotOf(rest.map(({id}) => id), laid);
    if (laid.does === 'put') {
        return there ? competencies : [...rest.slice(0, at ?? rest.length), laid.competency, ...rest.slice(at ?? rest.length)];
    }
    return there && at !== null ? [...rest.slice(0, at), there, ...rest.slice(at)] : competencies;
};

/**
 * The competencies as they are drawn.
 *
 * @param {Array} competencies As they were read.
 * @param {Array} laid What is being written, the oldest first.
 * @returns {Array} The competencies.
 */
export const laidOver = (competencies: TemplateCompetency[], laid: Laid[]): TemplateCompetency[] => laid.reduce(over, competencies);
