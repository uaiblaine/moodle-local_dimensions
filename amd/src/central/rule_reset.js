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
 * Says, in the competency's form, which completion rules core is about to erase by the parent chosen there.
 *
 * core_competency\api::create_competency() resets the rule of the parent, and set_parent_competency() those of
 * the old parent and of the new one, whatever they were, and nothing brings a rule back. The form says so under its parent
 * select, wherever it is drawn: keep its sentences in step with js/esm/src/hubv2/move.ts. What the workspace asks before an
 * addition or a move is its own (js/esm/src/hubv2/addunder.ts and moves.ts).
 *
 * @module     local_dimensions/central/rule_reset
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getString} from 'core/str';
import {notifyError} from 'local_dimensions/central/errors';

/** @type {Object} The form's notice (templates/central/parent_rule_notice.mustache) and the select it follows. */
const SELECTORS = {
    notice: '[data-region="parent-rule-notice"]',
    parent: 'select[name="parentid"]',
};

/**
 * The sentences for the parent chosen in the form.
 *
 * @param {DOMStringMap} data The notice's data: rules (the parents with a rule, id => plain name), competencyid
 *     (0 while adding) and parentid (the stored parent).
 * @param {String} chosen The chosen parent's id.
 * @return {Promise<String[]>}
 */
const noticeLines = (data, chosen) => {
    const rules = JSON.parse(data.rules);
    const adding = data.competencyid === '0';
    if (!adding && chosen === data.parentid) {
        return Promise.resolve([]);
    }
    return Promise.all([
        adding || rules[data.parentid] === undefined
            ? '' : getString('hubv2_moverule_oldparent', 'local_dimensions', rules[data.parentid]),
        rules[chosen] === undefined ? '' : getString('hubv2_moverule_newparent', 'local_dimensions', rules[chosen]),
    ]);
};

/**
 * Keep a form's notice in step with its parent select.
 *
 * @param {HTMLElement} notice The notice.
 * @param {HTMLSelectElement} select The parent select.
 * @return {Promise<void>}
 */
const paintNotice = async(notice, select) => {
    const chosen = select.value;
    const lines = (await noticeLines(notice.dataset, chosen)).filter((line) => line !== '');
    // Another choice made while the words were on their way paints its own.
    if (select.value !== chosen) {
        return;
    }
    notice.textContent = '';
    if (lines.length > 0) {
        const box = document.createElement('div');
        box.className = 'alert alert-warning';
        lines.forEach((line) => {
            const paragraph = document.createElement('p');
            paragraph.className = 'mb-0';
            paragraph.textContent = line;
            box.appendChild(paragraph);
        });
        notice.appendChild(box);
    }
};

/**
 * Arm the notice of every competency form on the page that has not been yet: a form is drawn again after a refusal.
 *
 * @return {void}
 */
export const initForm = () => {
    document.querySelectorAll(SELECTORS.notice).forEach((notice) => {
        const form = notice.closest('form');
        const select = form ? form.querySelector(SELECTORS.parent) : null;
        if (!select || notice.dataset.armed) {
            return;
        }
        notice.dataset.armed = '1';
        select.addEventListener('change', () => paintNotice(notice, select).catch(notifyError));
        paintNotice(notice, select).catch(notifyError);
    });
};
