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
 * Says which completion rules core is about to erase, before a competency is added or gets another parent.
 *
 * core_competency\api::create_competency() resets the rule of the parent, and set_parent_competency() those of
 * the old parent and of the new one, whatever they were, and nothing brings a rule back. The question before an
 * addition reads the parent again when asked, since another manager may have set a rule meanwhile, and asks nothing
 * when there is none. The workspace (js/esm/src/hubv2/Hub.tsx) adds through confirmAdd(), and moves by its own
 * question (js/esm/src/hubv2/moves.ts and move.ts). The competency's form says the same sentences under its parent
 * select, wherever it is drawn: keep them in step with move.ts.
 *
 * @module     local_dimensions/central/rule_reset
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import {getString as askString} from 'core/str';
import {escapeHtml} from 'local_dimensions/central/escape';
import {inTime, notifyError} from 'local_dimensions/central/errors';
import {askSave} from 'local_dimensions/central/question';
import {add as addToast} from 'local_dimensions/central/toast';

/** @type {Object} The form's notice (templates/central/parent_rule_notice.mustache) and the select it follows. */
const SELECTORS = {
    notice: '[data-region="parent-rule-notice"]',
    parent: 'select[name="parentid"]',
};

/**
 * A string, asked of the server when the browser has not kept it. Like a parent, it is waited for no longer than a request: one
 * question at a time is let in, and one that never came would hold every later one.
 *
 * @param {...*} wanted What core's getString() takes.
 * @return {Promise<String>}
 */
const getString = (...wanted) => inTime(askString(...wanted));

/**
 * A parent as it is now.
 *
 * @param {Number} id The competency; 0 for the top level.
 * @return {Promise<{gone: Boolean, ruled: String|null}>} Whether the server no longer has it, and its plain name when it has
 *     a rule.
 */
const readParent = async(id) => {
    if (!(id > 0)) {
        return {gone: false, ruled: null};
    }
    const answer = await inTime(Ajax.call([{
        methodname: 'local_dimensions_get_structure_node',
        args: {competencyid: id},
    }])[0]);
    const node = answer.found && answer.node ? answer.node : null;
    return {
        gone: node === null,
        ruled: node !== null && node.ruletype ? node.shortname : null,
    };
};

/**
 * Ask before a competency is added under a parent whose rule that resets, and say so when the parent is gone: another
 * manager deleted it, and the page still shows it.
 *
 * @param {Number} parentid The parent; 0 for the top level.
 * @param {Function} onGone Reads again what the page shows, called when the parent is gone.
 * @return {Promise<Boolean>} Whether to go on: true at once when the parent has no rule.
 */
export const confirmAdd = async(parentid, onGone) => {
    const {gone, ruled: name} = await readParent(parentid);
    if (gone) {
        onGone();
        await addToast(getString('competency_add_parent_gone', 'local_dimensions'), {type: 'danger'});
        return false;
    }
    if (name === null) {
        return true;
    }
    const [title, question, label] = await Promise.all([
        getString('addcompetency', 'tool_lp'),
        getString('addingcompetencywillresetparentrule', 'tool_lp', escapeHtml(name)),
        getString('continue', 'core'),
    ]);
    return askSave(title, `<p>${question}</p>`, label);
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
