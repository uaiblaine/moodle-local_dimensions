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
 * A scale's marks, which value is the default and which are proficient: how they are written, and what they mean for a rule that
 * completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * The marks go by the values' places, so those of one scale mean nothing on another. The scale's id is written as text, as core's
 * own dialogue writes it: it compares it by type, and over a number it opens without the marks.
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

/** What a rule that completes gives: a value that is proficient, one that is not, or nobody told. */
export type Gives = {kind: 'proficient'} | {kind: 'weak', value: string} | {kind: 'unknown'};

/**
 * What completing a competency gives on a scale. A scale nobody told of, or without a default value, is not one that is proficient.
 *
 * @param {Array} values The scale's values with their marks.
 * @returns {object} What it gives.
 */
export const givenBy = (values: ScaleValue[]): Gives => {
    const value = values.find(({isdefault}) => isdefault);
    if (!value) {
        return {kind: 'unknown'};
    }
    return value.proficient ? {kind: 'proficient'} : {kind: 'weak', value: value.name};
};

/**
 * The default value of a scale when completing with it completes nothing.
 *
 * @param {Array} values The scale's values with their marks.
 * @returns {string|null} The value's name, null when it is proficient and when no value is the default.
 */
export const weakDefault = (values: ScaleValue[]): string | null => {
    const given = givenBy(values);
    return given.kind === 'weak' ? given.value : null;
};

/** The marks put on a scale's values: the default one's id, 0 for none, and the ids of the proficient ones. */
export type Marks = {chosen: number, proficient: number[]};

/** The columns of the marks, in the order they stand. */
export type Column = 'default' | 'proficient';

/**
 * The marks a configuration puts on a scale.
 *
 * @param {string} json The configuration, as core stores it.
 * @param {number} scaleid The scale they are wanted of.
 * @returns {object} The marks, none for what is another scale's or cannot be read.
 */
export const marksOf = (json: string, scaleid: number): Marks => {
    let parts: unknown = null;
    try {
        parts = JSON.parse(json);
    } catch {
        // Empty until somebody configures the scale.
    }
    const [head, ...values] = (Array.isArray(parts) ? parts : []) as (Record<string, unknown> | null)[];
    const own = String(head?.scaleid) === String(scaleid) ? values : [];
    /**
     * The values with a mark.
     *
     * @param {string} mark The mark's name.
     * @returns {Array} Their ids.
     */
    const marked = (mark: string): number[] =>
        own.filter((value) => Boolean(Number(value?.[mark]))).map((value) => Number(value?.id));
    return {chosen: marked('scaledefault')[0] ?? 0, proficient: marked('proficient')};
};

/**
 * The configuration to store, as core's own dialogue writes it.
 *
 * @param {number} scaleid The scale.
 * @param {Array} values Its values.
 * @param {object} marks The marks.
 * @returns {string} The JSON.
 */
export const configOf = (scaleid: number, values: {id: number}[], {chosen, proficient}: Marks): string => JSON.stringify([
    {scaleid: String(scaleid)},
    ...values.map(({id}) => ({id, scaledefault: Number(id === chosen), proficient: Number(proficient.includes(id))})),
]);

/**
 * The columns without a mark, which core stores no scale without.
 *
 * @param {object} marks The marks.
 * @returns {Array} The columns, in the order they stand.
 */
export const missingMarks = ({chosen, proficient}: Marks): Column[] => [
    ...(chosen === 0 ? ['default' as const] : []),
    ...(proficient.length === 0 ? ['proficient' as const] : []),
];

/**
 * Whether two sets of marks are the same.
 *
 * @param {object} one One.
 * @param {object} other The other.
 * @returns {boolean} Whether they are.
 */
export const isSameMarks = (one: Marks, other: Marks): boolean => one.chosen === other.chosen
    && [...one.proficient].sort().join() === [...other.proficient].sort().join();
