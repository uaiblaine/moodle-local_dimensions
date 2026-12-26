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
 * What is done to a competency framework ("structure") through core's dialogues: the CSV import and export, the copy and the
 * deletion, and the "Configure scale" button of its form.
 *
 * The Competencies tab's workspace runs them (js/esm/src/hubv2/usestructures.tsx, through amd.ts), and draws again what each
 * changed. It edits and creates a framework in a window of its own, whose form needs its "Configure scale" button wired
 * (listenForScale).
 *
 * @module     local_dimensions/central/frameworks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import ModalForm from 'core_form/modalform';
import Notification from 'core/notification';
import {notifyError} from 'local_dimensions/central/errors';
import {askDelete, oneAtATime} from 'local_dimensions/central/question';
import {escapeHtml} from 'local_dimensions/central/escape';
import {getString} from 'core/str';
import {add as addToast} from 'local_dimensions/central/toast';
import {makeSpinner, triggerDownload} from 'local_dimensions/central/download';
import {open as openScaleConfig} from 'local_dimensions/central/framework_scaleconfig';

const IMPORT_FORM_CLASS = 'local_dimensions\\form\\import_framework_dynamic_form';

/** @type {Boolean} Whether the document-level scale-config delegation is wired (once per page). */
let scaleconfigwired = false;

/**
 * The scale fields of the framework form an element is in.
 *
 * By name, not id: core_form\dynamic_form appends a random suffix to element ids (e.g. id_scaleid_c5fLCIS8ExDrcVf). By
 * its own form: the competency's has a scale and a configuration of the same names, which core keeps in step itself.
 *
 * @param {Element} element An element of the form.
 * @return {Object|null} The select, the hidden configuration and the summary; null in any other form.
 */
const scaleFields = (element) => {
    const form = element.closest('form');
    const summary = form && form.querySelector('[data-region="scaleconfig-summary"]');
    return summary ? {
        scale: form.querySelector('select[name="scaleid"]'),
        hidden: form.querySelector('[name="scaleconfiguration"]'),
        summary: summary,
    } : null;
};

/**
 * Open the scale-config modal for the framework form's current scale and write the result back.
 *
 * @param {Object|null} fields The form's scale fields.
 * @return {void}
 */
const openScaleConfigForForm = (fields) => {
    if (!fields) {
        return;
    }
    const {scale, hidden, summary} = fields;
    openScaleConfig(Number(scale.value), hidden.value)
        .then((json) => {
            if (!json) {
                return null;
            }
            hidden.value = json;
            return getString('central_frameworks_scaleconfigured', 'local_dimensions');
        })
        .then((label) => {
            if (label) {
                summary.textContent = label;
            }
            return null;
        })
        .catch(notifyError);
};

/**
 * Set up document-level delegation for the framework form's scale-config button (once per page).
 * The form is drawn in the workspace's window whenever it is asked for, so the button is handled from the document.
 *
 * @return {void}
 */
export const listenForScale = () => {
    if (scaleconfigwired) {
        return;
    }
    scaleconfigwired = true;
    // Capture phase: fires on the way down from the document, before anything inside the window can stop the click.
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action="configure-scale"]');
        if (button) {
            event.preventDefault();
            openScaleConfigForForm(scaleFields(button));
        }
    }, true);
    document.addEventListener('change', (event) => {
        if (event.target.name !== 'scaleid' || event.target.hasAttribute('readonly')) {
            // A frozen scale select (the framework has user competencies) must not wipe the stored
            // proficiency config: the server pins scaleid via a form constant anyway.
            return;
        }
        const fields = scaleFields(event.target);
        if (fields) {
            fields.hidden.value = '';
            fields.summary.textContent = '';
        }
    });
};

/**
 * Show a processing banner inside the import modal body while the CSV is imported in-request.
 *
 * @param {ModalForm} form The import modal form.
 * @return {Promise<void>}
 */
const showImportLoading = async(form) => {
    const body = form.modal && form.modal.getBody ? form.modal.getBody()[0] : null;
    if (!body || body.querySelector('[data-region="import-loading"]')) {
        return;
    }
    const label = await getString('central_frameworks_importing', 'local_dimensions');
    const banner = document.createElement('div');
    banner.dataset.region = 'import-loading';
    banner.className = 'alert alert-info d-flex align-items-center gap-2 mb-3';
    banner.setAttribute('role', 'status');
    const text = document.createElement('span');
    text.textContent = label;
    banner.append(makeSpinner(), text);
    body.prepend(banner);
};

