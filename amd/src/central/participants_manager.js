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
 * "Manage participants" modal for a learning plan template, with Cohorts, Users, Assign roles and
 * Enrolment methods tabs; each tab's pane mounts lazily on first activation.
 *
 * @module     local_dimensions/central/participants_manager
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Modal from 'core/modal';
import ModalEvents from 'core/modal_events';
import {notifyError} from 'local_dimensions/central/errors';
import Templates from 'core/templates';
import {getString, getStrings} from 'core/str';
import {addToastRegion} from 'local_dimensions/central/toast';
import {mount as mountCohorts} from 'local_dimensions/central/cohort_manager';
import {mount as mountUsers} from 'local_dimensions/central/participants_users';
import {mount as mountRoles} from 'local_dimensions/central/roles_manager';
import {mount as mountEnrol} from 'local_dimensions/central/enrol_methods';
import {attach as attachExpander} from 'local_dimensions/central/modal_expander';
import {attach as attachRefresh} from 'local_dimensions/central/modal_refresh';

const SELECTORS = {
    tabs: '[data-region="participant-tabs"]',
    paneCohorts: '[data-region="pane-cohorts"]',
    paneUsers: '[data-region="pane-users"]',
    paneRoles: '[data-region="pane-roles"]',
    paneEnrol: '[data-region="pane-enrol"]',
};

// Each tab region -> [latch key, mount fn, pane selector]; shared by the lazy-mount and refresh paths.
const MOUNTS = {
    'tab-cohorts': ['cohorts', mountCohorts, SELECTORS.paneCohorts],
    'tab-users': ['users', mountUsers, SELECTORS.paneUsers],
    'tab-roles': ['roles', mountRoles, SELECTORS.paneRoles],
    'tab-enrol': ['enrol', mountEnrol, SELECTORS.paneEnrol],
};

// Each allowed admin page becomes a footer escape link that opens the matching core admin page in a
// new tab, shown only while its own tab is active (pane -> the tab it belongs to). The flag is the
// member of the caller's rights that says whether the user can reach that page; only allowed links
// are rendered.
const ADMIN_PAGES = [
    // The cohort page is context-aware: it opens on the context show() was given.
    {pane: 'pane-cohorts', path: '/cohort/index.php', flag: 'cancohortpage', contextparam: true,
        strkey: 'central_participants_openpage_cohorts'},
    {pane: 'pane-users', path: '/admin/user.php', flag: 'canuserpage',
        strkey: 'central_participants_openpage_users'},
    {pane: 'pane-roles', path: '/admin/roles/manage.php', flag: 'canassignroles',
        strkey: 'central_participants_openpage_roles'},
    {pane: 'pane-enrol', path: '/admin/settings.php?section=manageenrols', flag: 'canenrolpage',
        strkey: 'central_participants_openpage_enrol'},
];

/**
 * Reveal only the footer admin link whose pane matches the active tab, and collapse the footer bar
 * when the active tab has no allowed link (so a tab without an escape link shows no empty bar).
 *
 * @param {HTMLElement} root The modal root.
 * @param {String} activepane The active tab's target pane (e.g. 'pane-users'), or null.
 * @return {void}
 */
const showFooterLinkFor = (root, activepane) => {
    const footer = root.querySelector('.modal-footer');
    const group = footer && footer.querySelector('.local-dimensions-modal-footer-links');
    if (!group) {
        return;
    }
    let anyvisible = false;
    group.querySelectorAll('a[data-pane]').forEach((link) => {
        const show = link.dataset.pane === activepane;
        link.classList.toggle('d-none', !show);
        if (show) {
            anyvisible = true;
        }
    });
    footer.classList.toggle('local-dimensions-modal-footer-empty', !anyvisible);
};

/**
 * Inject the "open the matching core admin page" links into the modal footer, one per allowed tab.
 * Each link is only added when the user can reach its page. core/modal's show() reveals the footer
 * only when it has children, so this must run before show(). Only the active tab's link shows
 * (showFooterLinkFor); a management modal has no primary action on the right.
 *
 * @param {HTMLElement} root The modal root.
 * @param {Object} rights What the user may do, see show().
 * @param {Number} contextid The context the cohort page opens on.
 * @return {Promise<void>}
 */
