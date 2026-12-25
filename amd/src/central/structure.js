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
 * Structure tab: master-detail selection, no-reload framework switch, create/edit/move/
 * delete competency, and competency rule configuration. The tree is lazy — children and
 * overflow roots are fetched on demand via local_dimensions_browse_structure, so the page
 * never ships the whole framework model. The System / Course category context is owned by
 * the shared page-level selector (local_dimensions/central/context).
 *
 * @module     local_dimensions/central/structure
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import {flashRow} from 'local_dimensions/central/flash';
import Modal from 'core/modal';
import ModalEvents from 'core/modal_events';
import ModalForm from 'core_form/modalform';
import ModalSaveCancel from 'core/modal_save_cancel';
import Notification from 'core/notification';
import {notifyError} from 'local_dimensions/central/errors';
import Templates from 'core/templates';
import {show as showRuleConfigModal} from 'local_dimensions/central/rule_config';
import {open as openLinksModal} from 'local_dimensions/central/competency_links';
import {open as openRelatedModal} from 'local_dimensions/central/related_competencies';
import {askDelete, oneAtATime} from 'local_dimensions/central/question';
import {escapeHtml} from 'local_dimensions/central/escape';
import * as DeleteCheck from 'local_dimensions/central/delete_check';
import {getString} from 'core/str';
import {add as addToast} from 'local_dimensions/central/toast';
import {renderDetailInto, openCompetencyDetailModal} from 'local_dimensions/central/competency_detail';
import {initMasterResizer} from 'local_dimensions/central/pane_resizer';
import {reloadPane} from 'local_dimensions/central/tabs';
import * as ActionFooter from 'local_dimensions/central/action_footer';
import * as Preferences from 'local_dimensions/central/preferences';
import * as RuleReset from 'local_dimensions/central/rule_reset';
import {setUrlParams, urlCompetencyId} from 'local_dimensions/central/deeplink';
import * as Frameworks from 'local_dimensions/central/frameworks';

const FORM_CLASS = 'local_dimensions\\form\\competency_dynamic_form';
const PAGE_SIZE = 25;

const SELECTORS = {
    region: '[data-region="structure"]',
    frameworkSelect: '[data-region="framework-select"]',
    treePane: '[data-region="tree-pane"]',
    tree: '[data-region="competency-tree"]',
    rootLoadMore: '[data-region="root-loadmore"]',
    toggle: '[data-action="toggle"]',
    node: '.local-dimensions-central-node',
    row: '[data-action="select"]',
    edit: '[data-action="edit"]',
    addChild: '[data-action="addchild"]',
    rules: '[data-action="rules"]',
    links: '[data-action="links"]',
    related: '[data-action="related"]',
    moveTo: '[data-action="moveto"]',
    remove: '[data-action="delete"]',
    detailEmpty: '[data-region="detail-empty"]',
    detailContent: '[data-region="detail-content"]',
    detailCourses: '[data-region="detail-courses"]',
    detailRelated: '[data-region="detail-related"]',
    detailRelatedList: '[data-region="detail-related-list"]',
    detailRelatedCount: '[data-region="detail-related-count"]',
    openRelated: '[data-action="open-related"]',
    nodeDragHandle: '[data-region="node-drag-handle"]',
    showUsage: '[data-action="show-usage"]',
    addBtn: '[data-action="add"]',
    addHint: '[data-region="add-hint"]',
    expandAll: '[data-action="expand-all"]',
    collapseAll: '[data-action="collapse-all"]',
    displayOptions: '[data-action="display-options"]',
    displayPanel: '[data-region="display-options-panel"]',
    displayToggle: '[data-display-toggle]',
    searchInput: '[data-region="structure-search"]',
    searchResults: '[data-region="search-results"]',
    childLoadMore: '[data-region="child-loadmore"]',
    structureBody: '[data-region="structure-body"]',
    structureResizer: '[data-region="structure-resizer"]',
    switchView: '[data-action="switch-view"]',
};

/**
 * @type {String[]} The tab's views (structure::VIEWS); the classic list only in classic mode. The server resolves
 * the view and the mode, and only offers the cells of the mode's views.
 */
const VIEWS = ['list', 'outline', 'map', 'both'];
/** @type {String[]} The views of the one React workspace (structure::WORKSPACE_VIEWS). */
const WORKSPACE_VIEWS = ['outline', 'map', 'both'];
/**
 * @type {String} The event that tells the workspace its new layout (LAYOUT_EVENT in
 * js/esm/src/hubv2/selection.ts; hub_javascript_guards_test holds the two names equal).
 */
const LAYOUT_EVENT = 'local_dimensions:hubv2-layout';

/**
 * @type {String} The event that asks the workspace to draw the tab again when nothing is open in it (REDRAW_EVENT in
 * js/esm/src/hubv2/selection.ts).
 */
const REDRAW_EVENT = 'local_dimensions:hubv2-redraw';

/** @type {HTMLElement|null} */
let activeRow = null;
/** @type {HTMLElement|null} The tab region, captured at init for the footer dispatch. */
let activeRegion = null;
/** @type {HTMLElement|null} The tab pane, captured at init for the footer dispatch. */
let activePane = null;
/** @type {Array} */
let rulesModules = [];
/** @type {Array} */
let courseOutcomes = [];
/** @type {Array} */
let moduleOutcomes = [];
/** @type {Number} */
let activeFrameworkid = 0;
/** @type {Promise<String>|null} */
let loadMoreLabelPromise = null;
/** @type {Number} setTimeout id for debouncing the structure search. */
let searchDebounce = 0;

/** @type {Number} Maximum branches a single "expand all" will open before stopping. */
const EXPAND_CAP = 200;
/** @type {Array} Snapshot of all framework <option> descriptors for client-side filtering. */
let frameworkOptions = [];
/** @type {Object} Map of toggle key to the CSS class it controls on the tree container. */
const DISPLAY_CLASSES = {tax: 'show-tax', id: 'show-id', rule: 'show-rule'};

/**
 * Read a JSON island embedded in the tab.
 *
 * @param {HTMLElement} region
 * @param {String} dataRegion
 * @param {*} fallback
 * @return {*}
 */
const readJson = (region, dataRegion, fallback) => {
    const node = region.querySelector(`[data-region="${dataRegion}"]`);
    if (!node) {
        return fallback;
    }
    try {
        return JSON.parse(node.textContent || 'null') || fallback;
    } catch (e) {
        return fallback;
    }
};

/**
 * Fetch one page of a parent's direct children (0 = roots) from browse_structure.
 *
 * @param {Number} parentid
 * @param {Number} limitfrom
 * @return {Promise<Object>} Resolves to {items, total}.
 */
const browse = (parentid, limitfrom) => Ajax.call([{
    methodname: 'local_dimensions_browse_structure',
    args: {
        frameworkid: activeFrameworkid,
        parentid: Number(parentid),
        limitfrom: Number(limitfrom),
        limitnum: PAGE_SIZE,
    },
}])[0];

/**
 * Render competency nodes (from browse_structure) into a container.
 *
 * @param {HTMLElement} container
 * @param {Array} items
 * @return {Promise<void>}
 */
const renderNodes = async(container, items) => {
    for (const item of items) {
        const {html, js} = await Templates.renderForPromise('local_dimensions/central/structure_node', item);
        await Templates.appendNodeContents(container, html, js);
    }
};

/**
 * Build a "load more" control that runs the given loader on click: a solid accent button
 * with a "+N" count of the next page, and a "Showing N of T" hint beside it.
 *
 * @param {Function} loader Async loader to run.
 * @param {Number} shown Items already shown at this level.
 * @param {Number} total Total items at this level across all pages.
 * @return {HTMLElement}
 */
