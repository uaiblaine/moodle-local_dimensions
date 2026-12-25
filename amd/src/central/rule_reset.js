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
 * the old parent and of the new one, whatever they were, and nothing brings a rule back. The two confirmations
 * read the parents again when asked, since another manager may have set a rule meanwhile, and ask nothing when
 * there is none. The classic list and the workspace (js/esm/src/hubv2/Hub.tsx) add through confirmAdd(); the
 * workspace's own "Move to" says the same sentences from js/esm/src/hubv2/move.ts: keep the two in step.
 *
 * Core does not refuse a parent that is inside the competency: it breaks the branch up. So a move is refused here from the
 * path just read, never from the page alone, which another manager may have left behind.
 *
 * @module     local_dimensions/central/rule_reset
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import {getString as askString} from 'core/str';
import {escapeHtml} from 'local_dimensions/central/escape';
import {inTime, notifyError} from 'local_dimensions/central/errors';
import {askSave, oneAtATime} from 'local_dimensions/central/question';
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
 * @return {Promise<{gone: Boolean, ruled: String|null, pathids: Number[]}>} Whether the server no longer has it, its plain
 *     name when it has a rule, and its ancestors.
 */
const readParent = async(id) => {
    if (!(id > 0)) {
        return {gone: false, ruled: null, pathids: []};
    }
    const answer = await inTime(Ajax.call([{
        methodname: 'local_dimensions_get_structure_node',
        args: {competencyid: id},
    }])[0]);
    const node = answer.found && answer.node ? answer.node : null;
    return {
        gone: node === null,
        ruled: node !== null && node.ruletype ? node.shortname : null,
        pathids: (answer.pathids || []).map(Number),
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
 * Whether a parent is the competency or inside it now, which is said, and the tree read again.
 *
 * @param {Number} id The competency.
 * @param {Number} parentid The new parent; 0 for the top level.
 * @param {Number[]} pathids The new parent's ancestors, as just read.
 * @param {Function} onInside Reads again what the page shows.
 * @return {Promise<Boolean>} Whether the move is refused.
 */
const refuseInside = async(id, parentid, pathids, onInside) => {
    if (parentid !== id && !pathids.includes(id)) {
        return false;
    }
    onInside();
    await addToast(getString('hubv2_moveinvalid', 'local_dimensions'), {type: 'danger'});
    return true;
};

/**
 * Whether a competency may move: not under itself or inside itself, and not away from a parent, or under one, whose rule
 * that erases, unless the person says so. The path is read again after the question, which may have stood for long.
 * One question at a time: a move dropped while another is asked about is refused.
 *
 * @param {Number} id The competency.
 * @param {String} name The competency's plain name.
 * @param {Number} oldparentid Its parent now; 0 for the top level.
 * @param {Number} newparentid The new parent; 0 for the top level.
 * @param {String} newparentname The new parent's plain name.
 * @param {Function} onInside Reads again what the page shows, called when the new parent is inside the competency.
 * @return {Promise<Boolean>} Whether to go on: true at once when neither has a rule.
 */
export const confirmMove = oneAtATime(async(id, name, oldparentid, newparentid, newparentname, onInside) => {
    // A new parent that is gone is not said here: core refuses the move.
    const [{ruled: oldname}, {ruled: newname, pathids}] = await Promise.all([readParent(oldparentid), readParent(newparentid)]);
    if (await refuseInside(id, newparentid, pathids, onInside)) {
        return false;
    }
    if (oldname === null && newname === null) {
        return true;
    }
    const safe = escapeHtml(name);
    const [title, question, oldnote, newnote, label] = await Promise.all([
        getString('hubv2_movetitle', 'local_dimensions'),
        newparentid > 0
            ? getString('hubv2_moveconfirm', 'local_dimensions', {name: safe, parent: escapeHtml(newparentname)})
            : getString('hubv2_moveconfirmroot', 'local_dimensions', safe),
        oldname === null ? '' : getString('hubv2_moverule_oldparent', 'local_dimensions', escapeHtml(oldname)),
        newname === null ? '' : getString('hubv2_moverule_newparent', 'local_dimensions', escapeHtml(newname)),
        getString('hubv2_move', 'local_dimensions'),
    ]);
    const body = [question, oldnote, newnote].filter((line) => line !== '').map((line) => `<p>${line}</p>`).join('');
    if (!await askSave(title, body, label)) {
        return false;
    }
    const {pathids: latest} = await readParent(newparentid);
    return !await refuseInside(id, newparentid, latest, onInside);
});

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