const injectFooterLinks = async(root, rights, contextid) => {
    const footer = root.querySelector('.modal-footer');
    if (!footer) {
        return;
    }
    const allowed = ADMIN_PAGES.filter((page) => rights[page.flag]);
    if (!allowed.length) {
        return;
    }
    const labels = await getStrings(allowed.map((page) => ({key: page.strkey, component: 'local_dimensions'})));
    const group = document.createElement('div');
    group.className = 'local-dimensions-modal-footer-links';
    allowed.forEach((page, index) => {
        const link = document.createElement('a');
        link.href = M.cfg.wwwroot + page.path
            + (page.contextparam && contextid ? '?contextid=' + Number(contextid) : '');
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'btn btn-link p-0 d-none';
        link.dataset.pane = page.pane;
        const icon = document.createElement('i');
        icon.className = 'fa fa-external-link me-1';
        icon.setAttribute('aria-hidden', 'true');
        link.appendChild(icon);
        // The visible label is the accessible name; no separate title/aria-label needed.
        link.appendChild(document.createTextNode(labels[index]));
        group.appendChild(link);
    });
    footer.appendChild(group);
    // Show only the link for the initially-active tab.
    const activetab = root.querySelector(`${SELECTORS.tabs} .nav-link.active`);
    showFooterLinkFor(root, activetab ? activetab.dataset.targetPane : null);
};

/**
 * Activate the clicked tab + its pane (self-contained, no Bootstrap tab JS dependency in the modal).
 *
 * @param {HTMLElement} root The modal root.
 * @param {HTMLElement} button The clicked nav button.
 * @return {void}
 */
const activateTab = (root, button) => {
    const target = button.dataset.targetPane;
    root.querySelectorAll(`${SELECTORS.tabs} .nav-link`).forEach((other) => {
        other.classList.toggle('active', other === button);
        other.setAttribute('aria-selected', other === button ? 'true' : 'false');
    });
    root.querySelectorAll('.tab-pane').forEach((pane) => {
        const on = pane.dataset.region === target;
        pane.classList.toggle('show', on);
        pane.classList.toggle('active', on);
    });
};

/**
 * Open the Manage participants modal for a template.
 *
 * @param {Object} args
 * @param {Number} args.templateid
 * @param {String} args.templatename The template's name, plain.
 * @param {Number} args.contextid The context whose cohorts are offered.
 * @param {Object} args.rights What the user may do, each a boolean: canassignroles and canmanageenrol have the tabs of roles and
 *     of enrolment methods drawn; cancohortpage, canuserpage, canassignroles and canenrolpage have the link to each core page.
 *     They decide what is offered: every service asks for its own right.
 * @param {String} [args.tab] The tab it opens on: cohorts, users, roles or enrol. One that is not drawn leaves the first.
 * @param {Function} [args.onclosed] Called once the modal is closed, whichever way.
 * @return {Promise<void>}
 */
