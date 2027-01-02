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
 * The Learning plans tab around its workspace (js/esm/src/plans/PlansHub.tsx), which owns everything drawn in it: which template
 * is open and where the tab is, in the pane, the address and the saved preference. The page's own context line, which comes back
 * when the workspace does not come, is context.js's. The workspace reaches it through js/esm/src/hubv2/amd.ts.
 *
 * @module     local_dimensions/central/plans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import * as Preferences from 'local_dimensions/central/preferences';
import {setUrlParams} from 'local_dimensions/central/deeplink';
import {keepContext, watchWorkspace} from 'local_dimensions/central/context';

/** @type {String} The tab's region. */
const REGION = '[data-region="plans"]';

/** @type {String} The tab's pane. */
const PANE = '.dynamictabs [data-tab-content="plans"]';

/**
 * Write the place shown in the address, whole: whoever is given it, with another place of their own saved, opens the same template
 * among the same ones.
 *
 * The locked entry names its context itself (pagecontextid) and takes the template only. Over the whole site the context stays as
 * the Competencies tab wrote it, whose it is. Nothing is written for a tab that is drawn after the person has left it.
 *
 * @param {HTMLElement} pane The tab's pane.
 * @param {Number} templateid The template shown, 0 for none.
 */
const writeAddress = (pane, templateid) => {
    if (!pane.closest('.tab-pane.active')) {
        return;
    }
    const place = {templateid: templateid || null};
    if (pane.dataset.locked !== '1') {
        const whole = pane.dataset.wholesite === '1';
        place.tab = 'plans';
        place.wholesite = whole ? 1 : 0;
        if (!whole) {
            place.contexttype = pane.dataset.contexttype === 'coursecat' ? 'coursecat' : 'system';
            place.categoryid = Number(pane.dataset.categoryid) || 0;
        }
    }
    setUrlParams(place);
};

/**
 * Keep where the workspace has gone to, once it is there: in the pane, which "Refresh the tab" is read from, in the address and
 * in the saved preference. Nothing is drawn.
 *
 * The hub entered from a category stays in it: only the template is kept.
 *
 * @param {Object} place
 * @param {Number} place.templateid The template open, 0 for none.
 * @param {Boolean} [place.whole] True when the whole site was chosen. The context both tabs share stays as it is.
 * @param {String} [place.contexttype] 'system' or 'coursecat' when a context was chosen, which the other tab then shares.
 * @param {Object|null} [place.category] Its category, as local_dimensions_search_categories gives it; null for the site.
 */
export const keepPlace = ({templateid, whole = false, contexttype = '', category = null}) => {
    const pane = document.querySelector(PANE);
    if (!pane) {
        return;
    }
    const nav = {templateid: templateid};
    if (pane.dataset.locked !== '1' && (whole || contexttype)) {
        pane.dataset.wholesite = whole ? '1' : '0';
        nav.wholesite = whole;
        if (!whole) {
            keepContext(contexttype, category);
        }
    }
    pane.dataset.templateid = templateid;
    Preferences.saveNav(nav);
    writeAddress(pane, templateid);
};

/**
 * Initialise the Learning plans tab. Re-runs each time core or "Refresh the tab" draws it.
 */
export const init = () => {
    const region = document.querySelector(REGION);
    const pane = region?.closest('[data-tab-content]');
    if (!pane) {
        return;
    }
    const {contexttype, categoryid, wholesite, templateid, linkgone} = region.dataset;
    // Keep the pane in sync with what the server resolved: a category that is none shows the whole site, and a template that is not
    // listed the first one.
    Object.assign(pane.dataset, {contexttype, categoryid, wholesite});
    // Core draws the tab twice as the page opens. The pane goes on naming what is not here, so that both drawings tell it.
    if (!linkgone) {
        pane.dataset.templateid = templateid;
    }
    writeAddress(pane, Number(templateid));
    watchWorkspace();
};
