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
 * "Browse frameworks" modal for the Competency hub Plans tab: a framework selector on top of
 * the shared framework-competency browser (central/competency_tree_browser — debounced search,
 * lazy tree, checkbox rows, infinite scroll). Selected competencies are added by the plugin's own
 * service, under the lock of the template's order, and the caller is told.
 *
 * @module     local_dimensions/central/competency_browser
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import {notifyError} from 'local_dimensions/central/errors';
import Templates from 'core/templates';
import {decodeEntities, escapeHtml} from 'local_dimensions/central/escape';
import {getString} from 'core/str';
import {add as addToast} from 'local_dimensions/central/toast';
import {applyMode, destroyBrowser, getCheckedIds, initBrowser} from 'local_dimensions/central/competency_tree_browser';

const SELECTORS = {
    framework: '[data-region="framework"]',
    list: '[data-region="competency-list"]',
};

/** @type {Number} The most competencies one request names (template_order::MOST). */
const MOST = 100;

/** @type {Object} What is said of those that were not added, by what the service answered of each. */
const REASONS = {
    already: 'central_browseframeworks_alreadyadded',
    hidden: 'central_browseframeworks_hidden',
    gone: 'central_browseframeworks_gone',
};

/**
 * Enable the Add button only while at least one pickable competency is checked.
 *
 * @param {Object} modal The browse-frameworks modal.
 * @param {Object} state Browser state.
 * @return {void}
 */
const updateAddButton = (modal, state) => {
    modal.setButtonDisabled('save', getCheckedIds(state).length === 0);
};

/**
 * Say why some were not added: each reason once, with the names of those it stopped. Core prints a toast's words as HTML.
 *
 * @param {Object[]} results What the service answered of each: {id, status}.
 * @param {Map} names What the chosen ones are called, by their ids.
 * @return {Promise<void>}
 */
const tellRefused = async(results, names) => {
    for (const [status, key] of Object.entries(REASONS)) {
        const stopped = results.filter((result) => result.status === status).map(({id}) => names.get(id) ?? String(id));
        if (stopped.length > 0) {
            const words = await getString(key, 'local_dimensions');
            await addToast(`${escapeHtml(stopped.join(', '))}: ${words}`, {type: 'warning'});
        }
    }
};

/**
 * Add the checked-and-enabled competencies to the template, tell of those that were not and have the template read again.
 *
 * A request is whole or not at all, but for those the service names a reason of. After one that failed no other is made. Where it
 * was not the service's own refusal, such as a lost connection, nobody knows what was added: the answer alone may have been lost.
 *
 * @param {Object} state Browser state.
 * @param {Event} event The modal save event.
 * @return {Promise<void>}
 */
const addSelected = async(state, event) => {
    const competencyids = getCheckedIds(state);
    if (!competencyids.length) {
        // Core closes the dialogue on save unless the save event is prevented.
        event.preventDefault();
        return;
    }
    const names = new Map(competencyids.map((id) => [id, state.names.get(String(id))]));
    const results = [];
    let unknown = false;
    try {
        for (let from = 0; from < competencyids.length; from += MOST) {
            const answer = await Ajax.call([{
                methodname: 'local_dimensions_add_template_competencies',
                args: {templateid: state.templateid, competencyids: competencyids.slice(from, from + MOST)},
            }])[0];
            results.push(...answer.results);
        }
    } catch (error) {
        unknown = !error?.errorcode;
        notifyError(error);
    }
    // One that is there already came from somebody else, and the page does not show it.
    if (unknown || results.some(({status}) => status === 'added' || status === 'already')) {
        state.onadded();
    }
    await tellRefused(results, names);
};

/**
 * Open the browse-frameworks modal for a template.
 *
 * @param {Object} args
 * @param {Number} args.templateid
 * @param {Number} args.contextid The context whose structures are offered, with those above it.
 * @param {Array} args.excludeids The ids of the competencies already on the template.
 * @param {Function} args.onadded Called once competencies were added, were it only some of those chosen, or may have been.
 * @return {Promise<void>}
 */
export const show = async({templateid, contextid, excludeids, onadded}) => {
    const [addedlabel, loadmorelabel, emptylabel] = await Promise.all([
        getString('central_browseframeworks_alreadyadded', 'local_dimensions'),
        getString('central_browseframeworks_loadmore', 'local_dimensions'),
        getString('central_browseframeworks_empty', 'local_dimensions'),
    ]);

    const frameworks = await Ajax.call([{
        methodname: 'core_competency_list_competency_frameworks',
        args: {sort: 'shortname', context: {contextid: contextid}, includes: 'parents', onlyvisible: true},
    }])[0];

    const tplcontext = {
        hasframeworks: frameworks.length > 0,
        frameworks: frameworks.map((framework, index) => ({
            id: framework.id,
            // The core exporter escapes the name, and the template's double stash would do it again.
            shortname: decodeEntities(framework.shortname),
            selected: index === 0,
        })),
    };
    const {html} = await Templates.renderForPromise('local_dimensions/central/competency_browser', tplcontext);

    const [title, addlabel] = await Promise.all([
        getString('central_browseframeworks', 'local_dimensions'),
        getString('central_browseframeworks_add', 'local_dimensions'),
    ]);
    const modal = await ModalSaveCancel.create({title, body: html});
    modal.getRoot().addClass('local-dimensions-modal');
    modal.setSaveButtonText(addlabel);
    modal.setRemoveOnClose(true);
    // Nothing is checked yet, and with no frameworks there is nothing to check at all.
    modal.setButtonDisabled('save', true);

    const root = modal.getRoot()[0];
    const state = {
        frameworkid: frameworks.length ? Number(frameworks[0].id) : 0,
        checked: new Set(),
        names: new Map(),
        excluded: new Set(excludeids.map(String)),
        excludedsuffix: () => addedlabel,
        loadmorelabel: loadmorelabel,
        emptylabel: emptylabel,
        templateid: templateid,
        onadded: onadded,
        root: root,
        listEl: root.querySelector(SELECTORS.list),
    };

    if (frameworks.length) {
        const fwselect = root.querySelector(SELECTORS.framework);
        if (fwselect) {
            fwselect.addEventListener('change', () => {
                state.frameworkid = Number(fwselect.value);
                // Selections are per framework: keeping them across a switch would silently
                // add competencies from a framework no longer on screen.
                state.checked.clear();
                updateAddButton(modal, state);
                applyMode(state, 'tree', '').catch(notifyError);
            });
        }
        await initBrowser(state);
        // Registered after the browser's own click handler so row-click toggles are
        // already applied when the button state is recomputed.
        state.listEl.addEventListener('click', () => updateAddButton(modal, state));
        state.listEl.addEventListener('change', () => updateAddButton(modal, state));
    }

    modal.getRoot().on(ModalEvents.save, (event) => addSelected(state, event).catch(notifyError));
    modal.getRoot().on(ModalEvents.hidden, () => destroyBrowser(state));

    modal.show();
};
