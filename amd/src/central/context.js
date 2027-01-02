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
 * Shared context selector for the Competency hub. Lives beside the dynamic tabs, under their
 * strip, and governs all of them: switching System / Course category (or picking a category)
 * pushes the context onto every tab pane and refreshes the active one — no page reload. Each
 * tab's workspace has a bar of its own, which covers this one and changes the context through it
 * (showContext(), keepContext()).
 * The category picker searches on demand (category_datasource) rather than listing every
 * category of the site; the headline counter adapts to the active tab (learning plans in
 * Plans, frameworks in the other tabs) from the counts each hit and the selected option carry.
 *
 * @module     local_dimensions/central/context
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {notifyError} from 'local_dimensions/central/errors';
import {getString} from 'core/str';
import {enhance} from 'core/form-autocomplete';
import {paneArgs, reloadPane} from 'local_dimensions/central/tabs';
import * as Preferences from 'local_dimensions/central/preferences';
import {nameTab, setUrlParams} from 'local_dimensions/central/deeplink';
import * as Categories from 'local_dimensions/central/category_datasource';

/**
 * Pristine clone of the category wrapper (label + raw select), taken before the autocomplete
 * enhancement mutates it. core/form-autocomplete has no reset API, so we restore this trusted
 * DOM subtree and re-enhance whenever a context switch invalidates the selection.
 *
 * @type {HTMLElement|null}
 */
let pristineCategoryNode = null;

/** @type {Number} How long the workspace is waited for before this line comes back, in milliseconds. */
const WORKSPACE_WAIT = 20000;

/** @type {Number} How long it is waited for before the page says that this takes long, in milliseconds. */
const WORKSPACE_SLOW = 10000;

/** @type {Number} The timers of that wait. */
let waiting = 0;
let slowly = 0;

/** @type {Boolean} Whether the tab shown was waited for in vain and has no region of its own to mark. */
let unread = false;

const SELECTORS = {
    bar: '[data-region="contextbar"]',
    context: '[data-action="context"]',
    refresh: '[data-action="refresh"]',
    categoryWrapper: '[data-region="category-wrapper"]',
    categorySelect: '[data-region="category-select"]',
    count: '[data-region="context-count"]',
    countValue: '[data-region="count-value"]',
    countNoun: '[data-mode]',
    categoryOption: '[data-region="category-select"] option[data-name]',
    hiddenCatsBlock: '[data-region="hidden-cats"]',
    hiddenCatsToggle: '[data-action="toggle-hidden-cats"]',
    activePane: '.dynamictabs .tab-pane.active',
    structurePane: '.dynamictabs [data-tab-content="structure"]',
    plansPane: '.dynamictabs [data-tab-content="plans"]',
    tabRegion: '[data-region="structure"], [data-region="plans"]',
    workspaceBar: '[data-region="hub-bar"]',
    strip: '.dynamictabs > [role="tablist"]',
    pane: '.dynamictabs [data-tab-content]',
    tabToggle: '.dynamictabs a[data-bs-toggle="tab"]',
};

/** @type {String} This bar while it is covered. */
const COVERED = '[data-region="contextbar"].d-none';

/**
 * Mode of the currently active tab ('plans' or 'structure').
 *
 * @return {String}
 */
const activeMode = () => {
    const pane = document.querySelector(SELECTORS.activePane);
    return pane && pane.dataset.tabContent === 'plans' ? 'plans' : 'structure';
};

/**
 * Framework and plan counts of the currently selected context, or null when a course
 * category is required but not yet chosen.
 *
 * @param {HTMLElement} bar
 * @return {Object|null}
 */
const selectedCounts = (bar) => {
    if (bar.dataset.contexttype !== 'coursecat') {
        return {
            frameworks: Number(bar.dataset.systemframeworkcount || 0),
            plans: Number(bar.dataset.systemtemplatecount || 0),
        };
    }
    const select = bar.querySelector(SELECTORS.categorySelect);
    if (!select) {
        // Locked to the category the page was entered from: there is no picker, and the counts
        // of that one category ride on the counter region itself.
        const region = bar.querySelector(SELECTORS.count);
        if (!region) {
            return null;
        }
        return {
            frameworks: Number(region.dataset.frameworkcount || 0),
            plans: Number(region.dataset.templatecount || 0),
        };
    }
    const option = select.selectedOptions[0];
    if (!option || !Number(option.value)) {
        return null;
    }
    if (option.dataset.frameworkcount === undefined) {
        // An option the autocomplete created from a search hit carries no counts of its own;
        // the datasource remembers what the search returned for it.
        const hit = Categories.known(option.value);
        return hit ? {frameworks: hit.frameworks, plans: hit.plans} : null;
    }
    return {
        frameworks: Number(option.dataset.frameworkcount || 0),
        plans: Number(option.dataset.templatecount || 0),
    };
};

