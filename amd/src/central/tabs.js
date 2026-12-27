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
 * Competency hub tab orchestration: shared helpers to re-render a dynamic tab pane
 * from the server without a page reload. The pane dataset is the single source of
 * truth for a tab's arguments.
 *
 * @module     local_dimensions/central/tabs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import {getContent} from 'core/local/repository/dynamic_tabs';
import $ from 'jquery';

/**
 * Per-pane monotonic reload counter. A newer reloadPane() for the same pane supersedes an
 * in-flight one, so a slow response cannot overwrite fresher content that started after it.
 * Held as a symbol property — never a data-* attribute, which paneArgs would forward to the WS.
 *
 * @type {Symbol}
 */
const RELOAD_GENERATION = Symbol('reloadGeneration');

/**
 * The busy-cover class reloadPane toggles on a pane while it fetches from the server.
 *
 * @type {String}
 */
const LOADING_CLASS = 'local-dimensions-central-tab-loading';

/**
 * The custom property with where the cover's spinner stands, from the pane's top.
 *
 * @type {String}
 */
const LOADING_AT = '--local-dimensions-loading-at';

/**
 * The live region beside the panes, which says that a tab is being read (templates/central/tab_status.mustache). A region in the
 * pane would go with what is replaced, and is busy meanwhile.
 *
 * @type {String}
 */
const STATUS = '[data-region="tab-status"]';

/**
 * The middle of the part of a pane that the window shows, from the pane's top, in pixels: a pane may be taller than the window.
 *
 * @param {HTMLElement} pane The tab pane.
 * @return {Number}
 */
const middleInSight = (pane) => {
    const {top, bottom} = pane.getBoundingClientRect();
    const from = Math.max(top, 0);
    const to = Math.max(Math.min(bottom, window.innerHeight), from);
    return Math.round((from + to) / 2 - top);
};

/**
 * Say that a tab is being read, or nothing any more.
 *
 * @param {Boolean} loading Whether one is.
 */
const tell = (loading) => {
    const status = document.querySelector(STATUS);
    if (status) {
        status.textContent = loading ? status.dataset.loading : '';
    }
};

/**
 * The getContent arguments for a tab, read from the pane dataset (mirrors core
 * dynamic_tabs: every data-* attribute except the tab class/content markers).
 *
 * @param {HTMLElement} pane The tab pane ([data-tab-content]).
 * @return {Object}
 */
export const paneArgs = (pane) => {
    const args = {...pane.dataset};
    delete args.tabClass;
    delete args.tabContent;
    return args;
};

/**
 * Reload a tab pane from the server and re-attach its JS, without reloading the page.
 *
 * @param {HTMLElement} pane The tab pane ([data-tab-content]).
 * @param {Object} [args] Override arguments; defaults to the pane dataset.
 * @param {Object} [options] Reload options.
 * @param {Boolean} [options.quiet] Suppress the busy cover — for the in-place, scroll-preserving reloads.
 * @param {Boolean} [options.uncovered] Say that the tab is read and draw no cover over it, for a caller whose own button turns.
 * @param {Function} [options.commit] Writes down the place that `args` name (the pane's dataset, the address, the saved
 *     preference). Run once the answer is there, right before it is drawn: never by a reload that fails, which leaves the old
 *     content on the page, nor by one that a newer reload took over.
 * @return {Promise<void>}
 */
export const reloadPane = async(pane, args, {quiet = false, uncovered = false, commit = null} = {}) => {
    const useargs = args || paneArgs(pane);
    // Capture whether keyboard focus is inside the content we are about to replace.
    const refocus = pane.contains(document.activeElement);
    // Claim this reload's generation; a later reload for the same pane bumps it and wins.
    const generation = (pane[RELOAD_GENERATION] || 0) + 1;
    pane[RELOAD_GENERATION] = generation;
    // Show the busy cover unless the caller keeps it quiet (the in-place, scroll-preserving paths).
    if (!quiet) {
        if (!uncovered) {
            pane.style.setProperty(LOADING_AT, `${middleInSight(pane)}px`);
            pane.classList.add(LOADING_CLASS);
        }
        pane.setAttribute('aria-busy', 'true');
        tell(true);
    }
    try {
        const response = await getContent(pane.dataset.tabClass, JSON.stringify(useargs));
        if (pane[RELOAD_GENERATION] !== generation) {
            // A newer reload started while this one was fetching; drop the stale result.
            return;
        }
        const responseJs = $.parseHTML(response.javascript, null, true).map((node) => node.innerHTML).join('\n');
        const {html, js} = await Templates.renderForPromise(response.template, JSON.parse(response.content));
        if (pane[RELOAD_GENERATION] !== generation) {
            return;
        }
        if (commit) {
            commit();
        }
        await Templates.replaceNodeContents(pane, html, js + responseJs);
        if (refocus) {
            // The focused element was replaced; move focus into the refreshed pane so keyboard and
            // screen-reader users are not dropped to the document body.
            const target = pane.querySelector('[data-region]') || pane;
            target.setAttribute('tabindex', '-1');
            target.focus({preventScroll: true});
        }
    } finally {
        // Clear the cover on both success and failure (never spin forever), but only the generation
        // that still owns the pane clears it — a superseded reload must not unspin the newer one.
        if (!quiet && pane[RELOAD_GENERATION] === generation) {
            pane.classList.remove(LOADING_CLASS);
            pane.style.removeProperty(LOADING_AT);
            pane.removeAttribute('aria-busy');
            tell(false);
        }
    }
};
