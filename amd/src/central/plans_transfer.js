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
 * Learning plans tab: CSV transfer of learning plan templates.
 *
 * The export modal offers the templates the tab currently lists (its select is built from the
 * rendered rows, so the offering can never exceed what is on screen) and downloads the CSV the
 * local_dimensions_export_templates web service returns.
 *
 * Import is two steps: an upload-only dynamic form, then a preview modal showing what the file
 * would do to this site. The preview's header refresh button re-fetches it, so frameworks imported
 * in another browser tab can be re-checked without uploading the file again. The preview stays open
 * after a run and says what it wrote, and its Apply button is offered only while a row can still be ticked.
 *
 * @module     local_dimensions/central/plans_transfer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import Modal from 'core/modal';
import ModalEvents from 'core/modal_events';
import ModalForm from 'core_form/modalform';
import ModalSaveCancel from 'core/modal_save_cancel';
import Templates from 'core/templates';
import {getString} from 'core/str';
import {flashRow} from 'local_dimensions/central/flash';
import {notifyError} from 'local_dimensions/central/errors';
import {reloadPane} from 'local_dimensions/central/tabs';
import {focusFirst, focusWasLost} from 'local_dimensions/learner_cues';
import {add as addToast, addToastRegion} from 'local_dimensions/central/toast';
import {makeSpinner, triggerDownload} from 'local_dimensions/central/download';
import * as ModalRefresh from 'local_dimensions/central/modal_refresh';

const IMPORT_FORM_CLASS = 'local_dimensions\\form\\import_templates_dynamic_form';

/** The outcomes of a row that was written, as local\template_import_verdict names them. */
const WRITTEN = ['created', 'updated'];

const SELECTORS = {
    templateRow: '[data-region="template-row"]',
    select: '[data-region="export-select"]',
    selectAll: '[data-action="export-selectall"]',
    download: '[data-action="download"]',
    loader: '[data-region="export-loader"]',
    frameworks: '[data-region="export-frameworks"]',
    frameworklist: '[data-region="export-frameworklist"]',
    downloadFramework: '[data-action="download-framework"]',
    groupToggle: '[data-action="toggle-group"]',
    group: '[data-region="import-group"]',
    status: '[data-region="import-status"]',
    statusText: '[data-region="import-statustext"]',
    row: '[data-region="import-row"]',
    itemCheck: '[data-region="item-check"]',
    linkCheck: '[data-region="link-check"]',
    link: '[data-region="import-link"]',
    remedy: '[data-region="remedy"]',
    remap: '[data-region="remap"]',
};

/**
 * Populate the export select from the tab's rendered template rows, pre-selecting the template
 * the tab currently shows in its detail pane.
 *
 * @param {HTMLElement} body The modal body.
 * @param {HTMLElement} region The plans region (holds the rows and the selected template id).
 * @return {void}
 */
const fillTemplateSelect = (body, region) => {
    const select = body.querySelector(SELECTORS.select);
    if (!select) {
        return;
    }
    const selectedid = region.dataset.templateid || '';
    region.querySelectorAll(SELECTORS.templateRow).forEach((row) => {
        const option = document.createElement('option');
        option.value = row.dataset.id;
        option.textContent = row.dataset.idnumber
            ? `${row.dataset.name} (${row.dataset.idnumber})`
            : row.dataset.name;
        option.selected = row.dataset.id === selectedid;
        select.append(option);
    });
};

/**
 * Select or deselect every template in the export select.
 *
 * @param {HTMLElement} body The modal body.
 * @param {Boolean} checked Whether every option should end up selected.
 * @return {void}
 */
const toggleSelectAll = (body, checked) => {
    const select = body.querySelector(SELECTORS.select);
    if (!select) {
        return;
    }
    [...select.options].forEach((option) => {
        option.selected = checked;
    });
};