/**
 * Render the headline counter (value + frameworks/plans noun) for the active mode.
 *
 * @param {HTMLElement} bar
 */
const renderCounter = (bar) => {
    const region = bar.querySelector(SELECTORS.count);
    if (!region) {
        return;
    }
    const mode = activeMode();
    region.querySelectorAll(SELECTORS.countNoun).forEach((noun) => {
        noun.hidden = noun.dataset.mode !== mode;
    });
    const counts = selectedCounts(bar);
    if (!counts) {
        region.hidden = true;
        return;
    }
    region.hidden = false;
    region.querySelector(SELECTORS.countValue).textContent = mode === 'plans' ? counts.plans : counts.frameworks;
};

/**
 * Re-label the category options with the active mode's count.
 *
 * @param {HTMLElement} bar
 */
const renderOptionLabels = (bar) => {
    const mode = activeMode();
    bar.querySelectorAll(SELECTORS.categoryOption).forEach((option) => {
        const count = mode === 'plans' ? option.dataset.templatecount : option.dataset.frameworkcount;
        option.textContent = `${option.dataset.name} (${count})`;
    });
};

/**
 * Whether hidden course categories are currently shown (the toggle is on). False when the
 * toggle is absent (no hidden category is reachable).
 *
 * @param {HTMLElement} bar
 * @return {Boolean}
 */
const showHiddenCats = (bar) => {
    const toggle = bar.querySelector(SELECTORS.hiddenCatsToggle);
    return !!(toggle && toggle.checked);
};

/**
 * Whether the Learning plans tab shows the whole site, whatever the shared context is.
 *
 * @return {Boolean}
 */
const showsWholeSite = () => document.querySelector(SELECTORS.plansPane)?.dataset.wholesite === '1';

/**
 * Take the Learning plans tab out of the whole site for a context chosen in this bar while it is the tab shown: it would show
 * nothing of the choice. A hub locked to its category has nothing to choose.
 *
 * @return {Object} What the saved preference learns of it.
 */
const leaveWholeSite = () => {
    const pane = document.querySelector(SELECTORS.plansPane);
    if (activeMode() !== 'plans' || !pane) {
        return {};
    }
    pane.dataset.wholesite = '0';
    return {wholesite: false};
};

/**
 * Push the shared context onto every tab pane, resetting the per-tab selection
 * (framework / template / the map's competency) that a context change invalidates. The
 * Competencies tab's view is not a selection: it stays. So does the template open over the whole
 * site, which no context has anything to say of.
 *
 * @param {String} contexttype
 * @param {Number} categoryid
 */
const applyContextToPanes = (contexttype, categoryid) => {
    const whole = showsWholeSite();
    document.querySelectorAll(SELECTORS.pane).forEach((pane) => {
        pane.dataset.contexttype = contexttype;
        pane.dataset.categoryid = categoryid;
        pane.dataset.frameworkid = 0;
        if ('templateid' in pane.dataset && !whole) {
            pane.dataset.templateid = 0;
        }
        if ('competencyid' in pane.dataset) {
            pane.dataset.competencyid = 0;
        }
    });
    // What the address named is of the context left behind; the Competencies tab writes the new place once it is drawn.
    setUrlParams({competencyid: null, frameworkid: null, contexttype: null, categoryid: null});
};

/**
 * What the saved preference learns of a change of the shared context: the place, with no selection left of the one before.
 *
 * @param {String} contexttype
 * @param {Number} categoryid
 * @return {Object}
 */
const contextNav = (contexttype, categoryid) => ({
    contexttype: contexttype,
    categoryid: categoryid,
    frameworkid: 0,
    ...(showsWholeSite() ? {} : {templateid: 0}),
});

/**
 * Refresh the active tab pane from the server.
 */
const refreshActive = () => {
    const pane = document.querySelector(SELECTORS.activePane);
    if (pane) {
        reloadPane(pane).catch(notifyError);
    }
};

/**
 * Give the focus to what a pane has, for whoever was in the bar as it was covered: a control that is not shown cannot have it.
 *
 * @param {HTMLElement} pane The pane shown.
 */
const focusPane = (pane) => {
    const target = pane.querySelector('[data-region]') || pane;
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
};

