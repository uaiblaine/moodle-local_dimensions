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
 * The competencies of a template under the structures they are of: each structure and, in it, each competency they stand under, in
 * the order in which the plan first comes to one of theirs. It is a way to look at the plan, and no order of its own.
 *
 * Those of a structure's first level stand right under its name, whatever comes first in the plan: after others they would be read
 * as of the one named over those.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/structures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {RowsBy, TemplateCompetency} from './types';

/** Those that stand under the same competency: its path in the structure, empty for the first level. */
export type Part = {parentid: number, path: string, rows: TemplateCompetency[]};

/** Those of one structure, with how many they are. */
export type Structure = {frameworkid: number, name: string, count: number, parts: Part[]};

/**
 * Put things with what they belong to, in the order of the first of each.
 *
 * @param {Array} all The things.
 * @param {Function} of What one belongs to.
 * @returns {Array} The things, a list for each.
 */
const together = <T>(all: T[], of: (one: T) => number): T[][] => {
    const groups = new Map<number, T[]>();
    all.forEach((one) => groups.set(of(one), [...groups.get(of(one)) ?? [], one]));
    return [...groups.values()];
};

/**
 * The competencies under their structures.
 *
 * @param {Array} competencies The competencies, in the plan's order.
 * @returns {Array} The structures.
 */
export const byStructure = (competencies: TemplateCompetency[]): Structure[] =>
    together(competencies, ({frameworkid}) => frameworkid).map((own) => {
        // One whose path is not told has nothing to stand under either.
        const parts = together(own, ({parentid, path}) => (path === '' ? 0 : parentid))
            .map((rows) => ({parentid: rows[0].path === '' ? 0 : rows[0].parentid, path: rows[0].path, rows}));
        const [{frameworkid, frameworkname: name}] = own;
        return {frameworkid, name, count: own.length,
            parts: [...parts.filter(({parentid}) => parentid === 0), ...parts.filter(({parentid}) => parentid !== 0)]};
    });

/**
 * The competencies in the order they are drawn.
 *
 * @param {Array} competencies The competencies, in the plan's order.
 * @param {string} by How they are drawn.
 * @returns {Array} They.
 */
export const inDrawnOrder = (competencies: TemplateCompetency[], by: RowsBy): TemplateCompetency[] => (by === 'plan' ? competencies
    : byStructure(competencies).flatMap(({parts}) => parts.flatMap(({rows}) => rows)));