/**
 * Offer every framework the exported templates reference as a companion download.
 *
 * A template's competency links cannot be imported where their frameworks are missing (the import
 * preview reports them), so the export offers those frameworks too. Each download goes through the
 * local_dimensions_export_framework web service, as a structure's own export does.
 *
 * @param {HTMLElement} body The modal body.
 * @param {Array} frameworks The structures the export web service reported.
 * @return {void}
 */
const offerFrameworks = (body, frameworks) => {
    const holder = body.querySelector(SELECTORS.frameworks);
    const list = body.querySelector(SELECTORS.frameworklist);
    if (!holder || !list || !frameworks.length) {
        return;
    }
    list.replaceChildren();
    frameworks.forEach((framework) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'local-dimensions-central-btn-outline';
        button.dataset.action = 'download-framework';
        button.dataset.id = framework.id;
        const icon = document.createElement('i');
        icon.className = 'fa fa-download';
        icon.setAttribute('aria-hidden', 'true');
        button.append(icon, document.createTextNode(framework.shortname || framework.idnumber));
        list.append(button);
    });
    holder.hidden = false;
};

/**
 * Download one referenced framework through the service of a structure's own export.
 *
 * @param {HTMLElement} button The structure's download button.
 * @return {Promise<void>}
 */
const downloadFramework = async(button) => {
    button.disabled = true;
    try {
        const result = await Ajax.call([{
            methodname: 'local_dimensions_export_framework',
            args: {frameworkid: Number(button.dataset.id)},
        }])[0];
        triggerDownload(result.filename, result.content);
        addToast(await getString('central_frameworks_export_done', 'local_dimensions'), {type: 'success'});
    } finally {
        button.disabled = false;
    }
};

/**
 * Fetch the selected templates as CSV and hand the file to the browser, with a loader.
 *
 * @param {Modal} modal The export modal.
 * @param {HTMLElement} region The plans region (carries the hub context id).
 * @return {Promise<void>}
 */
const downloadTemplates = async(modal, region) => {
    const body = modal.getBody()[0];
    const select = body.querySelector(SELECTORS.select);
    const button = body.querySelector(SELECTORS.download);
    const loader = body.querySelector(SELECTORS.loader);
    const ids = [...select.selectedOptions].map((option) => option.value);
    if (!ids.length) {
        addToast(await getString('central_plans_export_none', 'local_dimensions'), {type: 'warning'});
        return;
    }
    const spinner = makeSpinner();
    button.disabled = true;
    loader.hidden = false;
    loader.append(spinner);
    try {
        const result = await Ajax.call([{
            methodname: 'local_dimensions_export_templates',
            args: {templateids: ids.join(','), contextid: Number(region.dataset.contextid)},
        }])[0];
        triggerDownload(result.filename, result.content);
        offerFrameworks(body, result.frameworks || []);
        addToast(await getString('central_plans_export_done', 'local_dimensions'), {type: 'success'});
    } catch (error) {
        notifyError(error);
    } finally {
        button.disabled = false;
        loader.hidden = true;
        spinner.remove();
    }
};

/**
 * Open the export-templates modal for the Learning plans tab.
 *
 * @param {HTMLElement} region The plans region.
 * @return {Promise<void>}
 */
export const openExportModal = async(region) => {
    const [title, body] = await Promise.all([
        getString('central_plans_export_title', 'local_dimensions'),
        Templates.render('local_dimensions/central/plans_export', {}),
    ]);
    const modal = await Modal.create({title: title, body: body});
    modal.getRoot().addClass('local-dimensions-modal');
    modal.setRemoveOnClose(true);
    modal.getRoot().on(ModalEvents.shown, () => {
        // The toast region is hosted in the modal body: the page-level wrapper sits below the
        // modal's z-index, so a toast fired from here would otherwise land behind the dialog.
        addToastRegion(modal.getBody()[0]).catch(notifyError);
        fillTemplateSelect(modal.getBody()[0], region);
    });
    modal.getRoot().on('change', SELECTORS.selectAll, (event) => {
        toggleSelectAll(modal.getBody()[0], event.target.checked);
    });
    modal.getRoot().on('click', SELECTORS.download, (event) => {
        event.preventDefault();
        downloadTemplates(modal, region).catch(notifyError);
    });
    modal.getRoot().on('click', SELECTORS.downloadFramework, (event) => {
        event.preventDefault();
        downloadFramework(event.target.closest(SELECTORS.downloadFramework)).catch(notifyError);
    });
    modal.show();
};