/**
 * Reload the active tab pane on demand, showing the refresh control busy while it fetches.
 * The busy state is cleared in a finally, so a failed reload still releases the control for a
 * retry. reloadPane already covers the pane with its busy overlay; this only signals the control
 * the user pressed.
 *
 * @param {HTMLElement} button The refresh control.
 * @return {Promise<void>}
 */
const refresh = async(button) => {
    const pane = document.querySelector(SELECTORS.activePane);
    if (!pane) {
        return;
    }
    const icon = button.querySelector('.fa');
    button.disabled = true;
    if (icon) {
        icon.classList.add('fa-spin');
    }
    try {
        await reloadPane(pane);
    } finally {
        button.disabled = false;
        if (icon) {
            icon.classList.remove('fa-spin');
        }
        // Disabling the button blurred it to <body>; reloadPane only re-homes focus when it was
        // inside the pane, so a keyboard user who pressed the control would land nowhere. Return
        // focus to the now-enabled control unless focus has meanwhile moved elsewhere, or to the
        // pane when what was drawn there has covered this bar.
        if (document.activeElement === document.body) {
            if (button.closest(COVERED)) {
                focusPane(pane);
            } else {
                button.focus();
            }
        }
    }
};

/**
 * Draw the bar for a context: the switch, the picker and what goes with it.
 *
 * Entering the category mode resets and re-enhances the picker (its synchronous DOM reset runs before the counter reads it);
 * leaving it just clears the now-hidden native value.
 *
 * @param {HTMLElement} bar
 * @param {String} contexttype
 * @param {Object|null} category The category shown, as local_dimensions_search_categories gives it; null for none.
 */
const drawContext = (bar, contexttype, category) => {
    bar.dataset.contexttype = contexttype;
    bar.dataset.categoryid = category ? category.id : 0;
    bar.querySelectorAll(SELECTORS.context).forEach((button) => {
        const isactive = button.dataset.context === contexttype;
        button.classList.toggle('btn-primary', isactive);
        button.classList.toggle('btn-outline-secondary', !isactive);
    });

    const wrapper = bar.querySelector(SELECTORS.categoryWrapper);
    if (wrapper) {
        wrapper.hidden = contexttype !== 'coursecat';
    }
    const hiddenblock = bar.querySelector(SELECTORS.hiddenCatsBlock);
    if (hiddenblock) {
        hiddenblock.hidden = contexttype !== 'coursecat';
    }
    if (contexttype === 'coursecat') {
        enhanceCategory(bar, true, category).catch(notifyError);
    } else {
        const select = bar.querySelector(SELECTORS.categorySelect);
        if (select) {
            select.value = '0';
        }
    }
};

/**
 * Switch the System / Course category context.
 *
 * @param {HTMLElement} bar
 * @param {String} contexttype
 */
const setContext = (bar, contexttype) => {
    const left = leaveWholeSite();
    // A switch starts the guided category flow afresh.
    drawContext(bar, contexttype, null);
    applyContextToPanes(contexttype, 0);
    renderCounter(bar);
    refreshActive();
    Preferences.saveNav({...contextNav(contexttype, 0), ...left});
};

/**
 * Write down the context both tabs share, here, in every pane, in the address and in the saved preference, for a place that is
 * shown already: nothing is drawn.
 *
 * @param {String} contexttype 'system' or 'coursecat'.
 * @param {Object|null} category The category, as local_dimensions_search_categories gives it; null for the site.
 */
export const keepContext = (contexttype, category) => {
    const bar = document.querySelector(SELECTORS.bar);
    const categoryid = category ? Number(category.id) : 0;
    drawContext(bar, contexttype, category);
    applyContextToPanes(contexttype, categoryid);
    renderCounter(bar);
    Preferences.saveNav(contextNav(contexttype, categoryid));
};

/**
 * Go to a context from the bar of the Competencies tab's workspace, which covers this one: the tab is asked for it first, and
 * only with its answer is the new place written down (keepContext()). A context the viewer may not read there rejects, and
 * everything stays as it was.
 *
 * @param {String} contexttype 'system' or 'coursecat'.
 * @param {Object|null} category The category, as local_dimensions_search_categories gives it; null for the site.
 * @return {Promise<void>}
 */
export const showContext = (contexttype, category) => {
    const pane = document.querySelector(SELECTORS.structurePane);
    const place = {contexttype: contexttype, categoryid: category ? Number(category.id) : 0, frameworkid: 0};
    return reloadPane(pane, {...paneArgs(pane), ...place, competencyid: 0}, {
        commit: () => keepContext(contexttype, category),
    });
};

/**
 * Keep whether the hidden categories are shown, as the workspace's own list was told, in this bar and in the preference.
 *
 * @param {Boolean} on Whether they are.
 */