const makeLoadMore = (loader, shown, total) => {
    const wrap = document.createElement('div');
    wrap.className = 'local-dimensions-central-structure-loadmore-wrap';
    wrap.dataset.region = 'child-loadmore';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'local-dimensions-central-structure-loadmore';

    const icon = document.createElement('i');
    icon.className = 'fa fa-arrow-down';
    icon.setAttribute('aria-hidden', 'true');
    button.appendChild(icon);

    const label = document.createElement('span');
    button.appendChild(label);
    if (loadMoreLabelPromise) {
        loadMoreLabelPromise.then((text) => {
            label.textContent = text;
            return text;
        }).catch(notifyError);
    }

    const count = document.createElement('span');
    count.className = 'local-dimensions-central-structure-loadmore-count';
    count.textContent = '+' + Math.min(PAGE_SIZE, Math.max(0, total - shown));
    button.appendChild(count);

    button.addEventListener('click', () => loader().catch(notifyError));
    wrap.appendChild(button);

    const hint = document.createElement('span');
    hint.className = 'local-dimensions-central-structure-loadmore-hint';
    getString('central_structure_loadmoreshown', 'local_dimensions', {shown: shown, total: total})
        .then((text) => {
            hint.textContent = text;
            return text;
        })
        .catch(notifyError);
    wrap.appendChild(hint);

    return wrap;
};

/**
 * Load and render the next page of a node's children into its container, managing the
 * per-container "load more" link.
 *
 * @param {HTMLElement} container The [data-children] container.
 * @param {Number} parentid
 * @return {Promise<void>}
 */
const loadChildPage = async(container, parentid) => {
    const existing = container.querySelector(':scope > [data-region="child-loadmore"]');
    if (existing) {
        existing.remove();
    }
    const offset = Number(container.dataset.offset || '0');
    const response = await browse(parentid, offset);
    await renderNodes(container, response.items);
    const newoffset = offset + response.items.length;
    container.dataset.offset = String(newoffset);
    if (newoffset < response.total && response.items.length > 0) {
        const loadmore = makeLoadMore(() => loadChildPage(container, parentid), newoffset, response.total);
        // Indent the control to the child level (aligns it under the rows at this depth).
        const inner = container.querySelector('.local-dimensions-central-structure-node-inner');
        if (inner && inner.style.paddingLeft) {
            loadmore.style.paddingLeft = 'calc(10px + ' + inner.style.paddingLeft + ')';
        }
        container.appendChild(loadmore);
    }
};

/**
 * Read the persisted structure display-toggle choice from the shared preferences store.
 *
 * @return {Object} Map of toggle key to boolean.
 */
const readDisplayPrefs = () => ({...Preferences.getDisplay().structure});

/**
 * Persist the structure display-toggle choice via the shared preferences store.
 *
 * @param {Object} prefs Map of toggle key to boolean.
 */
const writeDisplayPrefs = (prefs) => {
    Preferences.saveDisplay({structure: prefs});
};

/**
 * Show or hide the hidden-framework options in the framework dropdown without reloading the
 * tab. The currently selected framework always stays visible.
 *
 * @param {HTMLElement} region
 * @param {Boolean} show Whether to include hidden frameworks in the dropdown.
 */
const applyShowHidden = (region, show) => {
    const select = region.querySelector(SELECTORS.frameworkSelect);
    if (!select || !frameworkOptions.length) {
        return;
    }
    const current = select.value;
    select.innerHTML = '';
    frameworkOptions.forEach((framework) => {
        if (!show && framework.hidden && framework.value !== current) {
            return;
        }
        const option = document.createElement('option');
        option.value = framework.value;
        option.textContent = framework.label;
        if (framework.value === current) {
            option.selected = true;
        }
        select.appendChild(option);
    });
};

/**
 * Reconcile the toggle checkboxes and tree classes with the persisted choice (or the
 * server-rendered defaults when nothing is stored). Runs on every init so the choice
 * survives a pane reload.
 *
 * @param {HTMLElement} region
 */
const applyDisplayPrefs = (region) => {
    const tree = region.querySelector(SELECTORS.tree);
    if (!tree) {
        return;
    }
    const stored = readDisplayPrefs();
    region.querySelectorAll(SELECTORS.displayToggle).forEach((cb) => {
        const key = cb.dataset.displayToggle;
        const on = Object.prototype.hasOwnProperty.call(stored, key) ? Boolean(stored[key]) : cb.checked;
        cb.checked = on;
        tree.classList.toggle(DISPLAY_CLASSES[key], on);
    });
};

/**
 * Restore the display-options panel open/collapsed state from the preferences
 * store, so the gear choice survives pane reloads and future visits.
 *
 * @param {HTMLElement} region
 */
const applyPanelState = (region) => {
    const panel = region.querySelector(SELECTORS.displayPanel);
    const gear = region.querySelector(SELECTORS.displayOptions);
    if (!panel || !gear) {
        return;
    }
    const open = Boolean(Preferences.getDisplay().panels.structure);
    panel.hidden = !open;
    gear.setAttribute('aria-expanded', open ? 'true' : 'false');
};

/**
 * Render search hits as clickable result buttons (or hide the list when empty).
 *
 * @param {HTMLElement} region
 * @param {Array} items Hits from search_structure: {id, shortname, idnumber, path, pathids}.
 */
const renderSearchResults = (region, items) => {
    const list = region.querySelector(SELECTORS.searchResults);
    if (!list) {
        return;
    }
    list.innerHTML = '';
    if (!items.length) {
        list.hidden = true;
        return;
    }
    items.forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'list-group-item list-group-item-action text-start';
        button.dataset.id = String(item.id);
        button.dataset.pathids = JSON.stringify(item.pathids || []);
        const name = document.createElement('span');
        name.className = 'fw-medium';
        name.textContent = item.shortname;
        button.appendChild(name);
        if (item.idnumber) {
            const idn = document.createElement('span');
            idn.className = 'font-monospace small text-muted ms-2';
            idn.textContent = item.idnumber;
            button.appendChild(idn);
        }
        if (item.path) {
            const path = document.createElement('div');
            path.className = 'small text-muted';
            path.textContent = item.path;
            button.appendChild(path);
        }
        list.appendChild(button);
    });
    list.hidden = false;
};

/**
 * Run the framework-scoped search for the current query and render the results.
 *
 * @param {HTMLElement} region
 * @param {String} query
 * @return {Promise<void>}
 */
const runSearch = async(region, query) => {
    const response = await Ajax.call([{
        methodname: 'local_dimensions_search_structure',
        args: {frameworkid: activeFrameworkid, query, limitfrom: 0, limitnum: 25},
    }])[0];
    renderSearchResults(region, response.items);
};

/** @type {Number} Safety cap on load-more iterations during a reveal-walk. */
const REVEAL_CAP = 100;

/**
 * Page in nodes at one tree level until the node with the given id is present, or until
 * there are no more pages. Level is the roots when parentid is 0, else a node's children.
 *
 * @param {HTMLElement} region
 * @param {Number} id The competency id to surface.
 * @param {Number} parentid The parent whose level holds it (0 = roots).
 * @param {String} selector A SELECTORS entry to match the node element by (toggle or row).
 * @return {Promise<HTMLElement|null>}
 */
const ensureLoaded = async(region, id, parentid, selector) => {
    const find = () => region.querySelector(`${selector}[data-id="${id}"]`);
    let guard = 0;
    for (;;) {
        const found = find();
        if (found) {
            return found;
        }
        if (guard >= REVEAL_CAP) {
            return null;
        }
        guard += 1;
        if (parentid === 0) {
            if (!region.querySelector(SELECTORS.rootLoadMore)) {
                return null;
            }
            await loadMoreRoots(region);
        } else {
            const container = region.querySelector(`[data-children="${parentid}"]`);
            if (!container) {
                return null;
            }
            const more = container.querySelector(`:scope > ${SELECTORS.childLoadMore}`);
            if (container.dataset.loaded !== '1' || !more) {
                return null;
            }
            await loadChildPage(container, parentid);
        }
    }
};

/**
 * Reveal and select a competency by expanding its ancestor path, then scroll + flash it.
 *
 * @param {HTMLElement} region
 * @param {Number} targetid
 * @param {Array} pathids Ancestor id chain root->parent (empty for a root).
 * @return {Promise<void>}
 */