/**
 * Remove the import processing banner (e.g. when server validation sends the form back).
 *
 * @param {ModalForm} form The import modal form.
 * @return {void}
 */
const hideImportLoading = (form) => {
    const body = form.modal && form.modal.getBody ? form.modal.getBody()[0] : null;
    const banner = body ? body.querySelector('[data-region="import-loading"]') : null;
    if (banner) {
        banner.remove();
    }
};

/**
 * Open the import-framework modal (a dynamic form with a CSV file picker) for a context.
 *
 * @param {Number} contextid The context the framework is imported into (the tab's).
 * @param {Function} onImported Called with the imported framework's id (0 when the answer names none).
 * @return {Promise<void>}
 */
export const importFramework = async(contextid, onImported) => {
    const form = new ModalForm({
        formClass: IMPORT_FORM_CLASS,
        args: {contextid: Number(contextid)},
        modalConfig: {title: await getString('central_frameworks_import_title', 'local_dimensions')},
    });
    form.addEventListener(form.events.SUBMIT_BUTTON_PRESSED, () => showImportLoading(form).catch(notifyError));
    form.addEventListener(form.events.CLIENT_VALIDATION_ERROR, () => hideImportLoading(form));
    form.addEventListener(form.events.SERVER_VALIDATION_ERROR, () => hideImportLoading(form));
    form.addEventListener(form.events.FORM_SUBMITTED, (event) => {
        const count = event.detail && event.detail.competencycount ? event.detail.competencycount : 0;
        onImported(event.detail && event.detail.frameworkid ? Number(event.detail.frameworkid) : 0);
        getString('central_frameworks_import_done', 'local_dimensions', {count: count})
            .then((message) => addToast(message, {type: 'success'}))
            .catch(notifyError);
    });
    form.show();
};

/**
 * Fetch a framework's CSV from the web service and download it, then say so.
 *
 * @param {Number} frameworkid The framework.
 * @return {Promise<void>}
 */
export const exportFramework = async(frameworkid) => {
    const result = await Ajax.call([{
        methodname: 'local_dimensions_export_framework',
        args: {frameworkid: Number(frameworkid)},
    }])[0];
    triggerDownload(result.filename, result.content);
    addToast(await getString('central_frameworks_export_done', 'local_dimensions'), {type: 'success'});
};

/**
 * Duplicate a framework through core's service.
 *
 * @param {Number} id The framework id.
 * @return {Promise<Object>} The copy, as core's service describes it.
 */
export const duplicate = (id) =>
    Ajax.call([{methodname: 'core_competency_duplicate_competency_framework', args: {id: Number(id)}}])[0];

/**
 * The question before a structure is deleted.
 *
 * @param {String} name The structure's name, already escaped for HTML.
 * @param {Number} count How many competencies go with it.
 * @return {Promise<String>} HTML.
 */
const deleteQuestion = (name, count) => {
    if (count === 0) {
        return getString('central_frameworks_delete_confirm_none', 'local_dimensions', name);
    }
    if (count === 1) {
        return getString('central_frameworks_delete_confirm_one', 'local_dimensions', name);
    }
    return getString('central_frameworks_delete_confirm', 'local_dimensions', {name: name, count: count});
};

/**
 * Delete a framework after a cascade confirm, or explain why it is blocked.
 *
 * Whether core would refuse, and how many competencies go, are asked now, before the question: the page that lists the
 * framework may be old.
 *
 * @param {Object} framework What the confirmation names.
 * @param {Number} framework.id The framework id.
 * @param {String} framework.name Its name, the plain spelling.
 * @return {Promise<Boolean>} Whether core deleted it; false at once while another deletion is asked or carried out.
 */
export const confirmDelete = oneAtATime(async({id, name}) => {
    const answer = await Ajax.call([{
        methodname: 'local_dimensions_framework_delete_check',
        args: {frameworkid: Number(id)},
    }])[0];
    if (!answer.candelete) {
        Notification.alert('', await getString('central_frameworks_delete_blocked', 'local_dimensions'));
        return false;
    }
    // The name is the plain spelling and the confirm body is HTML.
    const [title, body] = await Promise.all([
        getString('delete'),
        deleteQuestion(escapeHtml(name), answer.competencycount),
    ]);
    if (!await askDelete(title, body)) {
        return false;
    }
    const success = await Ajax.call([{
        methodname: 'core_competency_delete_competency_framework',
        args: {id: Number(id)},
    }])[0];
    if (success === false) {
        Notification.alert('', await getString('central_frameworks_delete_blocked', 'local_dimensions'));
        return false;
    }
    return true;
});