export const keepHiddenCategories = (on) => {
    const toggle = document.querySelector(`${SELECTORS.bar} ${SELECTORS.hiddenCatsToggle}`);
    if (toggle) {
        toggle.checked = on;
    }
    Preferences.saveNav({showhiddencats: on});
};

/**
 * Cover this bar while the workspace has one of its own, or bring it back: for a workspace that never came or broke (the
 * tab's region is then marked), and for a tab that could not be read, which has no region.
 *
 * The tab is the pane's to say: core empties a tab as it is left, and one that is come back to has no region until it is
 * drawn. Covered with a class, since `d-flex` beats the hidden attribute.
 */
export const follow = () => {
    const bar = document.querySelector(SELECTORS.bar);
    const pane = document.querySelector(SELECTORS.activePane);
    if (!bar || !pane) {
        return;
    }
    const region = pane.querySelector(SELECTORS.tabRegion);
    const stalled = region ? Boolean(region.dataset.stalled) : unread;
    const covered = !stalled;
    const hadfocus = bar.contains(document.activeElement);
    bar.classList.toggle('d-none', covered);
    if (covered && hadfocus) {
        focusPane(pane);
    }
};

/**
 * The pane shown, while no workspace came in it.
 *
 * @return {HTMLElement|null}
 */
const waitedPane = () => {
    const pane = document.querySelector(SELECTORS.activePane);
    return pane && !pane.querySelector(SELECTORS.workspaceBar) ? pane : null;
};

/**
 * Wait for the workspace to draw its bar, from now on. After a while the frame in its place says that this takes long, and later
 * that the workspace could not be opened: its words are in it (templates/central/workspace_skeleton.mustache), and the stylesheet
 * shows them by the marks made here, since the script that never came could not. This bar comes back then: without it there is no
 * way to draw again a tab that never starts, or that was never read. The workspace's bar takes the mark away when it comes
 * after all (js/esm/src/hubv2/Bar.tsx).
 *
 * Begun again each time a tab is gone to and each time it is drawn (init() of structure.js and of plans.js).
 */
export const watchWorkspace = () => {
    window.clearTimeout(waiting);
    window.clearTimeout(slowly);
    unread = false;
    follow();
    slowly = window.setTimeout(() => {
        const region = waitedPane()?.querySelector(SELECTORS.tabRegion);
        if (region) {
            region.dataset.slow = '1';
        }
    }, WORKSPACE_SLOW);
    waiting = window.setTimeout(() => {
        const pane = waitedPane();
        if (!pane) {
            return;
        }
        const region = pane.querySelector(SELECTORS.tabRegion);
        if (region) {
            region.dataset.stalled = '1';
        } else {
            unread = true;
        }
        follow();
    }, WORKSPACE_WAIT);
};

/**
 * Put the bar in step with the tab shown, and keep the tab for the next visit.
 *
 * @param {HTMLElement} bar
 */
const showTab = (bar) => {
    watchWorkspace();
    bar.dataset.activemode = activeMode();
    renderCounter(bar);
    renderOptionLabels(bar);
    const active = document.querySelector(SELECTORS.activePane);
    if (active) {
        nameTab(active.dataset.tabContent);
    }
    if (active && active.dataset.tabContent !== Preferences.getNav().tab) {
        Preferences.saveNav({tab: active.dataset.tabContent});
    }
};

/**
 * Apply a newly chosen course category.
 *
 * @param {HTMLElement} bar
 * @param {HTMLSelectElement} select
 */
const setCategory = (bar, select) => {
    const categoryid = Number(select.value) || 0;
    bar.dataset.categoryid = categoryid;
    const option = select.selectedOptions[0];
    const hit = option ? Categories.known(option.value) : null;
    if (option && hit && option.dataset.name === undefined) {
        option.dataset.name = hit.name;
        option.dataset.frameworkcount = hit.frameworks;
        option.dataset.templatecount = hit.plans;
    }
    const left = leaveWholeSite();
    applyContextToPanes('coursecat', categoryid);
    renderCounter(bar);
    refreshActive();
    Preferences.saveNav({...contextNav('coursecat', categoryid), ...left});
};

/**
 * Enhance the category select into a searchable single-select autocomplete, and wire its
 * change handler. When `reset` is set the wrapper is first restored to its pristine markup
 * so a stale selection from a previous coursecat visit is dropped (see pristineCategoryNode).
 *
 * @param {HTMLElement} bar
 * @param {Boolean} reset Whether to drop the current selection before enhancing.
 * @param {Object|null} category On reset, the category to select, as local_dimensions_search_categories gives it.
 * @return {Promise<void>}
 */