const revealNode = async(region, targetid, pathids) => {
    const list = region.querySelector(SELECTORS.searchResults);
    let parentid = 0;
    for (const ancestorid of pathids) {
        const toggle = await ensureLoaded(region, Number(ancestorid), parentid, SELECTORS.toggle);
        if (!toggle) {
            addToast(await getString('managecompetencies_searchnotintree', 'local_dimensions'));
            return;
        }
        if (toggle.getAttribute('aria-expanded') === 'false') {
            await toggleNode(region, toggle);
        }
        parentid = Number(ancestorid);
    }
    const row = await ensureLoaded(region, Number(targetid), parentid, SELECTORS.row);
    if (!row) {
        addToast(await getString('managecompetencies_searchnotintree', 'local_dimensions'));
        return;
    }
    if (list) {
        list.hidden = true;
    }
    selectRow(region, row);
    // Under reduced motion the scroll is a jump; the selected row still marks where it landed.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollIntoView({block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth'});
    flashRow(row);
};

/**
 * Fetch and render the selected competency's referenced (related) competencies as chips,
 * hiding the section when there are none. Guarded so a rapid row switch cannot paint stale
 * chips. The section markup only exists in the inline pane (not the modal), so this no-ops there.
 *
 * @param {HTMLElement} content The detail-content container.
 * @param {Number} competencyid The selected competency id.
 * @param {Function} isactive Returns whether the selection is still current.
 * @return {Promise<void>}
 */
const populateRelated = async(content, competencyid, isactive) => {
    const section = content.querySelector(SELECTORS.detailRelated);
    const list = content.querySelector(SELECTORS.detailRelatedList);
    const count = content.querySelector(SELECTORS.detailRelatedCount);
    if (!section || !list) {
        return;
    }
    // Reset immediately so the previous competency's chips never linger during the fetch.
    section.hidden = true;
    list.innerHTML = '';
    const response = await Ajax.call([{
        methodname: 'local_dimensions_list_related_competencies',
        args: {competencyid: competencyid},
    }])[0];
    const items = (response.items || []).map((item) => ({id: item.id, name: item.shortname}));
    if (!isactive() || items.length === 0) {
        return;
    }
    if (count) {
        count.textContent = String(items.length);
    }
    const {html} = await Templates.renderForPromise('local_dimensions/central/structure_related_chips', {items: items});
    if (isactive()) {
        list.innerHTML = html;
        section.hidden = false;
    }
};

/**
 * Populate the detail pane from the selected tree row.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement} row
 */
const selectRow = (region, row) => {
    activeRow = row;
    region.querySelectorAll(SELECTORS.row).forEach((node) => {
        node.classList.remove('active');
        node.removeAttribute('aria-current');
    });
    row.classList.add('active');
    // Expose the selection to assistive tech (the visual cue is a border + bold name).
    row.setAttribute('aria-current', 'true');
    // Mark the whole node row so the selection border and background span its full width.
    region.querySelectorAll('.local-dimensions-central-node-active')
        .forEach((node) => node.classList.remove('local-dimensions-central-node-active'));
    const nodewrap = row.closest(SELECTORS.node);
    if (nodewrap) {
        nodewrap.classList.add('local-dimensions-central-node-active');
    }

    region.querySelector(SELECTORS.detailEmpty).hidden = true;
    const content = region.querySelector(SELECTORS.detailContent);
    content.hidden = false;
    const isactive = () => row.classList.contains('active');
    renderDetailInto(content, row.dataset, isactive, 'tree');
    populateRelated(content, Number(row.dataset.id), isactive).catch(notifyError);

    // The header "Add competency" button is context-sensitive; reflect the selected parent.
    const hint = region.querySelector(SELECTORS.addHint);
    if (hint) {
        getString('managecompetencies_addhint_child', 'local_dimensions', row.dataset.name || '')
            .then((label) => {
                hint.textContent = label;
                return label;
            })
            .catch(notifyError);
    }

    // Mirror the selected competency's CRUD actions into the shared sticky footer.
    // Managers only; the async render is guarded so a rapid row switch cannot leave
    // the footer bound to a stale selection.
    if (region.dataset.canmanage === '1') {
        Templates.renderForPromise('local_dimensions/central/structure_footer_actions', {
            canmanage: true,
            /* A competency rule is computed from child competencies, so a competency without any takes
               none; core resets a parent's rule whenever a child is created, deleted or moved, so a
               leaf never keeps one to clear. Every path that changes children re-renders the row from
               the server and re-renders this footer, so the flag is never stale. */
            canrule: row.dataset.haschildren === '1',
        }).then(({html}) => {
            // Still the active row (guards rapid row switches) and still on the active
            // Structure tab (guards a tab switch during the async render).
            if (row.classList.contains('active') && region.closest('.tab-pane.active')) {
                ActionFooter.show(html, dispatchStructureAction);
            }
            return null;
        }).catch(Notification.exception);
    }
};

/**
 * Expand or collapse a competency node, fetching its children the first time it is opened.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement} button The toggle button.
 * @return {Promise<void>}
 */
const toggleNode = async(region, button) => {
    const id = Number(button.dataset.id);
    const container = region.querySelector(`[data-children="${id}"]`);
    if (!container) {
        return;
    }
    const icon = button.querySelector('i');

    if (container.dataset.open === '1') {
        container.hidden = true;
        container.dataset.open = '0';
        button.setAttribute('aria-expanded', 'false');
        if (icon) {
            icon.className = 'fa fa-chevron-right';
        }
        return;
    }

    if (container.dataset.loaded !== '1') {
        // Mark loaded before awaiting so a rapid second click can't double-fetch;
        // reset on failure so a transient error can still be retried.
        container.dataset.loaded = '1';
        try {
            await loadChildPage(container, id);
        } catch (e) {
            container.dataset.loaded = '0';
            throw e;
        }
    }

    container.hidden = false;
    container.dataset.open = '1';
    button.setAttribute('aria-expanded', 'true');
    if (icon) {
        icon.className = 'fa fa-chevron-down';
    }
};

/**
 * Progressively expand every branch, fetching children on demand. Stops after EXPAND_CAP
 * branches and toasts, so a very large framework cannot hang the browser.
 *
 * @param {HTMLElement} region
 * @return {Promise<void>}
 */
const expandAll = async(region) => {
    let opened = 0;
    for (;;) {
        const next = region.querySelector(`${SELECTORS.toggle}[aria-expanded="false"]`);
        if (!next) {
            return;
        }
        await toggleNode(region, next);
        opened += 1;
        if (opened >= EXPAND_CAP) {
            addToast(await getString('managecompetencies_expandcapped', 'local_dimensions', EXPAND_CAP));
            return;
        }
    }
};

/**
 * Collapse every open branch (no fetching; children stay cached for re-expansion).
 *
 * @param {HTMLElement} region
 */
const collapseAll = (region) => {
    region.querySelectorAll(`${SELECTORS.toggle}[aria-expanded="true"]`).forEach((toggle) => {
        const container = region.querySelector(`[data-children="${Number(toggle.dataset.id)}"]`);
        if (container) {
            container.hidden = true;
            container.dataset.open = '0';
        }
        toggle.setAttribute('aria-expanded', 'false');
        const icon = toggle.querySelector('i');
        if (icon) {
            icon.className = 'fa fa-chevron-right';
        }
    });
};

/**
 * Load the next page of roots, inserting them before the root "load more" button.
 *
 * @param {HTMLElement} region
 * @return {Promise<void>}
 */
