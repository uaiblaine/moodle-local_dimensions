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
 * What is said of a due date, from the server's facts alone: whether it is past is its clock's, and the date comes written in the
 * viewer's language and time zone.
 *
 * Core completes the active plans of a template as its date passes, at its next run: a date that is past with plans still active
 * is one whose run is to come.
 *
 * @module     local_dimensions/plans/dates
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {TemplateDetail, TemplateRow} from './types';

/**
 * What a row says of its date.
 *
 * @param {object} labels The labels.
 * @param {object} row The row.
 * @returns {string} The words, empty for no date.
 */
export const rowDate = (labels: Labels, {duedate, duedatetext, past, activeplans}: TemplateRow): string => {
    if (duedate === 0) {
        return '';
    }
    if (!past) {
        return fill(labels.hubplans_until, duedatetext);
    }
    return fill(activeplans > 0 ? labels.hubplans_late : labels.hubplans_ended, duedatetext);
};

/**
 * What the panel says that the date does to the plans.
 *
 * @param {object} labels The labels.
 * @param {object} detail The template.
 * @returns {string} The sentence.
 */
export const dateNote = (labels: Labels, {template: {duedate, past}, counts: {active}}: TemplateDetail): string => {
    if (duedate === 0) {
        return labels.hubplans_due_none;
    }
    if (past) {
        return active > 0 ? fillCount(labels, 'hubplans_due_soon', active) : labels.hubplans_due_past;
    }
    return active > 0 ? fillCount(labels, 'hubplans_due_on', active) : labels.hubplans_due_on_none;
};
