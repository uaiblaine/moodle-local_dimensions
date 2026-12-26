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
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {load} from './amd';
import type {Labels} from './strings';

/**
 * Ask whether to lose what was changed, or to stop waiting for a save.
 *
 * @param {object} labels The labels.
 * @param {boolean} unanswered Whether a save is out that nobody answered.
 * @returns {Promise} Resolves with whether to leave.
 */
export const askToLeave = async(labels: Labels, unanswered: boolean): Promise<boolean> => {
    const question = await load('local_dimensions/central/question');
    const words = unanswered
        ? [labels.hubv2_form_leave_title, labels.hubv2_form_leave, labels.hubv2_form_leave_button, labels.hubv2_form_keepwaiting]
        : [labels.hubv2_form_unsaved_title, labels.hubv2_form_unsaved, labels.hubv2_form_discard];
    return question.askSave(words[0], `<p>${words[1]}</p>`, words[2], words[3]);
};