const loadMoreRoots = async(region) => {
    const tree = region.querySelector(SELECTORS.tree);
    const button = region.querySelector(SELECTORS.rootLoadMore);
    if (!tree || !button) {
        return;
    }
    // The button lives inside its wrap (button + hint); insert new roots before that wrap.
    const anchor = button.closest('.local-dimensions-central-structure-loadmore-wrap') || button;
    const offset = Number(button.dataset.offset || '0');
    const response = await browse(0, offset);
    const wrapper = document.createElement('div');
    await renderNodes(wrapper, response.items);
    while (wrapper.firstChild) {
        tree.insertBefore(wrapper.firstChild, anchor);
    }
    const newoffset = offset + response.items.length;
    button.dataset.offset = String(newoffset);
    if (newoffset >= response.total || response.items.length === 0) {
        anchor.remove();
        return;
    }
    // Refresh the "+N" count and the "Showing N of T" hint for the next page.
    const count = button.querySelector('.local-dimensions-central-structure-loadmore-count');
    if (count) {
        count.textContent = '+' + Math.min(PAGE_SIZE, Math.max(0, response.total - newoffset));
    }
    const hint = anchor.querySelector('.local-dimensions-central-structure-loadmore-hint');
    if (hint) {
        getString('central_structure_loadmoreshown', 'local_dimensions', {shown: newoffset, total: response.total})
            .then((text) => {
                hint.textContent = text;
                return text;
            })
            .catch(notifyError);
    }
};

/**
 * Fetch every direct child of a competency (all pages) as {id, shortname} for the rule editor.
 *
 * @param {Number} parentid
 * @return {Promise<Array>}
 */
const fetchAllChildren = async(parentid) => {
    const children = [];
    let offset = 0;
    for (;;) {
        const response = await browse(parentid, offset);
        response.items.forEach((item) => children.push({id: item.id, shortname: item.shortname}));
        offset += response.items.length;
        if (offset >= response.total || response.items.length === 0) {
            break;
        }
    }
    return children;
};

/**
 * Refresh a single competency's node in place after an edit: re-render its row from fresh
 * server data (keeping the children container + expansion) and re-select it so the detail pane
 * updates — without reloading the whole tab, so the tree state is preserved. Falls back to a full
 * reload when the node is gone, or to reload-and-reveal when it was reparented during the edit
 * (its position in the tree changed).
 *
 * @param {HTMLElement} pane
 * @param {Number} id Competency id.
 * @return {Promise<void>}
 */
const refreshNode = async(pane, id) => {
    const region = document.querySelector(SELECTORS.region);
    const existing = region && region.querySelector(`${SELECTORS.node}[data-node="${id}"]`);
    if (!region || !existing) {
        await reloadPane(pane);
        return;
    }
    const response = await Ajax.call([{
        methodname: 'local_dimensions_get_structure_node',
        args: {competencyid: id},
    }])[0];
    const data = response && response.found ? response.node : null;
    if (!data) {
        await reloadPane(pane);
        return;
    }
    const oldrow = existing.querySelector(SELECTORS.row);
    const wasactive = !!(oldrow && oldrow.classList.contains('active'));

    // The edit form can reparent the competency; a moved node changes its tree position, which
    // an in-place row swap cannot represent — reload and reveal it at its new location instead.
    if (oldrow && Number(oldrow.dataset.parentid) !== Number(data.parentid)) {
        await reloadPane(pane);
        const fresh = document.querySelector(SELECTORS.region);
        if (fresh) {
            await revealNode(fresh, id, response.pathids || []);
        }
        return;
    }

    // Re-render the row line from the fresh node and swap it in, keeping the untouched children
    // container and the expanded/collapsed toggle state.
    const {html, js} = await Templates.renderForPromise('local_dimensions/central/structure_node', data);
    const holder = document.createElement('div');
    await Templates.appendNodeContents(holder, html, js);
    const freshline = holder.querySelector('.local-dimensions-central-structure-node-row');
    const oldline = existing.querySelector(':scope > .local-dimensions-central-structure-node-row');
    if (!freshline || !oldline) {
        await reloadPane(pane);
        return;
    }
    const container = existing.querySelector(`[data-children="${id}"]`);
    const expanded = !!(container && container.dataset.open === '1');
    oldline.replaceWith(freshline);
    if (expanded) {
        const toggle = freshline.querySelector(SELECTORS.toggle);
        if (toggle) {
            toggle.setAttribute('aria-expanded', 'true');
            const icon = toggle.querySelector('i');
            if (icon) {
                icon.className = 'fa fa-chevron-down';
            }
        }
    }
    if (wasactive) {
        const freshrow = freshline.querySelector(SELECTORS.row);
        if (freshrow) {
            selectRow(region, freshrow);
        }
    }
};

/**
 * Open the competency modal form. On success, editing an existing competency refreshes just
 * that node in place (keeping the tree expansion + selection); creating one reloads the tab so
 * the new node appears. Adding under a parent with a completion rule asks first: core resets it; under one that is gone
 * nothing opens, and the tab is reloaded without it.
 * One press at a time, until the form is on the page.
 *
 * @param {HTMLElement} pane
 * @param {Object} args
 * @param {String} titlekey
 */
const openForm = oneAtATime(async(pane, args, titlekey) => {
    const editingid = Number(args.id) || 0;
    if (editingid === 0 && !await RuleReset.confirmAdd(Number(args.parentid) || 0, () => reloadPane(pane).catch(notifyError))) {
        return;
    }
    const form = new ModalForm({
        formClass: FORM_CLASS,
        args,
        modalConfig: {title: await getString(titlekey, 'tool_lp')},
    });
    form.addEventListener(form.events.FORM_SUBMITTED, () => {
        if (editingid > 0) {
            refreshNode(pane, editingid).catch(notifyError);
        } else {
            reloadPane(pane).catch(notifyError);
        }
    });
    await form.show();
});

/**
 * Tell why a competency cannot be deleted.
 *
 * @param {string} name The competency's name, already escaped for HTML.
 * @param {Object} answer The delete check's answer.
 * @return {Promise<void>}
 */
const showDeleteBlocked = async(name, answer) => {
    const [title, body] = await Promise.all([
        getString('hubv2_delete_blocked_title', 'local_dimensions'),
        DeleteCheck.blockedBody(name, answer),
    ]);
    await Notification.alert(title, body);
};

/**
 * Confirm and delete the active competency, one press at a time.
 *
 * @param {HTMLElement} pane
 * @param {HTMLElement} row
 */
const confirmDelete = oneAtATime(async(pane, row) => {
    // The row carries the plain name, and every dialogue body below is HTML.
    const name = escapeHtml(row.dataset.name || '');
    const id = Number(row.dataset.id);
    try {
        // Asked first, so a competency core will refuse gets its reasons and no delete is attempted.
        const answer = await DeleteCheck.check(id);
        if (!answer.candelete) {
            await showDeleteBlocked(name, answer);
            return;
        }
        const [title, question] = await Promise.all([getString('delete'), DeleteCheck.confirmBody(name, answer)]);
        if (!await askDelete(title, question)) {
            return;
        }
        const [success] = await Promise.all(
            Ajax.call([{methodname: 'core_competency_delete_competency', args: {id}}])
        );
        if (success === false) {
            // Something started using it between the check and the delete: say what.
            const again = await DeleteCheck.check(id);
            if (again.candelete) {
                await Notification.alert(null, await getString('competencycannotbedeleted', 'tool_lp', name));
            } else {
                await showDeleteBlocked(name, again);
            }
            return;
        }
        await reloadPane(pane);
    } catch (error) {
        notifyError(error);
    }
});

/**
 * Persist a rule config via core_competency_update_competency, then update the node in place.
 *
 * Only the id and the rule fields are sent; the service leaves every omitted field untouched.
 * Echoing a core_competency_read_competency record back would store its display formatting: the
 * name escaped once more on every rule save, the description as filtered HTML.
 *
 * @param {HTMLElement} row The selected [data-action="select"] element to update + flash.
 * @param {Object} config {ruletype, ruleoutcome, ruleconfig}.
 * @return {Promise<void>}
 */
const persistRule = (row, config) => {
    const id = Number(row.dataset.id);
    return Ajax.call([{
        methodname: 'core_competency_update_competency',
        args: {
            competency: {
                id: id,
                ruletype: config.ruletype,
                ruleoutcome: config.ruleoutcome,
                ruleconfig: config.ruleconfig,
            },
        },
    }])[0]
        .then(() => getString('changessaved'))
        .then((message) => {
            // Update the node's rule data in place + flash, instead of reloading the whole pane.
            row.dataset.ruletype = config.ruletype || '';
            row.dataset.ruleoutcome = String(config.ruleoutcome || 0);
            row.dataset.ruleconfig = config.ruleconfig || '';
            flashRow(row);
            addToast(message);
            return null;
        });
};

