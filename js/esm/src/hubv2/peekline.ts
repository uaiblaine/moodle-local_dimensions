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
 * The peek's third line: where the selected competency is used, in the panel's own numbers and short words.
 *
 * Each kind the viewer is told of keeps its place. One that is still read has a grey block there, and after a failure the line says
 * that not all was read: a number left out in silence would make the others pass for the whole.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/peekline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Labels} from './strings';
import type {UsageKind} from './types';
import {failedKinds, offeredKinds, usageBoxes} from './usage';
import type {UsageState} from './usage';

/** One number: the words round it, the number, null while it is read, and whether it is only a floor. */
export type PeekCount = {kind: UsageKind, before: string, total: number | null, partial: boolean, after: string};

/** The line: the numbers and whether some could not be read, or one sentence for who may see none. */
export type PeekLine = {counts: PeekCount[], unread: boolean} | {words: string};

/** The words of each number; the short ones, for a line as wide as a phone. */
const WORDS: Record<UsageKind, string> = {
    courses: 'hubv2_lens_count_courses', activities: 'hubv2_lens_count_modules', templates: 'hubv2_peek_templates',
};

/**
 * The line.
 *
 * @param {object} labels The labels.
 * @param {object} state The usage as the panel holds it.
 * @param {number} coursecount The courses' number in the tree, painted until the service confirms it.
 * @returns {object} The line.
 */
export const peekLine = (labels: Labels, state: UsageState, coursecount: number): PeekLine => {
    if (offeredKinds(state.access).length === 0) {
        return {words: labels.hubv2_usage_noaccess};
    }
    return {
        unread: failedKinds(state).length > 0,
        counts: usageBoxes(state, coursecount).map(({kind, form, total, partial}) => {
            const one = form !== 'loading' && total === 1 && !partial;
            // The words of one have their number in them, in the place of the others' mark.
            const words = labels[one ? `${WORDS[kind]}_one` : WORDS[kind]];
            const [before, after = ''] = words.split(one ? '1' : '{$a}');
            return {kind, before, total: form === 'loading' ? null : total, partial, after};
        }),
    };
};
