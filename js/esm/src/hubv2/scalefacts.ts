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
 * What a scale's marks mean for a rule that completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/scalefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ScaleValue, StructureNode} from './types';

/**
 * The values a competency is rated with.
 *
 * @param {object} node The competency. An empty list says that it uses the structure's scale; none at all, that the server did not
 *     say.
 * @param {Array} framework The values of the structure's scale.
 * @returns {Array} The values, none when they are not known.
 */
export const valuesOf = (node: Pick<StructureNode, 'scalevalues'>, framework: ScaleValue[]): ScaleValue[] =>
    (node.scalevalues?.length === 0 ? framework : node.scalevalues ?? []);

/**
 * The default value of a scale when completing with it completes nothing.
 *
 * @param {Array} values The scale's values with their marks.
 * @returns {string|null} The value's name, null when it is proficient and when no value is the default.
 */
export const weakDefault = (values: ScaleValue[]): string | null => {
    const value = values.find(({isdefault}) => isdefault);
    return value && !value.proficient ? value.name : null;
};