/**
 * Open the native rule-config modal for the selected row and persist the result.
 *
 * @param {HTMLElement} row The selected [data-action="select"] element.
 * @return {void}
 */
const showRuleConfig = (row) => {
    const competency = {
        id: Number(row.dataset.id),
        ruletype: row.dataset.ruletype || '',
        ruleoutcome: Number(row.dataset.ruleoutcome || 0),
        ruleconfig: row.dataset.ruleconfig || '',
    };
    fetchAllChildren(competency.id)
        .then((children) => showRuleConfigModal(competency, children, rulesModules))
        .then((config) => (config ? persistRule(row, config) : null))
        .catch(notifyError);
};

/**
 * Update a node's linked-course count in place after the links modal closes, without reloading
 * the tab (so tree expansion and selection survive). A null count means "unknown" - leave as-is.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement} row The node's [data-action="select"] element the modal was opened for.
 * @param {Number|null} count The reported linked-course count.
 */
const updateCourseCount = (region, row, count) => {
    if (count === null || count === undefined) {
        return;
    }
    row.dataset.courses = String(count);
    if (row === activeRow) {
        const detail = region.querySelector(SELECTORS.detailCourses);
        if (detail) {
            detail.textContent = String(count);
        }
    }
    flashRow(row);
};

/**
 * The rendered same-parent siblings of a node (its subtree travels with it).
 *
 * @param {HTMLElement} node A [data-node] wrapper.
 * @return {HTMLElement[]}
 */
const nodeSiblings = (node) => [...node.parentElement.children].filter((el) => el.matches(SELECTORS.node));

/**
 * Persist an in-place sibling move as a batch of single-step core move calls
 * (core has no reorder-to-position service for framework competencies), then
 * flash the row. The DOM is expected to already show the final order; on
 * failure the pane reloads so the preview does not lie about the state.
 *
 * @param {HTMLElement} pane
 * @param {HTMLElement} node The moved [data-node] wrapper.
 * @param {Number} from Original sibling index.
 * @param {Number} to Final sibling index.
 */
const persistNodeMove = (pane, node, from, to) => {
    const delta = to - from;
    if (!delta) {
        return;
    }
    const row = node.querySelector(SELECTORS.row);
    const methodname = delta > 0 ? 'core_competency_move_down_competency' : 'core_competency_move_up_competency';
    const requests = Array.from({length: Math.abs(delta)}, () => ({
        methodname: methodname,
        args: {id: Number(row.dataset.id)},
    }));
    Promise.all(Ajax.call(requests)).then(() => {
        flashRow(row);
        return null;
    }).catch((error) => {
        notifyError(error);
        // Restoring the server's order from a failure handler is intentional.
        // eslint-disable-next-line promise/no-nesting
        reloadPane(pane).catch(() => null);
    });
};

/**
 * Open the "move to position" modal for a tree node: a numbered select of its
 * same-parent siblings. Saving batches the single-step moves and repositions the
 * node in place — the practical path for long branches, and the keyboard one.
 *
 * @param {HTMLElement} pane
 * @param {HTMLElement} node The [data-node] wrapper to move.
 * @return {Promise<void>}
 */
const openNodeMoveModal = async(pane, node) => {
    const siblings = nodeSiblings(node);
    if (siblings.length < 2) {
        return;
    }
    const current = siblings.indexOf(node);
    const options = siblings.map((sibling, index) => {
        const row = sibling.querySelector(SELECTORS.row);
        return {
            value: index,
            label: (index + 1) + '. ' + ((row && row.dataset.name) || ''),
            selected: index === current,
        };
    });
    const {html} = await Templates.renderForPromise('local_dimensions/central/move_competency_modal', {options: options});
    const modal = await ModalSaveCancel.create({
        title: getString('central_plans_moveto', 'local_dimensions'),
        body: html,
        show: true,
        removeOnClose: true,
    });
    modal.getRoot().addClass('local-dimensions-modal');
    modal.getRoot().on(ModalEvents.save, () => {
        const select = modal.getRoot()[0].querySelector('#local-dimensions-plans-move-position');
        const targetindex = select ? Number(select.value) : current;
        if (targetindex === current || !siblings[targetindex]) {
            return;
        }
        const reference = siblings[targetindex];
        if (targetindex > current) {
            reference.after(node);
        } else {
            reference.before(node);
        }
        persistNodeMove(pane, node, current, targetindex);
    });
};

/**
 * Reparent a node (indent under a new parent, or outdent to the framework root).
 * The level change cascades indentation and taxonomy through the whole subtree, so
 * a server re-render is the only honest refresh: the pane reloads and the moved
 * node is revealed (branch expanded, selected, flashed) at its new location.
 * Core appends the node at the end of the new parent's children, and erases the rule of the parent it leaves
 * and of the one it joins: when either has one, the move asks first. It would also break up a branch moved inside
 * itself, which is refused from the parent's path read again.
 *
 * @param {HTMLElement} pane
 * @param {HTMLElement} node The dragged [data-node] wrapper.
 * @param {HTMLElement|null} parentnode The new parent node, or null for the root level.
 * @return {Promise<Boolean>} Whether it moved: false when the reader kept the rules or it was refused. Rejects only when it
 *     did not move.
 */
const reparentNode = async(pane, node, parentnode) => {
    const row = node.querySelector(SELECTORS.row);
    const id = Number(row.dataset.id);
    // Ancestor chain of the destination (root -> new parent) for the post-reload reveal.
    const pathids = [];
    let ancestor = parentnode;
    while (ancestor) {
        pathids.unshift(Number(ancestor.dataset.node));
        ancestor = ancestor.parentElement.closest(SELECTORS.node);
    }
    const parentid = parentnode ? Number(parentnode.dataset.node) : 0;
    const parentrow = parentnode ? parentnode.querySelector(SELECTORS.row) : null;
    const goon = await RuleReset.confirmMove(
        id,
        row.dataset.name || '',
        Number(row.dataset.parentid),
        parentid,
        (parentrow && parentrow.dataset.name) || '',
        () => reloadPane(pane).catch(notifyError)
    );
    if (!goon) {
        return false;
    }
    await Ajax.call([{
        methodname: 'core_competency_set_parent_competency',
        args: {competencyid: id, parentid: parentid},
    }])[0];
    try {
        await reloadPane(pane);
        const fresh = document.querySelector(SELECTORS.region);
        if (fresh) {
            await revealNode(fresh, id, pathids);
        }
    } catch (error) {
        // The move is saved and only its drawing failed: ask for the tree again, never for the old place.
        notifyError(error);
        await reloadPane(pane).catch(() => null);
    }
    return true;
};

/**
 * Put a dragged node back where its drag started: the drag's preview may have moved it among its siblings.
 *
 * @param {HTMLElement} node The node.
 * @param {Number} index Its index among its siblings when the drag started.
 * @return {void}
 */
const putNodeBack = (node, index) => {
    const others = nodeSiblings(node).filter((sibling) => sibling !== node);
    if (index < 0 || others.length === 0) {
        return;
    }
    if (others[index]) {
        others[index].before(node);
    } else {
        others[others.length - 1].after(node);
    }
};

/**
 * Drag-and-drop of tree nodes, level-aware. The drag starts from the grip that
 * appears on row hover and the node travels with its subtree. Three drop gestures:
 * the top/bottom edges of a same-parent sibling reorder in place (persisted as one
 * batched request); the middle of any row indents the node as that row's child;
 * the tree's empty space outdents it back to the root level.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement} pane
 */
