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
 * What is waited for may have words of its own, as an import has, which goes on for minutes.
 *
 * Whether to stop waiting is asked only while there is something to wait for. Once the save was answered the question goes and a
 * yes to it counts no more, or the window would go with an answer nobody saw.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import type {ReactNode} from 'react';
import type {Labels} from './strings';
import {useQuestion} from './usequestion';

/** The question of a window, and what asks it. */
export type AskToLeave = {
    // Whether to leave; `unanswered` says that a save is out that nobody answered.
    ask: (unanswered: boolean) => Promise<boolean>,
    // The save that is out was answered, and the window has the answer to show. Resolves with whether the question was still to be
    // answered, once it is gone and the focus is back.
    answered: () => Promise<boolean>,
    layer: ReactNode,
};

/** What is asked before a save that is out is left. */
export type LeaveWords = {title: string, body: string};

/**
 * Ask whether to lose what was changed, or to stop waiting for a save.
 *
 * @param {object} labels The labels.
 * @param {object} words What to ask of a save that is out, when it is not a form's plain save.
 * @returns {object} What asks, and what to draw beside the window.
 */
export const useAskToLeave = (labels: Labels, words?: LeaveWords): AskToLeave => {
    const {ask, drop, open, layer} = useQuestion(labels);
    // The question whether to stop waiting, from its opening until the save is answered.
    const waiting = useRef<Promise<boolean> | null>(null);
    return {
        /**
         * Ask.
         *
         * @param {boolean} unanswered Whether a save is out that nobody answered.
         * @returns {Promise} Resolves with whether to leave.
         */
        ask: async(unanswered) => {
            if (!unanswered) {
                return ask({
                    title: labels.hubv2_form_unsaved_title,
                    body: labels.hubv2_form_unsaved,
                    yes: labels.hubv2_form_discard,
                });
            }
            const answer = ask({
                title: words?.title ?? labels.hubv2_form_leave_title,
                body: words?.body ?? labels.hubv2_form_leave,
                yes: labels.hubv2_form_leave_button,
                no: labels.hubv2_form_keepwaiting,
            });
            waiting.current = answer;
            return await answer && waiting.current === answer;
        },
        /**
         * Take the question whether to stop waiting away.
         *
         * @returns {Promise} Resolves with whether it was still open.
         */
        answered: async() => {
            const answer = waiting.current;
            waiting.current = null;
            if (!answer || !open()) {
                return false;
            }
            drop();
            await answer;
            return true;
        },
        layer,
    };
};
