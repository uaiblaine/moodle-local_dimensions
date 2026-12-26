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
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ReactNode} from 'react';
import type {Labels} from './strings';
import {useQuestion} from './usequestion';

/** The question of a window, and what asks it. */
export type AskToLeave = {
    // Whether to leave; `unanswered` says that a save is out that nobody answered.
    ask: (unanswered: boolean) => Promise<boolean>,
    layer: ReactNode,
};

/**
 * Ask whether to lose what was changed, or to stop waiting for a save.
 *
 * @param {object} labels The labels.
 * @returns {object} What asks, and what to draw beside the window.
 */
export const useAskToLeave = (labels: Labels): AskToLeave => {
    const {ask, layer} = useQuestion(labels);
    return {
        /**
         * Ask.
         *
         * @param {boolean} unanswered Whether a save is out that nobody answered.
         * @returns {Promise} Resolves with whether to leave.
         */
        ask: (unanswered) => ask(unanswered ? {
            title: labels.hubv2_form_leave_title,
            body: labels.hubv2_form_leave,
            yes: labels.hubv2_form_leave_button,
            no: labels.hubv2_form_keepwaiting,
        } : {
            title: labels.hubv2_form_unsaved_title,
            body: labels.hubv2_form_unsaved,
            yes: labels.hubv2_form_discard,
        }),
        layer,
    };
};