const initTreeDrag = (region, pane) => {
    const tree = region.querySelector(SELECTORS.tree);
    if (!tree) {
        return;
    }
    let dragged = null;
    let startindex = -1;
    /** @type {HTMLElement|String|null} New parent node, 'root', or null for sibling reorder. */
    let dropinto = null;
    let highlighted = null;

    const clearDropHints = () => {
        if (highlighted) {
            highlighted.classList.remove('local-dimensions-central-drop-target');
            highlighted = null;
        }
        tree.classList.remove('local-dimensions-central-drop-root');
        dropinto = null;
    };

    // The node only becomes draggable while the pointer holds its grip.
    tree.addEventListener('mousedown', (event) => {
        const handle = event.target.closest(SELECTORS.nodeDragHandle);
        const node = handle && handle.closest(SELECTORS.node);
        if (node) {
            node.setAttribute('draggable', 'true');
        }
    });
    tree.addEventListener('mouseup', (event) => {
        const handle = event.target.closest(SELECTORS.nodeDragHandle);
        const node = handle && handle.closest(SELECTORS.node);
        if (node && !dragged) {
            node.removeAttribute('draggable');
        }
    });

    tree.addEventListener('dragstart', (event) => {
        dragged = event.target.closest(SELECTORS.node);
        if (!dragged) {
            return;
        }
        startindex = nodeSiblings(dragged).indexOf(dragged);
        dragged.classList.add('local-dimensions-central-plan-dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', dragged.dataset.node);
    });

    tree.addEventListener('dragover', (event) => {
        if (!dragged) {
            return;
        }
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        const over = event.target.closest(SELECTORS.node);
        const draggedrow = dragged.querySelector(SELECTORS.row);

        if (!over) {
            // Tree whitespace: outdent back to the root level (no-op for a root node).
            clearDropHints();
            if (draggedrow && draggedrow.dataset.parentid !== '0') {
                dropinto = 'root';
                tree.classList.add('local-dimensions-central-drop-root');
            }
            return;
        }
        if (over === dragged || dragged.contains(over)) {
            clearDropHints();
            return;
        }

        // Zones are measured on the row line only; hovering an expanded node's children
        // area resolves to the child nodes themselves.
        const line = over.querySelector(':scope > .d-flex');
        if (!line) {
            return;
        }
        const rect = line.getBoundingClientRect();
        if (event.clientY < rect.top || event.clientY > rect.bottom) {
            return;
        }
        const ratio = (event.clientY - rect.top) / rect.height;

        if (ratio < 0.3 || ratio > 0.7) {
            // Edge zones: live reorder, same-parent siblings only.
            clearDropHints();
            if (over.parentElement !== dragged.parentElement) {
                return;
            }
            if (ratio < 0.3) {
                over.before(dragged);
            } else {
                over.after(dragged);
            }
            return;
        }

        // Middle zone: indent as a child of the hovered node (no-op on the current parent).
        if (draggedrow && Number(draggedrow.dataset.parentid) === Number(over.dataset.node)) {
            clearDropHints();
            return;
        }
        if (highlighted !== line) {
            clearDropHints();
            highlighted = line;
            line.classList.add('local-dimensions-central-drop-target');
        }
        dropinto = over;
    });

    tree.addEventListener('dragleave', (event) => {
        if (dragged && !tree.contains(event.relatedTarget)) {
            clearDropHints();
        }
    });

    tree.addEventListener('drop', (event) => event.preventDefault());

    tree.addEventListener('dragend', () => {
        if (!dragged) {
            return;
        }
        const node = dragged;
        dragged = null;
        node.classList.remove('local-dimensions-central-plan-dragging');
        node.removeAttribute('draggable');
        const target = dropinto;
        clearDropHints();
        if (target) {
            const home = startindex;
            reparentNode(pane, node, target === 'root' ? null : target).then((moved) => {
                if (!moved) {
                    putNodeBack(node, home);
                }
                return null;
            }).catch((error) => {
                // Refused or never answered: the row must not stay where nothing saved it.
                putNodeBack(node, home);
                notifyError(error);
            });
            return;
        }
        const endindex = nodeSiblings(node).indexOf(node);
        if (startindex >= 0 && endindex >= 0) {
            persistNodeMove(pane, node, startindex, endindex);
        }
    });
};

/** @type {Object} Usage-modal section -> lang key of its title (also the counter label). */
const USAGE_SECTIONS = {
    courses: 'managecompetencies_linkedcourses',
    activities: 'managecompetencies_linkedactivities',
    templates: 'central_structure_linkedplans',
};

/**
 * What a usage list left out, in words: the rows past the most an answer holds, and the courses not read. The classic
 * list has no way to go on from there, so it says that it was cut.
 *
 * @param {Object} usage The answer of local_dimensions_competency_usage.
 * @param {String} kind 'courses', 'activities' or 'templates'.
 * @return {Promise<String[]>} Empty when the list is whole.
 */
const cutLines = (usage, kind) => {
    const {matching, coursesread, coursestotal} = usage.summary[kind];
    const shown = usage[kind].length;
    const lines = [];
    if (shown < matching) {
        lines.push(getString('hubv2_usage_shown', 'local_dimensions', {shown, total: matching}));
    }
    if (coursesread < coursestotal) {
        lines.push(getString('hubv2_usage_read', 'local_dimensions', {read: coursesread, total: coursestotal}));
    }
    return Promise.all(lines);
};

/**
 * Fetch and show one usage list for the active competency, matching the counter the
 * user clicked: linked courses, linked activities (each labelled with its course) or
 * the learning plan templates bundling it. The web service is shared; only the
 * clicked section is asked for and rendered.
 *
 * @param {HTMLElement} row The active tree row.
 * @param {String} section 'courses', 'activities' or 'templates'.
 * @return {Promise<void>}
 */
const openUsageModal = async(row, section) => {
    const labelkey = USAGE_SECTIONS[section] ? section : 'courses';
    const usage = await Ajax.call([{
        methodname: 'local_dimensions_competency_usage',
        args: {competencyid: Number(row.dataset.id), kind: labelkey},
    }])[0];
    const {html} = await Templates.renderForPromise('local_dimensions/central/competency_usage_modal', {
        noaccess: usage.summary[labelkey].access === 'none',
        cut: await cutLines(usage, labelkey),
        showcourses: labelkey === 'courses',
        hascourses: usage.courses.length > 0,
        courses: usage.courses,
        showactivities: labelkey === 'activities',
        hasactivities: usage.activities.length > 0,
        activities: usage.activities,
        showtemplates: labelkey === 'templates',
        hastemplates: usage.templates.length > 0,
        templates: usage.templates,
    });
    const modal = await Modal.create({
        // A modal title is HTML; the row's name is plain.
        title: getString(USAGE_SECTIONS[labelkey], 'local_dimensions')
            .then((label) => label + ' — ' + escapeHtml(row.dataset.name || '')),
        body: html,
        large: true,
        show: true,
        removeOnClose: true,
    });
    modal.getRoot().addClass('local-dimensions-modal');
};

/**
 * Handle a detail-pane action for the active row.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement} pane
 * @param {Event} event
 * @param {String} frameworkid
 * @return {void}
 */
