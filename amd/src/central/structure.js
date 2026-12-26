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
 * The Competencies tab around the workspace (js/esm/src/hubv2/Hub.tsx), which owns everything drawn in it: which framework and
 * which view the tab shows, in the pane, the address and the saved preference, and the page's own context line when the
 * workspace does not come. The workspace reaches it through js/esm/src/hubv2/amd.ts.
 *
 * @module     local_dimensions/central/structure
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {paneArgs, reloadPane} from 'local_dimensions/central/tabs';
import * as ActionFooter from 'local_dimensions/central/action_footer';
import * as Preferences from 'local_dimensions/central/preferences';
import {setUrlParams} from 'local_dimensions/central/deeplink';
import {follow} from 'local_dimensions/central/context';

/** @type {String} The tab's region. */
const REGION = '[data-region="structure"]';

/** @type {String[]} The tab's views, those of the one workspace (structure::WORKSPACE_VIEWS). The server resolves the view. */
const WORKSPACE_VIEWS = ['outline', 'map', 'both'];

/**
 * @type {String} The event that tells the workspace its new layout (LAYOUT_EVENT in
 * js/esm/src/hubv2/selection.ts; hub_workspace_contract_test holds the two names equal).
 */
const LAYOUT_EVENT = 'local_dimensions:hubv2-layout';

/**
 * @type {String} The event that asks the workspace to draw the tab again when nothing is open in it (REDRAW_EVENT in
 * js/esm/src/hubv2/selection.ts).
 */
const REDRAW_EVENT = 'local_dimensions:hubv2-redraw';

/** @type {Number} How long the workspace is waited for before the page's own context line comes back, in milliseconds. */
const WORKSPACE_WAIT = 20000;

/** @type {String} The view shown (one of WORKSPACE_VIEWS), as the tab was drawn or as it was switched to since. */
let shownView = '';

/** @type {HTMLElement|null} The tab's pane, as of the last time it was drawn. */
let activePane = null;

/**
 * Show another framework in the tab, which is drawn again.
 *
 * Every change of framework goes through here: the workspace's bar, palette and root (js/esm/src/hubv2/useplace.ts, through
 * amd.ts).
 *
 * The framework is asked for first and named with the answer, in the pane, the address and the saved place: a reload that fails
 * leaves the old one on the page, and all three with it.
 *
 * @param {HTMLElement} pane The Competencies tab's pane.
 * @param {Number} frameworkid The framework; 0 lets the server choose the first visible one.
 * @return {Promise<void>} Rejects when the tab could not be read.
 */
export const showFramework = (pane, frameworkid) => {
    const place = {frameworkid: Number(frameworkid) || 0, competencyid: 0};
    return reloadPane(pane, {...paneArgs(pane), ...place}, {
        commit: () => {
            Object.assign(pane.dataset, place);
            setUrlParams({competencyid: null, frameworkid: null});
            Preferences.saveNav({frameworkid: place.frameworkid});
        },
    });
};

/**
 * Run what draws the tab again with the answer to something asked for a while ago, a save or an import: at once, or once
 * the form, the name or the dialogue that the person has opened in the workspace since is closed.
 *
 * Asked of whichever workspace is on the page when the answer comes.
 *
 * @param {Function} task Draws the tab again.
 */
export const whenNothingIsOpen = (task) => {
    if (document.dispatchEvent(new CustomEvent(REDRAW_EVENT, {cancelable: true, detail: {task}}))) {
        task();
    }
};

/**
 * Switch the tab's view, for the switch of the workspace's bar.
 *
 * It reloads nothing: the workspace keeps its tree, its opened branches and its selection, and only hears the new layout
 * (LAYOUT_EVENT). The view is still written where a reload reads it (the dataset, the address, the saved preference).
 *
 * @param {String} next The view, one of WORKSPACE_VIEWS.
 */
export const showView = (next) => {
    if (!activePane || !WORKSPACE_VIEWS.includes(next) || next === shownView) {
        return;
    }
    shownView = next;
    activePane.dataset.view = next;
    // The address names the view too, so a reload keeps it before the debounced preference lands.
    Preferences.saveDisplay({structure: {view: next}});
    setUrlParams({view: next});
    document.dispatchEvent(new CustomEvent(LAYOUT_EVENT, {detail: {layout: next}}));
};

/**
 * Write the place shown in the address, whole: the framework and the context it is in, as the server resolved them. Every way
 * of coming to a place ends in the tab being drawn, so this is the one spot: whoever is given the address, with another
 * context of their own saved, opens the same structure.
 *
 * The locked entry names its context itself (pagecontextid) and takes the framework only. Nothing is written for a tab that is
 * drawn after the person has left it.
 *
 * @param {HTMLElement} region The tab's region.
 * @param {HTMLElement} pane The tab's pane.
 */
const writePlace = (region, pane) => {
    if (!region.closest('.tab-pane.active')) {
        return;
    }
    const place = {frameworkid: Number(region.dataset.frameworkid) || null};
    if (pane.dataset.locked !== '1') {
        place.contexttype = region.dataset.contexttype === 'coursecat' ? 'coursecat' : 'system';
        place.categoryid = Number(region.dataset.categoryid) || 0;
    }
    setUrlParams(place);
};

/**
 * Bring the page's own context line back when the workspace has not drawn its bar in time: without it there is no way to draw
 * again a tab that never starts. The bar takes the mark away when it comes after all (js/esm/src/hubv2/Bar.tsx).
 *
 * @param {HTMLElement} region The tab's region.
 */
const watchWorkspace = (region) => {
    window.setTimeout(() => {
        if (region.isConnected && !region.querySelector('[data-region="hub-bar"]')) {
            region.dataset.stalled = '1';
            follow();
        }
    }, WORKSPACE_WAIT);
};

/**
 * Initialise the Competencies tab. Re-runs after each tab refresh.
 */
export const init = () => {
    const region = document.querySelector(REGION);
    if (!region) {
        return;
    }
    const pane = region.closest('[data-tab-content]');
    activePane = pane;
    // The page's sticky footer is the Learning plans tab's: a plan's actions would lie over the workspace. Only when this tab
    // is the active one: dynamic tabs re-run init from an async load, and a late one for a tab that was left must not wipe
    // the footer of the tab shown.
    if (region.closest('.tab-pane.active')) {
        ActionFooter.hide();
    }

    shownView = region.dataset.view;
    if (pane) {
        // Keep the pane dataset in sync with the framework the server actually resolved: when the
        // requested one is not listed in the context, it falls back to the first visible framework.
        // The view likewise: a pane that named none shows the saved one, which later reloads keep.
        pane.dataset.frameworkid = region.dataset.frameworkid || '';
        pane.dataset.view = shownView;
        writePlace(region, pane);
    }
    follow();
    watchWorkspace(region);
};