/**
 * A centred spinner with a label, used as the preview modal's body while the projection loads.
 *
 * @param {String} labelkey The lang key of the waiting message.
 * @return {Promise<HTMLElement>}
 */
const makeLoadingBody = async(labelkey) => {
    const holder = document.createElement('div');
    holder.className = 'text-center p-4 d-flex justify-content-center align-items-center gap-2';
    holder.setAttribute('role', 'status');
    const text = document.createElement('span');
    text.textContent = await getString(labelkey, 'local_dimensions');
    holder.append(makeSpinner(), text);
    return holder;
};

/**
 * Offer the Apply button only while a row can still be ticked and no run is on its way.
 *
 * @param {Modal} modal The preview modal.
 * @param {Object} state The preview's state, see openPreviewModal().
 * @return {void}
 */
const syncApply = (modal, state) => {
    const waiting = modal.getBody()[0].querySelector(SELECTORS.itemCheck) !== null;
    modal.setButtonDisabled('save', state.applying || !waiting);
};

/**
 * Rewrite the line above the rows, which says what was written.
 *
 * @param {HTMLElement} body The modal body.
 * @param {Promise<String>} message The new sentence.
 * @param {String} tone The alert tone to draw it in (success, warning or info).
 * @return {Promise<Boolean>} Whether the line is on the page: a closed dialogue, or one that reads the file, has none.
 */
const sayStatus = async(body, message, tone) => {
    const text = await message;
    const line = body.querySelector(SELECTORS.status);
    if (!line || !line.isConnected) {
        return false;
    }
    line.classList.remove('alert-success', 'alert-warning', 'alert-info');
    line.classList.add('alert', `alert-${tone}`);
    line.querySelector(SELECTORS.statusText).textContent = text;
    return true;
};

/**
 * Fetch the projection for the uploaded file and paint it into the modal body.
 *
 * @param {Modal} modal The preview modal.
 * @param {Object} state The preview's state, see openPreviewModal().
 * @return {Promise<void>}
 */
const refreshPreview = async(modal, state) => {
    const loading = await makeLoadingBody('central_plans_import_loading');
    modal.setBody(loading.outerHTML);
    syncApply(modal, state);
    const result = await Ajax.call([{
        methodname: 'local_dimensions_preview_import_templates',
        args: state.settings,
    }])[0];
    modal.setBody(result.html);
    syncApply(modal, state);
    if (state.written.size > 0) {
        await sayStatus(
            modal.getBody()[0],
            getString('central_plans_import_writtenbefore', 'local_dimensions', state.written.size),
            'info'
        );
    }
    // Modal setBody() replaces the whole body, toast region included, so re-add it after every paint.
    await addToastRegion(modal.getBody()[0]);
};

/**
 * Expand or collapse one verdict group.
 *
 * @param {HTMLElement} button The group header button.
 * @param {Boolean} open Whether its rows end up shown.
 * @return {void}
 */
const setGroupOpen = (button, open) => {
    const rows = document.getElementById(button.getAttribute('aria-controls'));
    if (!rows) {
        return;
    }
    rows.hidden = !open;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
};

/**
 * Open the verdict group a row is in, so what became of the row is seen.
 *
 * @param {HTMLElement} row The row.
 * @return {void}
 */
const openGroupOf = (row) => {
    const group = row.closest(SELECTORS.group);
    if (group) {
        setGroupOpen(group.querySelector(SELECTORS.groupToggle), true);
    }
};