const enhanceCategory = async(bar, reset, category = null) => {
    const wrapper = bar.querySelector(SELECTORS.categoryWrapper);
    if (!wrapper || pristineCategoryNode === null) {
        return;
    }
    if (reset) {
        // Restore the pristine label + select (cloned trusted DOM, so no markup parsing).
        wrapper.replaceChildren(...pristineCategoryNode.cloneNode(true).childNodes);
    }
    const select = wrapper.querySelector(SELECTORS.categorySelect);
    if (!select) {
        return;
    }
    if (reset) {
        select.value = '0';
        if (category) {
            // The one the page came with may be among them already.
            const known = Array.from(select.options).find((option) => Number(option.value) === Number(category.id));
            const option = known || document.createElement('option');
            option.value = category.id;
            option.dataset.name = category.name;
            option.dataset.frameworkcount = category.frameworkcount;
            option.dataset.templatecount = category.templatecount;
            option.textContent = category.name;
            if (!known) {
                select.append(option);
            }
            select.value = String(category.id);
        }
    }
    // Match the option labels to the active tab's count before the autocomplete reads them, then
    // enhance with the search datasource: the select holds at most the selected category, and
    // every other one is fetched as the viewer types (the datasource reads the hidden toggle).
    renderOptionLabels(bar);
    const placeholder = await getString('managecompetencies_category_placeholder', 'local_dimensions');
    await enhance(
        SELECTORS.categorySelect,
        false,
        'local_dimensions/central/category_datasource',
        placeholder,
        false,
        true,
        placeholder,
        true
    );
    wrapper.querySelector(SELECTORS.categorySelect)
        .addEventListener('change', (event) => setCategory(bar, event.target));
};

/**
 * Persist the "show hidden categories" toggle. Nothing is rebuilt: the search datasource reads
 * the toggle on every request, so the next suggestions already honour it.
 *
 * @param {HTMLElement} bar
 */
const applyHiddenCats = (bar) => {
    Preferences.saveNav({showhiddencats: showHiddenCats(bar)});
};

/**
 * Initialise the shared context selector. Runs once on page load (the bar lives outside
 * the tab panes, so it is not re-rendered on tab refresh).
 */
export const init = () => {
    const bar = document.querySelector(SELECTORS.bar);
    if (!bar || bar.dataset.initialised === '1') {
        return;
    }
    bar.dataset.initialised = '1';

    // Under the strip and not over it: it comes and goes with the tab, and would move the tabs under the pointer.
    const strip = document.querySelector(SELECTORS.strip);
    if (strip) {
        strip.after(bar);
    }

    bar.addEventListener('click', (event) => {
        const contextbtn = event.target.closest(SELECTORS.context);
        if (contextbtn && contextbtn.dataset.context !== bar.dataset.contexttype) {
            setContext(bar, contextbtn.dataset.context);
            return;
        }
        const refreshbtn = event.target.closest(SELECTORS.refresh);
        if (refreshbtn) {
            refresh(refreshbtn).catch(notifyError);
        }
    });

    const wrapper = bar.querySelector(SELECTORS.categoryWrapper);
    const select = bar.querySelector(SELECTORS.categorySelect);
    if (wrapper && select) {
        // Snapshot the pristine wrapper before enhancing so a later context switch can reset it.
        pristineCategoryNode = wrapper.cloneNode(true);
        if (bar.dataset.contexttype === 'coursecat') {
            enhanceCategory(bar, false).catch(notifyError);
        } else {
            select.addEventListener('change', () => setCategory(bar, select));
        }
    }

    // Bound once: the "show hidden categories" toggle lives outside the category wrapper, so it
    // survives the wrapper reset that a context switch performs.
    const hiddencb = bar.querySelector(SELECTORS.hiddenCatsToggle);
    if (hiddencb) {
        hiddencb.addEventListener('change', () => applyHiddenCats(bar));
    }

    // Tab switches keep the counter and option labels in step with the active mode. Bootstrap 5
    // dispatches `shown.bs.tab` natively, as core/dynamic_tabs binds it.
    document.querySelectorAll(SELECTORS.tabToggle).forEach((tabToggle) => {
        tabToggle.addEventListener('shown.bs.tab', () => showTab(bar));
    });

    // The page opens on the tab its address names, which may be another than the one the server drew, and no event tells it.
    showTab(bar);

    /*
     * The saved tab is not restored here: this module initialises after core/dynamic_tabs has
     * already opened and fetched a tab, so switching now would fetch a second one. The strip and
     * the URL fragment name it before core starts; see the local_dimensions/central/tab_hash template.
     */
};