const handleDetailAction = (region, pane, event, frameworkid) => {
    const relchip = event.target.closest(SELECTORS.openRelated);
    if (relchip) {
        openCompetencyDetailModal(Number(relchip.dataset.id)).catch(notifyError);
        return;
    }
    const usagebutton = event.target.closest(SELECTORS.showUsage);
    if (usagebutton) {
        openUsageModal(activeRow, usagebutton.dataset.usage).catch(notifyError);
    } else if (event.target.closest(SELECTORS.edit)) {
        openForm(pane, {
            competencyframeworkid: frameworkid,
            id: activeRow.dataset.id,
            parentid: activeRow.dataset.parentid,
        }, 'editcompetency').catch(notifyError);
    } else if (event.target.closest(SELECTORS.addChild)) {
        openForm(pane, {competencyframeworkid: frameworkid, parentid: activeRow.dataset.id, id: 0}, 'addcompetency')
            .catch(notifyError);
    } else if (event.target.closest(SELECTORS.rules)) {
        // The footer disables the button for a competency without children; the guard keeps that true here.
        if (activeRow.dataset.haschildren === '1') {
            showRuleConfig(activeRow);
        }
    } else if (event.target.closest(SELECTORS.links)) {
        const row = activeRow;
        openLinksModal({
            competencyid: Number(row.dataset.id),
            competencyname: row.dataset.name || '',
            courseoutcomes: courseOutcomes,
            moduleoutcomes: moduleOutcomes,
            // Refresh the linked-course count in place (no pane reload -> selection/expansion kept).
            onClose: (count) => updateCourseCount(region, row, count),
        });
    } else if (event.target.closest(SELECTORS.related)) {
        openRelatedModal({
            competencyid: Number(activeRow.dataset.id),
            competencyname: activeRow.dataset.name || '',
            frameworkid: activeFrameworkid,
        });
    } else if (event.target.closest(SELECTORS.moveTo)) {
        const node = activeRow.closest(SELECTORS.node);
        if (node) {
            openNodeMoveModal(pane, node).catch(notifyError);
        }
    } else if (event.target.closest(SELECTORS.remove)) {
        confirmDelete(pane, activeRow);
    }
};

/**
 * Route a sticky-footer [data-action] click to the selection-scoped handler.
 * Operates on the module-level active row, so it works from the page footer even
 * though the footer sits outside the tab region.
 *
 * @param {HTMLElement} target The clicked [data-action] element.
 * @param {Event} event The originating click event.
 * @return {void}
 */
const dispatchStructureAction = (target, event) => {
    // Ignore footer clicks once this tab is no longer active — a footer lingering during a
    // slow tab switch must not act on the now-hidden (detached) selection.
    if (!activeRow || !activeRegion || !activeRegion.closest('.tab-pane.active')) {
        return;
    }
    handleDetailAction(activeRegion, activePane, event, activeRegion.dataset.frameworkid || '');
};

/**
 * Wire the draggable divider between the tree and detail panes via the shared
 * pane resizer (pointer drag, dblclick reset, arrow-key resize, localStorage).
 *
 * @param {HTMLElement} region
 */
const initStructureResize = (region) => {
    // The tree (master) has an explicit, adjustable width (default 430px in styles.css) and the
    // detail flexes to fill the rest; the divider drives that master width.
    initMasterResizer({
        body: region.querySelector(SELECTORS.structureBody),
        resizer: region.querySelector(SELECTORS.structureResizer),
        master: region.querySelector(SELECTORS.treePane),
        cssvar: '--local-dimensions-structure-master-width',
        storagekey: 'local_dimensions_structure_master_width',
        minimum: 320,
        maximum: 1200,
        reserve: 382,
    });
};

/**
 * Show a framework in the Competencies tab: name it in the pane, the address and the saved place, and reload
 * the pane. The deep link's competency is dropped: it names a competency of the framework shown before.
 *
 * Every change of framework goes through here: the framework select, a structure created or imported from the
 * Structures menu or the workspace's palette, the workspace's root after an edit, a duplicate or a delete
 * (js/esm/src/hubv2/Hub.tsx, through amd.ts).
 *
 * @param {HTMLElement} pane The Competencies tab's pane.
 * @param {Number} frameworkid The framework; 0 lets the server choose the first visible one.
 * @return {Promise<void>}
 */
export const showFramework = (pane, frameworkid) => {
    window.clearTimeout(searchDebounce);
    const id = Number(frameworkid) || 0;
    pane.dataset.frameworkid = id;
    pane.dataset.competencyid = 0;
    setUrlParams({competencyid: null});
    Preferences.saveNav({frameworkid: id});
    return reloadPane(pane);
};

/**
 * Run what draws the tab again with the answer to something asked for a while ago, a save or an import: at once, or once
 * the form, the name or the dialogue that the person has opened in the workspace since is closed.
 *
 * Asked of whichever workspace is on the page when the answer comes. The classic list has none, and its forms are
 * dialogues beside the tab, which drawing it again does not close.
 *
 * @param {Function} task Draws the tab again.
 */
export const whenNothingIsOpen = (task) => {
    if (document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}))) {
        task();
    }
};

/**
 * The framework to show once one is deleted: the next one the select lists, else the one before, else none.
 *
 * @param {Number} deletedid The deleted framework.
 * @return {Number} The framework to show, 0 for none (the server then chooses, or shows the empty state).
 */
export const nextFramework = (deletedid) => {
    const select = activeRegion ? activeRegion.querySelector(SELECTORS.frameworkSelect) : null;
    const ids = select ? Array.from(select.options).map((option) => Number(option.value)) : [];
    const index = ids.indexOf(Number(deletedid));
    if (index < 0) {
        return 0;
    }
    return ids[index + 1] || ids[index - 1] || 0;
};

/**
 * Close the Structures menu, Bootstrap's dropdown, by its own button.
 *
 * @param {HTMLElement} menu The menu's wrapper.
 */
const closeStructuresMenu = (menu) => {
    const trigger = menu.querySelector('[data-bs-toggle="dropdown"]');
    if (trigger && trigger.getAttribute('aria-expanded') === 'true') {
        trigger.click();
    }
};

/**
 * Wire the Structures menu (templates/central/structures_menu.mustache): New structure and Import from CSV run
 * the Structures tab's dialogues (frameworks.js) in the tab's context and then show the new framework; "Show
 * hidden structures" is the tab's saved toggle, kept checked in the menu; the scales link is a plain link.
 *
 * The server offers the first two only to whoever manages competencies in the tab's context, and the forms
 * check that context again on submission.
 *
 * @param {HTMLElement} region The tab's region.
 * @param {HTMLElement|null} pane The tab's pane.
 */
const initStructuresMenu = (region, pane) => {
    const menu = region.querySelector('[data-region="structures-menu"]');
    if (!menu || !pane) {
        return;
    }
    const canscalespage = region.dataset.canscalespage === '1';
    const show = (id) => whenNothingIsOpen(() => showFramework(pane, id).catch(notifyError));
    menu.addEventListener('click', (event) => {
        const item = event.target.closest('[data-action]');
        if (!item || !menu.contains(item)) {
            return;
        }
        const action = item.dataset.action;
        if (action === 'structures-showhidden') {
            const checked = item.getAttribute('aria-checked') !== 'true';
            item.setAttribute('aria-checked', String(checked));
            Preferences.saveDisplay({structure: {showhidden: checked}});
            applyShowHidden(region, checked);
            return;
        }
        if (action === 'structures-new') {
            closeStructuresMenu(menu);
            Frameworks.createFramework(region.dataset.contextid, {
                onSaved: show,
                canscalespage: canscalespage,
            }).catch(notifyError);
        } else if (action === 'structures-import') {
            closeStructuresMenu(menu);
            Frameworks.importFramework(region.dataset.contextid, show).catch(notifyError);
        }
    });
};

/**
 * Wire what every view shares: the framework select, its "show hidden" filter and the view switch.
 *
 * Each re-renders the pane from its dataset, the tab's single source of truth for its arguments. The
 * workspace's deep link is carried by the dataset too: a framework change drops it (it names a
 * competency of the framework left behind), the list has no use for it, and a switch from the list to
 * the workspace takes the one the address holds, which the workspace keeps on the competency selected
 * last.
 *
 * A switch among the workspace's three views (Outline, Map, Both) reloads nothing: the workspace keeps
 * its tree, its opened branches and its selection, and only hears the new layout (LAYOUT_EVENT). The
 * view is still written where a reload reads it (the dataset, the address, the saved preference), so
 * the next reload of the pane, a framework change, opens the same layout.
 *
 * @param {HTMLElement} region
 * @param {HTMLElement|null} pane
 * @param {String} view The view shown.
 */