/**
 * Read the operator's choices off the rendered rows.
 *
 * Only choices travel: an item key, the verdict and fingerprint the row was drawn with, the
 * chosen remedies, the ticked competency keys and any option remaps (a field token and the chosen
 * option of this site). No ids: the server re-derives everything else from the file and the
 * database.
 *
 * @param {HTMLElement} body The modal body.
 * @return {Array} One selection per ticked row.
 */
const collectSelections = (body) => {
    const selections = [];
    body.querySelectorAll(SELECTORS.row).forEach((row) => {
        const check = row.querySelector(SELECTORS.itemCheck);
        if (!check || !check.checked) {
            return;
        }
        // One choice per decision the row waits for: each has radios of its own.
        const remedies = [...row.querySelectorAll(`${SELECTORS.remedy}:checked`)].map((radio) => radio.value);
        const links = [];
        row.querySelectorAll(SELECTORS.link).forEach((link) => {
            const linkcheck = link.querySelector(SELECTORS.linkCheck);
            if (linkcheck && linkcheck.checked) {
                links.push(link.dataset.itemkey);
            }
        });
        const remaps = [];
        row.querySelectorAll(SELECTORS.remap).forEach((select) => {
            remaps.push({token: select.dataset.token, value: select.value});
        });
        selections.push({
            itemkey: row.dataset.itemkey,
            verdict: row.dataset.verdict,
            fingerprint: row.dataset.fingerprint,
            remedies: remedies,
            links: links,
            remaps: remaps,
        });
    });
    return selections;
};

/**
 * Repaint the rows the apply touched, each in its opened group and flashed, and say above them what the
 * run did; a toast says it when the dialogue has gone.
 *
 * @param {HTMLElement} body The modal body.
 * @param {Object} response The apply web service response.
 * @return {Promise<void>}
 */
const paintResults = async(body, response) => {
    await Promise.all(response.results.map(async(result) => {
        const selector = `${SELECTORS.row}[data-itemkey="${result.itemkey}"]`;
        const row = body.querySelector(selector);
        if (!row || !result.html) {
            return;
        }
        // Core's replaceNode rather than outerHTML, so filters are notified of the new content.
        // The web service returns no JS, hence the empty third argument.
        await Templates.replaceNode(row, result.html, '');
        const painted = body.querySelector(selector);
        openGroupOf(painted);
        flashRow(painted);
    }));
    const written = response.counts.created + response.counts.updated;
    const skipped = response.counts.skipped + response.counts.changed + response.counts.gone;
    const message = getString('central_plans_import_applied', 'local_dimensions', {
        written: written,
        skipped: skipped,
        failed: response.counts.failed,
    });
    const tone = skipped + response.counts.failed > 0 ? 'warning' : 'success';
    if (!await sayStatus(body, message, tone)) {
        await addToast(message, {type: tone});
    }
};

/**
 * After a run, bring the line that reports it into view and hand on the focus its press lost.
 *
 * The Apply button was disabled during the run, and stays so with nothing left to apply.
 *
 * @param {Modal} modal The preview modal.
 * @return {void}
 */
const settleView = (modal) => {
    if (focusWasLost()) {
        const footer = modal.getFooter()[0];
        focusFirst(
            footer.querySelector(modal.getActionSelector('save')),
            footer.querySelector(modal.getActionSelector('cancel'))
        );
    }
    const line = modal.getBody()[0].querySelector(SELECTORS.status);
    if (line) {
        line.scrollIntoView({block: 'nearest'});
    }
};

/**
 * Apply the ticked rows.
 *
 * @param {Modal} modal The preview modal.
 * @param {Object} state The preview's state, see openPreviewModal().
 * @param {HTMLElement} pane The tab pane, reloaded once something was written.
 * @return {Promise<void>}
 */
