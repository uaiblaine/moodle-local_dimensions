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
 * The windows of the Learning plans tab, one function each, for whoever opens them: they take what they need and read nothing of
 * the page.
 *
 * A window of core's outlives what opened it, so none answers to its caller: each ends by one event of the document,
 * CHANGED_EVENT, which this module alone sends and whatever draws the tab by then hears. Its detail is {what, templateid,
 * created, token}. What is 'saved' (a template), 'deleted', 'competencies' (added or removed), 'competency' (edited), 'people'
 * (the participants' window was closed) or 'imported', whose templateid is 0; created says that the saved template is a new
 * one, and token is the one openTemplate() was given. askPosition() alone answers, and writes nothing; the export changes
 * nothing, and ends by no event.
 *
 * Each promise rejects when its window could not be opened, or its change was refused: the caller reports it.
 *
 * @module     local_dimensions/central/plans_windows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import ModalForm from 'core_form/modalform';
import ModalDeleteCancel from 'core/modal_delete_cancel';
import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import {notifyError} from 'local_dimensions/central/errors';
import Templates from 'core/templates';
import {askDelete, askSave, oneAtATime} from 'local_dimensions/central/question';
import {escapeHtml} from 'local_dimensions/central/escape';
import {getString, getStrings} from 'core/str';
import {openExportModal, openImportModal} from 'local_dimensions/central/plans_transfer';
import {show as showCompetencyBrowser} from 'local_dimensions/central/competency_browser';
import {show as showParticipants} from 'local_dimensions/central/participants_manager';

const FORM_CLASS = 'local_dimensions\\form\\template_dynamic_form';
const COMPETENCY_FORM_CLASS = 'local_dimensions\\form\\competency_dynamic_form';

/** @type {String} The document's event that each window ends by. */
export const CHANGED_EVENT = 'local_dimensions:plans-changed';

/**
 * Tell the page what a window changed.
 *
 * @param {String} what One of the words of the module's description.
 * @param {String|Number} templateid The template, 0 for an import.
 * @param {Object} [more] What a saved template has besides.
 * @param {Boolean} [more.created] Whether it is a new one.
 * @param {Number|null} [more.token] What openTemplate() was given.
 * @return {void}
 */
const tell = (what, templateid, {created = false, token = null} = {}) => {
    document.dispatchEvent(new CustomEvent(CHANGED_EVENT, {detail: {what, templateid: Number(templateid), created, token}}));
};

/**
 * Open a modal form (template or competency).
 *
 * @param {String} formclass Fully-qualified dynamic-form class.
 * @param {Object} args
 * @param {String} titlekey
 * @param {String} titlecomponent
 * @param {Function} onsaved Tells of the save, given the form's answer.
 */
const openForm = async(formclass, args, titlekey, titlecomponent, onsaved) => {
    const form = new ModalForm({
        formClass: formclass,
        args,
        modalConfig: {title: await getString(titlekey, titlecomponent)},
    });
    form.addEventListener(form.events.FORM_SUBMITTED, (event) => onsaved(event.detail));
    form.show();
};

/**
 * Open the form of a template: a new one's when a context is given, where it will live, else an existing one's.
 *
 * @param {Object} args
 * @param {String|Number} [args.contextid] The context of a new template.
 * @param {String|Number} [args.templateid] The template to edit.
 * @param {Number} [args.token] Given back with the event, for the opener to know its own.
 * @return {Promise<void>}
 */
export const openTemplate = ({contextid, templateid, token}) => {
    const created = templateid === undefined;
    return openForm(
        FORM_CLASS,
        created ? {id: 0, contextid: contextid} : {id: templateid},
        created ? 'managetemplates_addtemplate' : 'edittemplate',
        created ? 'local_dimensions' : 'tool_lp',
        (saved) => tell('saved', created ? saved.templateid : templateid, {created, token})
    );
};

/**
 * Open the form of a competency of a template.
 *
 * @param {Object} args
 * @param {String|Number} args.templateid The template whose list it is edited from.
 * @param {String|Number} args.competencyid
 * @param {String|Number} args.frameworkid The competency's framework.
 * @return {Promise<void>}
 */
export const openCompetency = ({templateid, competencyid, frameworkid}) => openForm(
    COMPETENCY_FORM_CLASS,
    {id: competencyid, competencyframeworkid: frameworkid},
    'editcompetency',
    'tool_lp',
    () => tell('competency', templateid)
);

/**
 * The three sentences about a template's plans in its deletion's modal.
 *
 * @param {Number} count How many plans it has, at least one. An integer: the first sentence holds markup and is printed
 *     with a triple stash.
 * @return {Promise<String[]>} How many use it, what unlinking them does and what deleting them does.
 */
const templatePlanWords = (count) => {
    if (count === 1) {
        return getStrings([
            {key: 'managetemplates_delete_inplans_one', component: 'local_dimensions'},
            {key: 'managetemplates_delete_unlink_note_one', component: 'local_dimensions'},
            {key: 'managetemplates_delete_deleteplans_note_one', component: 'local_dimensions'},
        ]);
    }
    return getStrings([
        {key: 'managetemplates_delete_inplans', component: 'local_dimensions', param: count},
        {key: 'managetemplates_delete_unlink_note', component: 'local_dimensions', param: count},
        {key: 'managetemplates_delete_deleteplans_note', component: 'local_dimensions', param: count},
    ]);
};

/**
 * Why a template's plans cannot be unlinked: core refuses it for a completed one.
 *
 * @param {Number} count How many plans are completed.
 * @return {Promise<String>} The sentence, empty with none.
 */
const completedPlanWords = (count) => {
    if (count === 0) {
        return Promise.resolve('');
    }
    if (count === 1) {
        return getString('managetemplates_delete_completed_one', 'local_dimensions');
    }
    return getString('managetemplates_delete_completed', 'local_dimensions', count);
};

/**
 * Delete a template, asking how to handle its learning plans when it has any.
 *
 * With plans, a delete/cancel modal names the template, shows how many plans it
 * has now, which the page may not know, and spells out the consequence of each
 * choice: unlink (default — the plans keep existing without a template) or
 * delete the learner plans. With a completed plan unlinking is not offered and
 * nothing is chosen beforehand: Delete waits for a choice.
 * One press at a time: a second one while it is asked or carried out does nothing.
 *
 * @param {Object} args
 * @param {String|Number} args.templateid
 * @param {String} args.name The template's name, plain.
 * @return {Promise<void>}
 */
export const deleteTemplate = oneAtATime(async({templateid, name}) => {
    const id = Number(templateid);
    const {plancount, completedcount} = await Ajax.call([{
        methodname: 'local_dimensions_template_delete_check',
        args: {templateid: id},
    }])[0];

    const remove = (deleteplans) => Ajax.call([{
        methodname: 'core_competency_delete_template',
        args: {id: id, deleteplans: deleteplans},
    }])[0].then(() => tell('deleted', id)).catch(notifyError);

    if (plancount > 0) {
        const [inplanslabel, unlinknote, deleteplansnote] = await templatePlanWords(plancount);
        const [completednote, chooselabel] = await Promise.all([
            completedPlanWords(completedcount),
            getString('managetemplates_delete_choose', 'local_dimensions'),
        ]);
        const {html} = await Templates.renderForPromise('local_dimensions/delete_template_modal', {
            name: name,
            inplanslabel: inplanslabel,
            unlinknote: unlinknote,
            deleteplansnote: deleteplansnote,
            completednote: completednote,
        });
        const modal = await ModalDeleteCancel.create({
            title: getString('managetemplates_delete', 'local_dimensions'),
            body: html,
            show: true,
            removeOnClose: true,
        });
        modal.getRoot().addClass('local-dimensions-modal');
        const missing = modal.getRoot()[0].querySelector('[data-region="delete-template-missing"]');
        modal.getRoot()[0].addEventListener('change', () => {
            missing.textContent = '';
        });
        // Core reports the choice before the closing, which also comes with Escape, the cross and a click outside.
        const deleteplans = await new Promise((resolve) => {
            modal.getRoot().on(ModalEvents.delete, (event) => {
                const checked = modal.getRoot()[0]
                    .querySelector('input[name="local-dimensions-delete-template-choice"]:checked');
                if (!checked) {
                    event.preventDefault();
                    missing.textContent = chooselabel;
                    return;
                }
                resolve(checked.value === 'delete');
            });
            modal.getRoot().on(ModalEvents.hidden, () => resolve(null));
        });
        if (deleteplans !== null) {
            await remove(deleteplans);
        }
        return;
    }

    // The name is plain (the modal template above escapes it itself); this body is HTML.
    const title = await getString('deletetemplate', 'tool_lp', escapeHtml(name));
    if (!await askDelete(await getString('delete'), title)) {
        return;
    }
    await remove(false);
});

/**
 * Remove a competency from the template after a lightweight confirm.
 *
 * @param {Object} args
 * @param {String|Number} args.templateid
 * @param {String|Number} args.competencyid
 * @param {String} args.name The competency's name, plain.
 * @return {Promise<void>}
 */
export const removeCompetency = async({templateid, competencyid, name}) => {
    const [title, body, removelabel] = await Promise.all([
        getString('central_removecompetency', 'local_dimensions'),
        getString('central_removecompetency_confirm', 'local_dimensions', escapeHtml(name)),
        getString('remove'),
    ]);
    if (!await askSave(title, body, removelabel)) {
        return;
    }
    await Ajax.call([{
        methodname: 'core_competency_remove_competency_from_template',
        args: {templateid: Number(templateid), competencyid: Number(competencyid)},
    }])[0];
    tell('competencies', templateid);
};

/**
 * Ask for the new position of a competency, in a modal with a numbered select of every position (annotated with the
 * competency currently there): the practical path for long lists, and the keyboard-accessible one.
 *
 * @param {Object} args
 * @param {Array} args.items The template's competencies in their order, each {id, name}, the name plain.
 * @param {Number} args.competencyid The one to move.
 * @return {Promise<Number|null>} The id of the competency whose place was chosen; null when none was, however the modal was
 *     closed, when it is the competency's own, and with nowhere to go.
 */
export const askPosition = async({items, competencyid}) => {
    if (items.length < 2) {
        return null;
    }
    const current = items.findIndex(({id}) => id === competencyid);
    const options = items.map(({name}, index) => ({
        value: index,
        label: (index + 1) + '. ' + name,
        selected: index === current,
    }));
    const {html} = await Templates.renderForPromise('local_dimensions/central/move_competency_modal', {options: options});
    const modal = await ModalSaveCancel.create({
        title: getString('central_plans_moveto', 'local_dimensions'),
        body: html,
        show: true,
        removeOnClose: true,
    });
    modal.getRoot().addClass('local-dimensions-modal');
    // Core reports the save before the closing, which also comes with Escape, the cross and a click outside.
    return new Promise((resolve) => {
        modal.getRoot().on(ModalEvents.save, () => {
            const select = modal.getRoot()[0].querySelector('#local-dimensions-plans-move-position');
            const targetindex = select ? Number(select.value) : current;
            resolve(targetindex === current || !items[targetindex] ? null : items[targetindex].id);
        });
        modal.getRoot().on(ModalEvents.hidden, () => resolve(null));
    });
};

/**
 * Open the browser that adds competencies to a template.
 *
 * @param {Object} args
 * @param {Number} args.templateid
 * @param {Number} args.contextid The template's own context, whose structures are offered.
 * @param {Array} args.excludeids The competencies it has already.
 * @return {Promise<void>}
 */
export const addCompetencies = ({templateid, contextid, excludeids}) => showCompetencyBrowser({
    templateid,
    contextid,
    excludeids,
    onadded: () => tell('competencies', templateid),
});

/**
 * Open the participants' window of a template. What it changes is told once, as it closes.
 *
 * @param {Object} args What participants_manager's show() takes, onclosed aside.
 * @return {Promise<void>}
 */
export const manageParticipants = (args) => showParticipants({
    ...args,
    onclosed: () => tell('people', args.templateid),
});

/**
 * Open the import of templates.
 *
 * @param {Object} args
 * @param {Number} args.contextid The context the new templates will live in.
 * @return {Promise<void>}
 */
export const importTemplates = ({contextid}) => openImportModal({contextid, onapplied: () => tell('imported', 0)});

export {openExportModal as exportTemplates};
