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
 * The workspace in its page: over the whole of it, with the Escape that gives it back, and drawn anew with the tab only once
 * nothing would be lost by it.
 *
 * An Escape closes what is open first. The competencies take theirs for the way back to the template's row before it gets here
 * (Work.tsx), and with the focus in a text field it is the field's.
 *
 * What draws the tab again waits for what is open and for what is being written. What went wrong and was not closed yet is handed
 * to the page's own messages then, which outlive this workspace.
 *
 * @module     local_dimensions/plans/useunderpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {RefObject} from 'react';
import {load, notifyError} from '../hubv2/amd';
import {isTextField} from '../hubv2/gestures';
import {escapeHtml} from '../hubv2/html';
import {useExpanded, useExpandedVisit} from '../hubv2/useexpanded';
import type {Toast} from '../hubv2/usemoves';
import {useRedraw} from '../hubv2/useredraw';

/** What the hook works with. */
export type UnderPageHost = {
    root: RefObject<HTMLElement | null>,
    expanded: boolean,
    // Give the page back.
    leave: () => void,
    // Whether anything is open over the page, core's dialogues among it; and whether a drawing of the tab would lose something.
    covered: () => boolean,
    busy: () => boolean,
    // The message, as it is now.
    toast: Toast | null,
};

/**
 * What went wrong and still stands in the message.
 *
 * @param {object|null} toast The message.
 * @returns {string} The words, empty for nothing.
 */
const wrongOf = (toast: Toast | null): string =>
    [...toast?.standing ?? [], ...(toast?.failed ? [toast] : [])].map(({text}) => text).join(' ');

/**
 * Keep the workspace in its page.
 *
 * @param {object} host What the hook works with.
 * @param {Array} open Everything that may be open or on its way: a change of any is when a drawing that waits is asked for again.
 * @returns {void}
 */
export const useUnderPage = ({root, expanded, leave, covered, busy, toast}: UnderPageHost, open: unknown[]): void => {
    useExpandedVisit(root);
    useExpanded(root, expanded, {
        leave,
        /**
         * What an Escape is for before it gives the page back.
         *
         * @returns {object} What there is.
         */
        uses: () => {
            const active = document.activeElement;
            const elsewhere = active !== null && active !== document.body && root.current?.contains(active) !== true;
            return {layer: covered() || elsewhere, field: active !== null && isTextField(active),
                line: false, first: false, mode: false, area: false, picks: false, branch: false};
        },
    });
    useRedraw({
        busy,
        /**
         * Hand on what went wrong.
         *
         * @returns {void}
         */
        before: () => {
            const wrong = wrongOf(toast);
            if (wrong !== '') {
                // Core draws it as markup.
                load('local_dimensions/central/toast')
                    .then((page) => page.add(escapeHtml(wrong), {type: 'danger', autohide: false})).catch(notifyError);
            }
        },
    }, open);
};