const applySelections = async(modal, state, pane) => {
    const body = modal.getBody()[0];
    const selections = collectSelections(body);
    if (!selections.length) {
        addToast(await getString('central_plans_import_nothingticked', 'local_dimensions'), {type: 'warning'});
        return;
    }
    state.applying = true;
    syncApply(modal, state);
    try {
        const response = await Ajax.call([{
            methodname: 'local_dimensions_apply_import_templates',
            args: {...state.settings, selections: selections},
        }])[0];
        response.results.filter((result) => WRITTEN.includes(result.outcome))
            .forEach((result) => state.written.add(result.itemkey));
        // A preview read again meanwhile is painted first: it would draw over the results, and it hides a toast.
        await Promise.allSettled([state.reading]);
        await paintResults(body, response);
        if (response.counts.created + response.counts.updated > 0) {
            // What was written stays written, so the button that leaves no longer says "Cancel".
            modal.setButtonText('cancel', await getString('closebuttontitle', 'core'));
            if (pane) {
                await reloadPane(pane, undefined, {quiet: true});
            }
        }
    } finally {
        state.applying = false;
        syncApply(modal, state);
        settleView(modal);
    }
};

/**
 * Open the preview modal for an uploaded file.
 *
 * Its state is one object the steps share: settings (the draft handle and parse settings), written (the item
 * keys written so far, which outlive a preview read again), applying (a run is on its way) and reading (the
 * promise of the latest read of the file).
 *
 * @param {HTMLElement} pane The tab pane, reloaded after a successful apply.
 * @param {Object} settings The draft handle and parse settings the upload form returned.
 * @return {Promise<void>}
 */
const openPreviewModal = async(pane, settings) => {
    const [title, savelabel, loading] = await Promise.all([
        getString('central_plans_import_preview_title', 'local_dimensions'),
        getString('central_plans_import_apply', 'local_dimensions'),
        makeLoadingBody('central_plans_import_loading'),
    ]);
    const state = {settings: settings, written: new Set(), applying: false, reading: null};
    const modal = await ModalSaveCancel.create({title: title, body: loading.outerHTML, large: true});
    const read = () => {
        state.reading = refreshPreview(modal, state);
        return state.reading;
    };
    modal.getRoot().addClass('local-dimensions-modal');
    modal.setSaveButtonText(savelabel);
    modal.setRemoveOnClose(true);
    modal.getRoot().on(ModalEvents.shown, () => {
        const dialog = modal.getRoot()[0].querySelector('.modal-dialog');
        ModalRefresh.attach(dialog, read).catch(notifyError);
        read().catch(notifyError);
    });
    modal.getRoot().on('click', SELECTORS.groupToggle, (event) => {
        event.preventDefault();
        const button = event.target.closest(SELECTORS.groupToggle);
        setGroupOpen(button, button.getAttribute('aria-expanded') !== 'true');
    });
    modal.getRoot().on(ModalEvents.save, (event) => {
        // The modal stays open: the outcomes are painted onto the rows the operator was reading.
        event.preventDefault();
        applySelections(modal, state, pane).catch(notifyError);
    });
    modal.show();
};

/**
 * Open the upload modal, then hand the uploaded file to the preview.
 *
 * The preview opens on the upload modal's hidden event, not inside the submit handler: opening a
 * second modal while Bootstrap is still tearing down the first races its body-class cleanup and
 * can leave the page unscrollable.
 *
 * @param {HTMLElement} pane The tab pane, reloaded after a successful apply.
 * @param {HTMLElement} region The plans region (carries the hub context id).
 * @return {Promise<void>}
 */
export const openImportModal = async(pane, region) => {
    let uploaded = null;
    const form = new ModalForm({
        formClass: IMPORT_FORM_CLASS,
        args: {contextid: Number(region.dataset.contextid)},
        modalConfig: {title: await getString('central_plans_import_title', 'local_dimensions')},
    });
    form.addEventListener(form.events.FORM_SUBMITTED, (event) => {
        uploaded = event.detail;
    });
    form.addEventListener(form.events.LOADED, () => {
        form.modal.getRoot().on(ModalEvents.hidden, () => {
            if (!uploaded) {
                return;
            }
            const settings = uploaded;
            uploaded = null;
            openPreviewModal(pane, settings).catch(notifyError);
        });
    });
    form.show();
};