export const show = async({templateid, templatename, contextid, rights, tab = 'cohorts', onclosed = () => null}) => {
    const title = await getString('central_participants_title', 'local_dimensions');
    const {html} = await Templates.renderForPromise('local_dimensions/central/participants_manager', {
        templatename: templatename,
        contextid: contextid,
        canassignroles: rights.canassignroles,
        canmanageenrol: rights.canmanageenrol,
    });
    const modal = await Modal.create({title, body: html});
    modal.getRoot().addClass('local-dimensions-modal');
    modal.setRemoveOnClose(true);

    const root = modal.getRoot()[0];
    // The core/modal API offers setLarge() but no extra-large size, so add Bootstrap's modal-xl
    // directly. local-dimensions-participants-modal only hooks the height rule.
    const dialog = root.querySelector('.modal-dialog');
    if (dialog) {
        // The close-button chip comes from .local-dimensions-modal on the root, so no header-link
        // class is needed here.
        dialog.classList.add('modal-xl', 'local-dimensions-participants-modal');
    }
    // Before show(), so core reveals the footer (see injectFooterLinks).
    await injectFooterLinks(root, rights, contextid);
    const opts = {templateid: templateid, contextid: contextid};

    const mounted = {cohorts: false, users: false, roles: false, enrol: false};
    // Each pane's mount resolves with a {refresh} handle; the header refresh calls it (or re-mounts).
    const handles = {};
    // Claim the latch synchronously so a concurrent double-click cannot fire a second mount, and
    // release it if the mount rejects so the next tab activation retries. A released latch always
    // means an unwired pane: cohorts and roles clear and rewire fresh children on remount, and
    // users and enrol reject only before they wire (their sole post-wire failure resolves instead).
    const startMount = (key, mountfn, selector) => {
        if (mounted[key]) {
            return Promise.resolve();
        }
        mounted[key] = true;
        return mountfn(root.querySelector(selector), opts).then((handle) => {
            handles[key] = handle;
            return null;
        }).catch((error) => {
            mounted[key] = false;
            notifyError(error);
        });
    };
    // Reload the active tab: its stored refresh handle if mounted, else a re-mount to recover a
    // pane whose mount failed.
    const refreshActiveTab = () => {
        const activetab = root.querySelector(`${SELECTORS.tabs} .nav-link.active`);
        const entry = activetab && MOUNTS[activetab.dataset.region];
        if (!entry) {
            return Promise.resolve();
        }
        const handle = handles[entry[0]];
        if (handle && handle.refresh) {
            return handle.refresh();
        }
        // No handle yet: an in-flight mount no-ops on the latch, and a rejected one released it, so
        // this re-mounts without double-wiring (see startMount).
        return startMount(...entry);
    };
    // Header controls in the order refresh, expand, close: the refresh button anchors on the
    // expander's buttons, so it is attached once they exist.
    attachExpander(dialog).then(() => attachRefresh(dialog, refreshActiveTab)).catch(notifyError);
    modal.getRoot().on(ModalEvents.shown, () => {
        // Host a toast region inside the modal body so the cohort/user managers' success toasts
        // render above the dialog, not behind it. Core removes it on close.
        addToastRegion(modal.getBody()[0]).catch(notifyError);

        const tablist = root.querySelector(SELECTORS.tabs);
        const tabs = () => Array.from(tablist.querySelectorAll('.nav-link'));

        // Lazy-mount a tab's pane the first time it is shown; a re-click retries a released latch.
        const ensureMounted = (button) => {
            const entry = MOUNTS[button.dataset.region];
            if (entry) {
                startMount(...entry);
            }
        };

        // Activate a tab + its panel, keep the roving tabindex on the selected tab, lazy-mount it,
        // and optionally move focus to it (keyboard activation).
        const selectTab = (button, setfocus) => {
            activateTab(root, button);
            showFooterLinkFor(root, button.dataset.targetPane);
            tabs().forEach((other) => other.setAttribute('tabindex', other === button ? '0' : '-1'));
            ensureMounted(button);
            if (setfocus) {
                button.focus();
            }
        };

        // The tab it opens on is the tablist's single tab-stop (WAI-ARIA tabs roving tabindex).
        selectTab(tabs().find((button) => button.dataset.region === `tab-${tab}`) ?? tabs()[0], false);

        tablist.addEventListener('click', (event) => {
            const button = event.target.closest('.nav-link');
            if (button) {
                event.preventDefault();
                selectTab(button, false);
            }
        });

        tablist.addEventListener('keydown', (event) => {
            const current = event.target.closest('.nav-link');
            if (!current) {
                return;
            }
            const all = tabs();
            const index = all.indexOf(current);
            let next = null;
            if (event.key === 'ArrowRight') {
                next = all[(index + 1) % all.length];
            } else if (event.key === 'ArrowLeft') {
                next = all[(index - 1 + all.length) % all.length];
            } else if (event.key === 'Home') {
                next = all[0];
            } else if (event.key === 'End') {
                next = all[all.length - 1];
            }
            if (next) {
                event.preventDefault();
                selectTab(next, true);
            }
        });
    });
    modal.getRoot().one(ModalEvents.hidden, () => onclosed());
    modal.show();
};