const initSharedControls = (region, pane, view) => {
    let shown = view;
    const select = region.querySelector(SELECTORS.frameworkSelect);
    if (select && pane) {
        // Not before a move being written in the workspace has ended, or nobody would be told how.
        select.addEventListener('change', () => {
            whenNothingIsOpen(() => showFramework(pane, Number(select.value) || 0).catch(notifyError));
        });
    }
    initStructuresMenu(region, pane);

    // Snapshot every framework option so "show hidden" filters the dropdown client-side
    // (no pane reload -> no re-apply of display prefs -> no toggle flash).
    if (select) {
        frameworkOptions = Array.from(select.options).map((option) => ({
            value: option.value,
            label: option.textContent,
            hidden: option.dataset.hidden === '1',
        }));
    }
    const showhidden = Boolean(Preferences.getDisplay().structure.showhidden);
    applyShowHidden(region, showhidden);
    const menuToggle = region.querySelector('[data-action="structures-showhidden"]');
    if (menuToggle) {
        menuToggle.setAttribute('aria-checked', String(showhidden));
    }
    const toggleHidden = region.querySelector('[data-action="toggle-hidden"]');
    if (toggleHidden) {
        toggleHidden.checked = showhidden;
        toggleHidden.addEventListener('change', () => {
            Preferences.saveDisplay({structure: {showhidden: toggleHidden.checked}});
            applyShowHidden(region, toggleHidden.checked);
        });
    }

    /**
     * Go from the workspace to the classic list, or back, which draws the tab again: like a change of framework, not before
     * a move being written in the workspace has ended.
     *
     * @param {String} next The view.
     */
    const showOtherView = (next) => {
        shown = next;
        pane.dataset.view = next;
        Preferences.saveDisplay({structure: {view: next}});
        window.clearTimeout(searchDebounce);
        const competencyid = WORKSPACE_VIEWS.includes(next) ? urlCompetencyId() : 0;
        pane.dataset.competencyid = competencyid;
        setUrlParams({view: next, competencyid: competencyid || null});
        reloadPane(pane).catch(notifyError);
    };

    const buttons = region.querySelectorAll(SELECTORS.switchView);
    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const next = button.dataset.view;
            if (!pane || !VIEWS.includes(next) || next === shown) {
                return;
            }
            const inworkspace = WORKSPACE_VIEWS.includes(next) && WORKSPACE_VIEWS.includes(shown);
            if (!inworkspace) {
                whenNothingIsOpen(() => showOtherView(next));
                return;
            }
            shown = next;
            pane.dataset.view = next;
            // The address names the view too, so a reload keeps it before the debounced preference lands.
            Preferences.saveDisplay({structure: {view: next}});
            setUrlParams({view: next});
            buttons.forEach((cell) => cell.setAttribute('aria-pressed', String(cell.dataset.view === next)));
            document.dispatchEvent(new CustomEvent(LAYOUT_EVENT, {detail: {layout: next}}));
        });
    });
};

/**
 * Initialise the Structure tab. Re-runs after each tab refresh.
 *
 * In the workspace's views only the shared controls are wired: the workspace owns its tree, its
 * selection and its actions, and the list's footer stays hidden with no row to act on.
 */
export const init = () => {
    const region = document.querySelector(SELECTORS.region);
    if (!region) {
        return;
    }
    const pane = region.closest('[data-tab-content]');
    const frameworkid = region.dataset.frameworkid || '';
    activeFrameworkid = Number(frameworkid || 0);
    activeRegion = region;
    activePane = pane;
    // The row selected before is off the page: deleted, of another structure, or of the list left for the workspace. One
    // that is on it was selected since, by what drew the tab again: this runs a moment after the tree is there.
    if (activeRow && !region.contains(activeRow)) {
        activeRow = null;
    }
    // Reset the shared sticky footer on entry, but only when this tab is the active one:
    // dynamic tabs re-run init from an async load, so a late/out-of-order load for a tab
    // the user already left must not wipe the current tab's footer. selectRow re-shows it.
    if (!activeRow && region.closest('.tab-pane.active')) {
        ActionFooter.hide();
    }

    const view = VIEWS.includes(region.dataset.view) ? region.dataset.view : VIEWS[0];
    if (pane) {
        // Keep the pane dataset in sync with the framework the server actually resolved: when the
        // requested one is not listed in the context, it falls back to the first visible framework.
        // The view likewise: a pane that named none shows the saved one, which later reloads keep.
        pane.dataset.frameworkid = frameworkid;
        pane.dataset.view = view;
    }

    initSharedControls(region, pane, view);
    if (WORKSPACE_VIEWS.includes(view)) {
        return;
    }

    rulesModules = readJson(region, 'rules-modules', []);
    courseOutcomes = readJson(region, 'course-outcomes', []);
    moduleOutcomes = readJson(region, 'module-outcomes', []);

    loadMoreLabelPromise = getString('managecompetencies_loadmore', 'local_dimensions');
    loadMoreLabelPromise.catch(notifyError);

    region.addEventListener('click', (event) => {
        const result = event.target.closest(`${SELECTORS.searchResults} [data-id]`);
        if (result) {
            event.preventDefault();
            let pathids = [];
            try {
                pathids = JSON.parse(result.dataset.pathids || '[]');
            } catch (e) {
                pathids = [];
            }
            revealNode(region, Number(result.dataset.id), pathids).catch(notifyError);
            return;
        }
        const griphandle = event.target.closest(SELECTORS.nodeDragHandle);
        if (griphandle) {
            event.preventDefault();
            const node = griphandle.closest(SELECTORS.node);
            if (node) {
                openNodeMoveModal(pane, node).catch(notifyError);
            }
            return;
        }
        const toggle = event.target.closest(SELECTORS.toggle);
        if (toggle) {
            event.preventDefault();
            toggleNode(region, toggle).catch(notifyError);
            return;
        }
        if (event.target.closest(SELECTORS.rootLoadMore)) {
            event.preventDefault();
            loadMoreRoots(region).catch(notifyError);
            return;
        }
        const row = event.target.closest(SELECTORS.row);
        if (row) {
            event.preventDefault();
            selectRow(region, row);
            // A node with children also expands/collapses on a whole-row click (not just the chevron).
            if (row.dataset.haschildren === '1') {
                const toggle = row.parentElement.querySelector(SELECTORS.toggle);
                if (toggle) {
                    toggleNode(region, toggle).catch(notifyError);
                }
            }
            return;
        }
        if (event.target.closest(SELECTORS.expandAll)) {
            expandAll(region).catch(notifyError);
            return;
        }
        if (event.target.closest(SELECTORS.collapseAll)) {
            collapseAll(region);
            return;
        }
        const gear = event.target.closest(SELECTORS.displayOptions);
        if (gear) {
            const panel = region.querySelector(SELECTORS.displayPanel);
            if (panel) {
                panel.hidden = !panel.hidden;
                gear.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
                Preferences.saveDisplay({panels: {structure: !panel.hidden}});
            }
            return;
        }
        if (event.target.closest(SELECTORS.addBtn)) {
            const parentid = activeRow ? activeRow.dataset.id : 0;
            openForm(pane, {competencyframeworkid: frameworkid, parentid, id: 0}, 'addcompetency').catch(notifyError);
            return;
        }
        if (!activeRow) {
            return;
        }
        handleDetailAction(region, pane, event, frameworkid);
    });

    region.addEventListener('change', (event) => {
        const toggle = event.target.closest(SELECTORS.displayToggle);
        if (!toggle) {
            return;
        }
        const tree = region.querySelector(SELECTORS.tree);
        if (tree) {
            tree.classList.toggle(DISPLAY_CLASSES[toggle.dataset.displayToggle], toggle.checked);
        }
        const prefs = readDisplayPrefs();
        prefs[toggle.dataset.displayToggle] = toggle.checked;
        writeDisplayPrefs(prefs);
    });

    const searchInput = region.querySelector(SELECTORS.searchInput);
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim();
            window.clearTimeout(searchDebounce);
            if (query.length < 2) {
                renderSearchResults(region, []);
                return;
            }
            searchDebounce = window.setTimeout(() => {
                runSearch(region, query).catch(notifyError);
            }, 250);
        });
    }

    applyDisplayPrefs(region);
    applyPanelState(region);
    initStructureResize(region);
    initTreeDrag(region, pane);
};
