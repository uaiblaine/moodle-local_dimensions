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
 * "Enrolment methods" tab of the Manage participants modal: bulk-configure cohort sync or
 * cohort-restricted self enrolment on the courses linked to the template's competencies.
 * Every action queues one background task per (course, method, cohort) combination; rows in
 * that state show Processing (checkbox swapped for a spinner) and a queue poll flips them to
 * their final status. Each row carries both methods' status in its data attributes, so
 * switching the method segment only repaints client-side.
 *
 * @module     local_dimensions/central/enrol_methods
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import {flashRow} from 'local_dimensions/central/flash';
import Modal from 'core/modal';
import {isNetworkError, notifyError} from 'local_dimensions/central/errors';
import Templates from 'core/templates';
import {askSave, oneAtATime} from 'local_dimensions/central/question';
import {escapeHtml} from 'local_dimensions/central/escape';
import {getString, getStrings} from 'core/str';
import {add as addToast} from 'local_dimensions/central/toast';
import {iconButton} from 'local_dimensions/central/action_button';

const PAGE_COMPETENCIES = 20;
const PAGE_COURSES = 25;
// A group that is selected is read whole, in pages as large as the service gives (list_enrol_courses::MAX_LIMIT).
const PAGE_WHOLE = 100;
const POLL_MS = 5000;

const SELECTORS = {
    empty: '[data-region="enrol-empty"]',
    nocourses: '[data-region="enrol-nocourses"]',
    disabled: '[data-region="enrol-disabled"]',
    error: '[data-region="enrol-error"]',
    main: '[data-region="enrol-main"]',
    cohort: '[data-region="enrol-cohort"]',
    methodgroup: '[data-region="enrol-method"]',
    role: '[data-region="enrol-role"]',
    hint: '[data-region="enrol-hint"]',
    search: '[data-region="enrol-search"]',
    category: '[data-region="enrol-category"]',
    hiddentoggle: '[data-region="enrol-hidden"]',
    viscount: '[data-region="enrol-viscount"]',
    tree: '[data-region="enrol-tree"]',
    selcount: '[data-region="enrol-selcount"]',
    proccount: '[data-region="enrol-proccount"]',
    proccounttext: '[data-region="enrol-proccount-text"]',
    apply: '[data-action="enrol-apply"]',
    remove: '[data-action="enrol-remove"]',
    applyicon: '[data-region="enrol-apply-icon"]',
    applytext: '[data-region="enrol-apply-text"]',
    removeicon: '[data-region="enrol-remove-icon"]',
    removetext: '[data-region="enrol-remove-text"]',
    rowcheck: 'input[data-rowcheck]',
    row: '.local-dimensions-enrol-row',
    status: '[data-region="row-status"]',
    statusicon: '[data-region="row-status-icon"]',
    statustext: '[data-region="row-status-text"]',
    rolenote: '[data-region="row-role"]',
    spinner: '[data-region="row-spinner"]',
    statustoggle: '[data-action="enrol-toggle-status"]',
};

/**
 * The FontAwesome icon class for an enrolment method, shared by the segment, the status
 * pills and the footer buttons so the eye ties status to method to action.
 *
 * @param {String} method 'cohort' or 'self'.
 * @return {String} The fa-* icon class.
 */
const methodIcon = (method) => {
    return method === 'cohort' ? 'fa-users' : 'fa-user-plus';
};

/* Boost's secondary is a light grey while the default badge text is white, so the neutral
   pill pairs bg-secondary with text-dark (core's own combination) to keep AA contrast. */
const STATUS_BADGES = {
    configured: 'badge bg-success text-white',
    processing: 'badge bg-info text-white',
    notconfigured: 'badge bg-secondary text-dark',
};

/**
 * Fetch every static label the tab uses.
 *
 * @return {Promise<Object>} Map of label name -> localised string.
 */
const loadLabels = async() => {
    const [configured, processing, notconfigured, info, loadmore, hintcohort, hintself, methodcohort,
        methodself, competency, opencourse, categoryall, selfcohortonly, instanceenabled, instancedisabled,
        nothing, category, visible, yes, no, inactive, role, hiddenfromstudents, hintselfkey,
        haskey] = await getStrings([
        {key: 'central_enrol_status_configured', component: 'local_dimensions'},
        {key: 'central_enrol_status_processing', component: 'local_dimensions'},
        {key: 'central_enrol_status_notconfigured', component: 'local_dimensions'},
        {key: 'central_enrol_info', component: 'local_dimensions'},
        {key: 'central_enrol_loadmore', component: 'local_dimensions'},
        {key: 'central_enrol_hint_cohort', component: 'local_dimensions'},
        {key: 'central_enrol_hint_self', component: 'local_dimensions'},
        {key: 'central_enrol_method_cohort', component: 'local_dimensions'},
        {key: 'central_enrol_method_self', component: 'local_dimensions'},
        {key: 'central_enrol_detail_competency', component: 'local_dimensions'},
        {key: 'central_enrol_detail_opencourse', component: 'local_dimensions'},
        {key: 'central_enrol_categoryall', component: 'local_dimensions'},
        {key: 'central_enrol_selfcohortonly', component: 'local_dimensions'},
        {key: 'central_enrol_instance_enabled', component: 'local_dimensions'},
        {key: 'central_enrol_instance_disabled', component: 'local_dimensions'},
        {key: 'nothingtodisplay', component: 'moodle'},
        {key: 'category', component: 'moodle'},
        {key: 'visible', component: 'moodle'},
        {key: 'yes', component: 'moodle'},
        {key: 'no', component: 'moodle'},
        {key: 'inactive', component: 'moodle'},
        {key: 'role', component: 'moodle'},
        {key: 'hiddenfromstudents', component: 'moodle'},
        {key: 'central_enrol_hint_selfkey', component: 'local_dimensions'},
        {key: 'central_enrol_haskey', component: 'local_dimensions'},
    ]);
    // The footer buttons name the method ("Apply · <method>"); resolve both methods' labels up
    // front so a method switch repaints the button text synchronously (no per-switch fetch, no
    // out-of-order paint on rapid switching).
    const [applycohort, applyself, removecohort, removeself] = await getStrings([
        {key: 'central_enrol_apply_method', component: 'local_dimensions', param: methodcohort},
        {key: 'central_enrol_apply_method', component: 'local_dimensions', param: methodself},
        {key: 'central_enrol_remove_method', component: 'local_dimensions', param: methodcohort},
        {key: 'central_enrol_remove_method', component: 'local_dimensions', param: methodself},
    ]);
    return {
        'status_configured': configured,
        'status_processing': processing,
        'status_notconfigured': notconfigured,
        'info': info,
        'loadmore': loadmore,
        'hintcohort': hintcohort,
        'hintself': hintself,
        'hintselfkey': hintselfkey,
        'haskey': haskey,
        'methodcohort': methodcohort,
        'methodself': methodself,
        'competency': competency,
        'opencourse': opencourse,
        'categoryall': categoryall,
        'selfcohortonly': selfcohortonly,
        'instanceenabled': instanceenabled,
        'instancedisabled': instancedisabled,
        'nothing': nothing,
        'category': category,
        'visible': visible,
        'yes': yes,
        'no': no,
        'inactive': inactive,
        'role': role,
        'hiddenlabel': hiddenfromstudents,
        'applycohort': applycohort,
        'applyself': applyself,
        'removecohort': removecohort,
        'removeself': removeself,
    };
};

/**
 * Replace a select's options from a list of {value, label}.
 *
 * @param {HTMLSelectElement} select
 * @param {Array} options
 * @return {void}
 */
const fillSelect = (select, options) => {
    select.textContent = '';
    options.forEach((opt) => {
        const el = document.createElement('option');
        el.value = String(opt.value);
        el.textContent = opt.label;
        select.appendChild(el);
    });
};

/**
 * The row's status for the currently selected method.
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} row Course row.
 * @return {String} configured|processing|notconfigured.
 */
const rowStatus = (state, row) => {
    return state.method === 'cohort' ? row.dataset.cohortStatus : row.dataset.selfStatus;
};

/**
 * Store the row's status for a method. The caller names the method its answer was fetched for,
 * because the segment can switch while that call is in flight.
 *
 * @param {HTMLElement} row Course row.
 * @param {String} method 'cohort' or 'self'.
 * @param {String} status New status.
 * @return {void}
 */
const setRowStatus = (row, method, status) => {
    if (method === 'cohort') {
        row.dataset.cohortStatus = status;
    } else {
        row.dataset.selfStatus = status;
    }
};

/**
 * Store what the server says of a finished method on a row, so the role, the enabled state, the date
 * and the key are those of the instance the task has just created.
 *
 * @param {HTMLElement} row Course row.
 * @param {String} method 'cohort' or 'self'.
 * @param {Object|undefined} item The course's item from the queue status service, if it answered for it.
 * @return {void}
 */
const setRowDetails = (row, method, item) => {
    const active = item?.active ? '1' : '0';
    const rolename = item?.rolename ?? '';
    const since = item?.configuredsince ?? '';
    if (method === 'cohort') {
        Object.assign(row.dataset, {cohortActive: active, cohortRole: rolename, cohortSince: since});
    } else {
        Object.assign(row.dataset, {selfActive: active, selfRole: rolename, selfSince: since,
            selfKey: item?.haskey ? '1' : '0'});
    }
};

/**
 * Write the sentence that says what the selected method does; on a site that requires an enrolment key,
 * self enrolment also says that one is generated and where to find it.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const paintHint = (state) => {
    const self = state.labels.hintself + (state.selfneedskey ? ' ' + state.labels.hintselfkey : '');
    state.root.querySelector(SELECTORS.hint).textContent = state.method === 'cohort' ? state.labels.hintcohort : self;
};

/**
 * Paint a row's status pill, the assigned-role note, the enable/disable toggle and the
 * checkbox/spinner swap.
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} row Course row.
 * @return {void}
 */
const paintRow = (state, row) => {
    const status = rowStatus(state, row) || 'notconfigured';
    const pill = row.querySelector(SELECTORS.status);
    pill.className = STATUS_BADGES[status] || STATUS_BADGES.notconfigured;
    pill.querySelector(SELECTORS.statusicon).className = 'fa ' + methodIcon(state.method) + ' me-1';
    pill.querySelector(SELECTORS.statustext).textContent = state.labels['status_' + status] || '';
    const rolename = (state.method === 'cohort' ? row.dataset.cohortRole : row.dataset.selfRole) || '';
    const rolenote = row.querySelector(SELECTORS.rolenote);
    rolenote.textContent = (status === 'configured' && rolename) ? rolename : '';
    const active = (state.method === 'cohort' ? row.dataset.cohortActive : row.dataset.selfActive) === '1';
    const toggle = row.querySelector(SELECTORS.statustoggle);
    toggle.hidden = status !== 'configured';
    if (!toggle.hidden) {
        toggle.querySelector('i').className = 'fa ' + (active ? 'fa-eye' : 'fa-eye-slash') + ' me-1';
        toggle.querySelector('[data-region="row-active-text"]').textContent =
            active ? state.labels.instanceenabled : state.labels.instancedisabled;
    }
    const processing = status === 'processing';
    const check = row.querySelector(SELECTORS.rowcheck);
    check.hidden = processing;
    row.querySelector(SELECTORS.spinner).hidden = !processing;
    if (processing) {
        check.checked = false;
    }
};

/**
 * Select or unselect a course, mirroring the checkbox on its twin rows (a course can appear
 * under more than one competency).
 *
 * @param {Object} state Tab state.
 * @param {Number} courseid Course id.
 * @param {Boolean} selected Whether the course is selected.
 * @return {void}
 */
const setCourseSelected = (state, courseid, selected) => {
    if (selected) {
        state.selected.add(courseid);
    } else {
        state.selected.delete(courseid);
    }
    state.root.querySelectorAll(`${SELECTORS.row}[data-courseid="${courseid}"] ${SELECTORS.rowcheck}`)
        .forEach((check) => {
            check.checked = selected;
        });
};

/**
 * Refresh the footer counters and the action buttons' disabled state.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const updateFooter = (state) => {
    getString('central_enrol_selcount', 'local_dimensions', state.selected.size)
        .then((text) => {
            state.root.querySelector(SELECTORS.selcount).textContent = text;
            return null;
        })
        .catch(notifyError);
    const proc = state.pending.size;
    state.root.querySelector(SELECTORS.proccount).hidden = proc === 0;
    if (proc > 0) {
        getString('central_enrol_proccount', 'local_dimensions', proc)
            .then((text) => {
                state.root.querySelector(SELECTORS.proccounttext).textContent = text;
                return null;
            })
            .catch(notifyError);
    }
    const disabled = state.selected.size === 0;
    state.root.querySelector(SELECTORS.apply).disabled = disabled;
    state.root.querySelector(SELECTORS.remove).disabled = disabled;
};

/**
 * Set the footer Apply/Remove buttons' method icon and label from the current method, so the
 * action itself names the method it will apply or remove.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const setActionLabels = (state) => {
    const cohort = state.method === 'cohort';
    const icon = 'fa ' + methodIcon(state.method) + ' me-1';
    state.root.querySelector(SELECTORS.applyicon).className = icon;
    state.root.querySelector(SELECTORS.removeicon).className = icon;
    state.root.querySelector(SELECTORS.applytext).textContent =
        cohort ? state.labels.applycohort : state.labels.applyself;
    state.root.querySelector(SELECTORS.removetext).textContent =
        cohort ? state.labels.removecohort : state.labels.removeself;
};

/**
 * Build a "Load more" link-button.
 *
 * @param {Object} state Tab state.
 * @param {String} action Value for data-action.
 * @param {Object} dataset Extra data attributes.
 * @return {HTMLButtonElement}
 */
const makeLoadMore = (state, action, dataset) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-link btn-sm p-0 d-block';
    button.dataset.action = action;
    Object.keys(dataset).forEach((key) => {
        button.dataset[key] = String(dataset[key]);
    });
    button.textContent = state.labels.loadmore;
    return button;
};

/**
 * Render one competency group's HTML.
 *
 * @param {Object} state Tab state.
 * @param {Object} item Competency item from the web service.
 * @return {Promise<String>}
 */
const renderGroupHtml = async(state, item) => {
    const [countlabel, selectalllabel] = await Promise.all([
        item.coursecount === 1
            ? getString('central_enrol_coursesone', 'local_dimensions')
            : getString('central_enrol_courses', 'local_dimensions', item.coursecount),
        getString('central_enrol_selectall', 'local_dimensions', item.shortname),
    ]);
    const {html} = await Templates.renderForPromise('local_dimensions/central/enrol_group', {
        competencyid: item.competencyid,
        name: item.shortname,
        countlabel: countlabel,
        selectalllabel: selectalllabel,
    });
    return html;
};

/**
 * Build one course table row. Rows are DOM-built (not a Mustache partial) because a bare
 * tr fragment cannot pass the template HTML validation; the row's data attributes carry
 * both methods' status/date/active/role so repaints and the details modal need no refetch.
 *
 * @param {Object} state Tab state.
 * @param {Object} item Course item from the web service.
 * @param {String} competencyname Owning competency name (for the details modal).
 * @return {Promise<HTMLTableRowElement>}
 */
const makeRow = async(state, item, competencyname) => {
    const selectlabel = await getString('central_enrol_selectcourse', 'local_dimensions', item.shortname);
    const row = document.createElement('tr');
    row.className = 'local-dimensions-enrol-row';
    row.dataset.courseid = String(item.courseid);
    row.dataset.cohortStatus = item.cohortstatus;
    row.dataset.selfStatus = item.selfstatus;
    row.dataset.cohortSince = item.cohortconfiguredsince;
    row.dataset.selfSince = item.selfconfiguredsince;
    row.dataset.cohortActive = item.cohortactive ? '1' : '0';
    row.dataset.selfActive = item.selfactive ? '1' : '0';
    row.dataset.cohortRole = item.cohortrolename;
    row.dataset.selfRole = item.selfrolename;
    row.dataset.selfKey = item.selfhaskey ? '1' : '0';
    row.dataset.courseurl = item.courseurl;
    row.dataset.visible = item.visible ? '1' : '0';
    row.dataset.shortname = item.shortname;
    row.dataset.fullname = item.fullname;
    row.dataset.categoryname = item.categoryname;
    row.dataset.competencyname = competencyname;

    const selectcell = document.createElement('td');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'form-check-input m-0';
    check.dataset.rowcheck = '1';
    check.setAttribute('aria-label', selectlabel);
    const spinner = document.createElement('i');
    spinner.className = 'fa fa-spinner fa-spin text-primary';
    spinner.setAttribute('aria-hidden', 'true');
    spinner.dataset.region = 'row-spinner';
    spinner.hidden = true;
    selectcell.appendChild(check);
    selectcell.appendChild(spinner);

    const coursecell = document.createElement('th');
    coursecell.scope = 'row';
    coursecell.className = 'fw-normal';
    const shortname = document.createElement('span');
    shortname.className = 'fw-medium';
    shortname.textContent = item.shortname;
    coursecell.appendChild(shortname);
    coursecell.appendChild(document.createTextNode(' · ' + item.fullname));
    if (!item.visible) {
        const eye = document.createElement('i');
        eye.className = 'fa fa-eye-slash text-muted ms-1';
        eye.setAttribute('aria-hidden', 'true');
        const srtext = document.createElement('span');
        srtext.className = 'visually-hidden';
        srtext.textContent = state.labels.hiddenlabel;
        coursecell.appendChild(document.createTextNode(' '));
        coursecell.appendChild(eye);
        coursecell.appendChild(srtext);
    }

    const categorycell = document.createElement('td');
    categorycell.textContent = item.categoryname;

    const rolecell = document.createElement('td');
    rolecell.dataset.region = 'row-role';

    const statuscell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = 'badge';
    pill.dataset.region = 'row-status';
    const statusicon = document.createElement('i');
    statusicon.setAttribute('aria-hidden', 'true');
    statusicon.dataset.region = 'row-status-icon';
    const statustext = document.createElement('span');
    statustext.dataset.region = 'row-status-text';
    pill.appendChild(statusicon);
    pill.appendChild(statustext);
    statuscell.appendChild(pill);

    const actionscell = document.createElement('td');
    // Enable/disable toggle: painted (icon + label + visibility) by paintRow per method state.
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn btn-outline-secondary btn-sm me-1';
    toggle.dataset.action = 'enrol-toggle-status';
    toggle.hidden = true;
    const toggleicon = document.createElement('i');
    toggleicon.className = 'fa fa-eye me-1';
    toggleicon.setAttribute('aria-hidden', 'true');
    const toggletext = document.createElement('span');
    toggletext.dataset.region = 'row-active-text';
    toggle.appendChild(toggleicon);
    toggle.appendChild(toggletext);
    actionscell.appendChild(toggle);
    actionscell.appendChild(iconButton('enrol-info', 'fa-circle-info', state.labels.info));

    row.appendChild(selectcell);
    row.appendChild(coursecell);
    row.appendChild(categorycell);
    row.appendChild(rolecell);
    row.appendChild(statuscell);
    row.appendChild(actionscell);
    return row;
};

/**
 * Fetch and append one page of competency groups, plus a "Load more" when needed.
 *
 * @param {Object} state Tab state.
 * @param {Number} offset Pagination offset.
 * @param {Object|null} preloaded Response already fetched by mount (first page only).
 * @return {Promise<void>}
 */
const loadCompetencies = async(state, offset, preloaded = null) => {
    const token = state.loadtoken;
    const data = preloaded || await Ajax.call([{
        methodname: 'local_dimensions_list_enrol_competencies',
        args: {
            templateid: state.templateid,
            categoryid: state.categoryid,
            includehidden: state.showhidden,
            query: state.query,
            limitfrom: offset,
            limitnum: PAGE_COMPETENCIES,
        },
    }])[0];
    // A reload while this page was in flight cleared the tree for another filter (see reload).
    if (token !== state.loadtoken) {
        return;
    }
    const tree = state.root.querySelector(SELECTORS.tree);
    const parts = await Promise.all(data.items.map((item) => renderGroupHtml(state, item)));
    if (token !== state.loadtoken) {
        return;
    }
    await Templates.appendNodeContents(tree, parts.join(''), '');
    if (!data.total && !offset) {
        const nothing = document.createElement('p');
        nothing.className = 'text-muted small mb-0';
        nothing.textContent = state.labels.nothing;
        tree.appendChild(nothing);
    }
    const shown = offset + data.items.length;
    if (shown < data.total) {
        tree.appendChild(makeLoadMore(state, 'enrol-morecomps', {offset: shown}));
    }
    getString('central_enrol_viscount', 'local_dimensions', data.totalcourses)
        .then((text) => {
            if (token === state.loadtoken) {
                state.root.querySelector(SELECTORS.viscount).textContent = text;
            }
            return null;
        })
        .catch(notifyError);
};

/**
 * Fetch and append one page of course rows into a competency group, which notes where the next one begins.
 *
 * @param {Object} state Tab state.
 * @param {Number} competencyid Competency id.
 * @param {Number} offset Pagination offset.
 * @param {Number} limit How many courses the page asks for.
 * @return {Promise<void>}
 */
const loadCourses = async(state, competencyid, offset, limit) => {
    const token = state.loadtoken;
    const data = await Ajax.call([{
        methodname: 'local_dimensions_list_enrol_courses',
        args: {
            templateid: state.templateid,
            competencyid: competencyid,
            cohortid: state.cohortid,
            categoryid: state.categoryid,
            includehidden: state.showhidden,
            limitfrom: offset,
            limitnum: limit,
        },
    }])[0];
    // After a reload the group of that id, if any, is a new one built for another cohort or filter.
    if (token !== state.loadtoken) {
        return;
    }
    const group = state.root.querySelector(`[data-group="${competencyid}"]`);
    const children = group.querySelector(`[data-children="${competencyid}"]`);
    const name = group.dataset.name;
    const rows = await Promise.all(data.items.map((item) => makeRow(state, item, name)));
    if (token !== state.loadtoken) {
        return;
    }
    const tbody = children.querySelector('[data-region="enrol-rows"]');
    rows.forEach((row) => tbody.appendChild(row));
    children.querySelectorAll(SELECTORS.row).forEach((row) => {
        paintRow(state, row);
        const courseid = Number(row.dataset.courseid);
        if (rowStatus(state, row) === 'processing') {
            state.pending.add(courseid);
        } else {
            row.querySelector(SELECTORS.rowcheck).checked = state.selected.has(courseid);
        }
    });
    const shown = offset + data.items.length;
    const more = data.items.length > 0 && shown < data.total;
    children.dataset.next = more ? String(shown) : 'none';
    children.querySelectorAll('[data-action="enrol-morecourses"]').forEach((button) => button.remove());
    if (more) {
        children.appendChild(makeLoadMore(state, 'enrol-morecourses', {competencyid: competencyid}));
    }
    updateFooter(state);
    ensurePolling(state);
};

/**
 * Read a group's courses from where its reading stands: the next page, or all that is left.
 *
 * One reading of a group at a time: opening it, "Load more" and its checkbox may all ask while another is on its way, and two that
 * began at the same place would bring the same rows.
 *
 * @param {Object} state Tab state.
 * @param {Number} competencyid Competency id.
 * @param {Boolean} whole Whether to read all that is left.
 * @return {Promise<void>}
 */
const readCourses = (state, competencyid, whole) => {
    const token = state.loadtoken;
    const children = state.root.querySelector(`[data-children="${competencyid}"]`);
    const read = async() => {
        let pages = whole ? Infinity : 1;
        while (pages > 0 && token === state.loadtoken && children.dataset.next !== 'none') {
            pages -= 1;
            await loadCourses(state, competencyid, Number(children.dataset.next || 0), whole ? PAGE_WHOLE : PAGE_COURSES);
        }
    };
    // How the one before ended was told to whoever asked for it.
    const reading = (state.reads.get(competencyid) || Promise.resolve()).catch(() => null).then(read);
    state.reads.set(competencyid, reading);
    return reading;
};

/**
 * Select or unselect every course of a group that may be selected, which a group that was not opened, or not to its end, has
 * read first: what is selected is then what the checkbox names, never the part that happened to be here.
 *
 * Nothing is selected by a reading that fails, which takes the tick away, nor by one that ends after the tick was taken away or
 * the tree was loaded again for another cohort or filter.
 *
 * @param {Object} state Tab state.
 * @param {HTMLInputElement} check The group's checkbox, as the person left it.
 * @return {Promise<void>}
 */
const selectGroup = async(state, check) => {
    const competencyid = Number(check.dataset.groupcheck);
    const selected = check.checked;
    if (selected) {
        const token = state.loadtoken;
        try {
            await readCourses(state, competencyid, true);
        } catch (error) {
            if (token !== state.loadtoken) {
                return;
            }
            check.checked = false;
            throw error;
        }
        if (token !== state.loadtoken || !check.checked) {
            return;
        }
    }
    state.root.querySelectorAll(`[data-children="${competencyid}"] ${SELECTORS.row}`).forEach((row) => {
        if (rowStatus(state, row) !== 'processing') {
            setCourseSelected(state, Number(row.dataset.courseid), selected);
        }
    });
    updateFooter(state);
};

/**
 * Expand or collapse a competency group, lazily loading its courses on first expansion.
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} button The group toggle button.
 * @return {Promise<void>}
 */
const toggleGroup = async(state, button) => {
    const competencyid = Number(button.dataset.competencyid);
    const children = state.root.querySelector(`[data-children="${competencyid}"]`);
    // The chevron rotation (keyed on aria-expanded) and the reveal animation (keyed on the
    // container losing [hidden]) are pure CSS.
    if (button.getAttribute('aria-expanded') === 'true') {
        children.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        return;
    }
    button.setAttribute('aria-expanded', 'true');
    children.hidden = false;
    if (children.dataset.loaded !== '1') {
        children.dataset.loaded = '1';
        try {
            await readCourses(state, competencyid, false);
        } catch (error) {
            children.dataset.loaded = '0';
            throw error;
        }
    }
};

/**
 * Mark a course's rows as processing for a method and, while that method is on screen, track it and
 * drop it from the selection. Under another method applyMethodChange picks it up on the way back.
 *
 * @param {Object} state Tab state.
 * @param {Number} courseid Course id.
 * @param {String} method The method the action was queued for.
 * @return {void}
 */
const markProcessing = (state, courseid, method) => {
    if (method === state.method) {
        state.pending.add(courseid);
        state.selected.delete(courseid);
    }
    state.root.querySelectorAll(`${SELECTORS.row}[data-courseid="${courseid}"]`).forEach((row) => {
        setRowStatus(row, method, 'processing');
        paintRow(state, row);
    });
};

/**
 * Flip the enabled state of the row's configured instance for the current method, then
 * repaint the course's rows (a course can appear under more than one competency).
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} row Course row.
 * @return {Promise<void>}
 */
const onToggleStatus = async(state, row) => {
    const toggle = row.querySelector(SELECTORS.statustoggle);
    const token = state.loadtoken;
    const method = state.method;
    const active = (method === 'cohort' ? row.dataset.cohortActive : row.dataset.selfActive) === '1';
    toggle.disabled = true;
    try {
        const data = await Ajax.call([{
            methodname: 'local_dimensions_set_enrol_instance_status',
            args: {
                templateid: state.templateid,
                courseid: Number(row.dataset.courseid),
                cohortid: state.cohortid,
                method: method,
                enabled: !active,
            },
        }])[0];
        // After a reload the twins on screen describe another cohort's instances.
        if (token === state.loadtoken) {
            const value = data.active ? '1' : '0';
            state.root.querySelectorAll(`${SELECTORS.row}[data-courseid="${row.dataset.courseid}"]`).forEach((twin) => {
                if (method === 'cohort') {
                    twin.dataset.cohortActive = value;
                } else {
                    twin.dataset.selfActive = value;
                }
                paintRow(state, twin);
                flashRow(twin);
            });
        }
        const toastkey = data.active ? 'central_enrol_toast_enabled' : 'central_enrol_toast_disabled';
        // A toast message is HTML; the course short name is plain.
        addToast(await getString(toastkey, 'local_dimensions', escapeHtml(row.dataset.shortname)));
    } finally {
        toggle.disabled = false;
    }
};

/**
 * Queue the apply/remove action for the selected courses (remove asks for confirmation).
 * One press at a time.
 *
 * @param {Object} state Tab state.
 * @param {String} action 'apply' or 'remove'.
 * @return {Promise<void>}
 */
const queueAction = oneAtATime(async(state, action) => {
    const courseids = [...state.selected];
    if (!courseids.length) {
        return;
    }
    const token = state.loadtoken;
    const method = state.method;
    if (action === 'remove') {
        const methodname = method === 'cohort' ? state.labels.methodcohort : state.labels.methodself;
        const [title, body, label] = await Promise.all([
            getString('central_enrol_confirm_remove_title', 'local_dimensions'),
            getString('central_enrol_confirm_remove', 'local_dimensions', {method: methodname, count: courseids.length}),
            getString('remove', 'moodle'),
        ]);
        if (!await askSave(title, body, label)) {
            return;
        }
    }
    const data = await Ajax.call([{
        methodname: 'local_dimensions_queue_enrol_action',
        args: {
            templateid: state.templateid,
            cohortid: state.cohortid,
            method: method,
            roleid: state.roleid,
            action: action,
            courseids: courseids,
        },
    }])[0];
    // After a reload the rows on screen belong to another cohort or filter and carry their own status.
    if (token === state.loadtoken) {
        data.results.forEach((result) => {
            if (result.status !== 'skipped') {
                markProcessing(state, Number(result.courseid), method);
            }
        });
        updateFooter(state);
        ensurePolling(state);
    }
    addToast(await getString('central_enrol_apply_queued', 'local_dimensions', data.queued));
});

/**
 * Poll the task queue once and flip finished rows to their fresh status.
 *
 * One question at a time: core's requests have no time limit, and a slow site would collect them.
 *
 * @param {Object} state Tab state.
 * @return {Promise<void>}
 */
const poll = oneAtATime(async(state) => {
    if (!state.root.isConnected || !state.pending.size) {
        stopPolling(state);
        return;
    }
    const tracked = [...state.pending];
    const token = state.loadtoken;
    const method = state.method;
    const data = await Ajax.call([{
        methodname: 'local_dimensions_get_enrol_queue_status',
        args: {templateid: state.templateid, cohortid: state.cohortid, method: method, courseids: tracked},
    }])[0];
    // A reload or a method switch while the call was in flight rebuilt the pending set; this answer
    // is about the old one, and the next tick polls the new one.
    if (token !== state.loadtoken || method !== state.method) {
        return;
    }
    const stillpending = new Set(data.pendingcourseids.map(Number));
    const items = new Map(data.items.map((item) => [Number(item.courseid), item]));
    tracked.forEach((courseid) => {
        if (stillpending.has(courseid)) {
            return;
        }
        state.pending.delete(courseid);
        const item = items.get(courseid);
        const status = item?.configured ? 'configured' : 'notconfigured';
        state.root.querySelectorAll(`${SELECTORS.row}[data-courseid="${courseid}"]`).forEach((row) => {
            setRowStatus(row, method, status);
            setRowDetails(row, method, item);
            paintRow(state, row);
            flashRow(row);
        });
    });
    updateFooter(state);
    if (!state.pending.size) {
        stopPolling(state);
    }
});

/**
 * Start the queue poll when there are pending combinations and no timer yet.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const ensurePolling = (state) => {
    if (state.polltimer || !state.pending.size) {
        return;
    }
    state.polltimer = setInterval(() => {
        poll(state).then((asked) => {
            // False is a tick skipped while the question before it waits for its answer.
            if (asked !== false) {
                state.polllost = false;
            }
            return null;
        }).catch((error) => {
            // A lost answer says nothing of the rows, which would stay on "Processing": the next tick asks again,
            // and the loss is told once.
            if (!isNetworkError(error)) {
                stopPolling(state);
            } else if (state.polllost) {
                return;
            } else {
                state.polllost = true;
            }
            notifyError(error);
        });
    }, POLL_MS);
};

/**
 * Stop the queue poll.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const stopPolling = (state) => {
    if (state.polltimer) {
        clearInterval(state.polltimer);
        state.polltimer = null;
    }
};

/**
 * Switch the selected method: repaint every row from its data attributes (no refetch) and
 * rebuild the pending set for the new method.
 *
 * @param {Object} state Tab state.
 * @param {String} method 'cohort' or 'self'.
 * @return {void}
 */
const applyMethodChange = (state, method) => {
    state.method = method;
    state.root.querySelectorAll(`${SELECTORS.methodgroup} button`).forEach((button) => {
        const on = button.dataset.method === method;
        button.classList.toggle('active', on);
        // The selected segment wears the primary colour, the other stays outlined.
        button.classList.toggle('btn-primary', on);
        button.classList.toggle('btn-outline-secondary', !on);
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    paintHint(state);
    setActionLabels(state);
    state.pending.clear();
    state.root.querySelectorAll(SELECTORS.row).forEach((row) => {
        paintRow(state, row);
        if (rowStatus(state, row) === 'processing') {
            const courseid = Number(row.dataset.courseid);
            state.pending.add(courseid);
            state.selected.delete(courseid);
        }
    });
    updateFooter(state);
    ensurePolling(state);
};

/**
 * Clear the tree and reload the first competency page (cohort or filter changed).
 *
 * @param {Object} state Tab state.
 * @return {Promise<void>}
 */
const reload = async(state) => {
    // Every page, poll and action answer still in flight is about the tree cleared here.
    state.loadtoken += 1;
    stopPolling(state);
    state.pending.clear();
    state.selected.clear();
    state.reads.clear();
    state.root.querySelector(SELECTORS.tree).textContent = '';
    updateFooter(state);
    await loadCompetencies(state, 0);
};

/**
 * A status line for the details modal: for self enrolment it leads with the cohort-only
 * nature of the instance; when configured it appends the date, an Inactive marker when the
 * instance is disabled, the assigned role and, for self enrolment, that it asks for a key.
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} row Course row.
 * @param {String} method 'cohort' or 'self'.
 * @return {String}
 */
const statusLine = (state, row, method) => {
    const data = row.dataset;
    const cohort = method === 'cohort';
    const status = (cohort ? data.cohortStatus : data.selfStatus) || 'notconfigured';
    const since = cohort ? data.cohortSince : data.selfSince;
    const active = (cohort ? data.cohortActive : data.selfActive) === '1';
    const rolename = cohort ? data.cohortRole : data.selfRole;
    const parts = [];
    if (!cohort) {
        parts.push(state.labels.selfcohortonly);
    }
    let statustext = state.labels['status_' + status] || '';
    if (status === 'configured' && since) {
        statustext += ' ' + since;
    }
    parts.push(statustext);
    if (status === 'configured' && !active) {
        parts.push(state.labels.inactive);
    }
    if (status === 'configured' && rolename) {
        parts.push(state.labels.role + ': ' + rolename);
    }
    if (status === 'configured' && !cohort && data.selfKey === '1') {
        parts.push(state.labels.haskey);
    }
    return parts.join(' · ');
};

/**
 * Open the read-only course details modal for a row.
 *
 * @param {Object} state Tab state.
 * @param {HTMLElement} row Course row.
 * @return {Promise<void>}
 */
const showDetail = async(state, row) => {
    const data = row.dataset;
    const cohortline = statusLine(state, row, 'cohort');
    const selfline = statusLine(state, row, 'self');
    const {html} = await Templates.renderForPromise('local_dimensions/central/enrol_detail', {
        fullname: data.fullname,
        shortname: data.shortname,
        categorylabel: state.labels.category,
        categoryname: data.categoryname,
        visiblelabel: state.labels.visible,
        visiblevalue: data.visible === '1' ? state.labels.yes : state.labels.no,
        competencylabel: state.labels.competency,
        competencyname: data.competencyname,
        cohortlabel: state.labels.methodcohort,
        cohortline: cohortline,
        selflabel: state.labels.methodself,
        selfline: selfline,
        courseurl: data.courseurl,
        opencourselabel: state.labels.opencourse,
    });
    // The body template escapes the names itself; the title is HTML and needs it done here.
    const modal = await Modal.create({title: escapeHtml(data.fullname), body: html, large: true});
    modal.getRoot().addClass('local-dimensions-modal');
    modal.setRemoveOnClose(true);
    modal.show();
};

/**
 * Apply the bootstrap data to the config bar: role and category selects, method availability.
 *
 * @param {Object} state Tab state.
 * @param {Object} bootstrap Bootstrap payload from list_enrol_competencies.
 * @return {void}
 */
const applyBootstrap = (state, bootstrap) => {
    const roleselect = state.root.querySelector(SELECTORS.role);
    fillSelect(roleselect, bootstrap.roles.map((role) => ({value: role.id, label: role.name})));
    const wantedrole = state.roleid || Number(bootstrap.defaultroleid);
    if (wantedrole && bootstrap.roles.some((role) => Number(role.id) === wantedrole)) {
        roleselect.value = String(wantedrole);
    } else if (bootstrap.defaultroleid) {
        roleselect.value = String(bootstrap.defaultroleid);
    }
    state.roleid = Number(roleselect.value) || 0;

    const options = [{value: 0, label: state.labels.categoryall}];
    bootstrap.categories.forEach((cat) => options.push({value: cat.id, label: cat.name}));
    const categoryselect = state.root.querySelector(SELECTORS.category);
    fillSelect(categoryselect, options);
    if (state.categoryid && bootstrap.categories.some((cat) => Number(cat.id) === state.categoryid)) {
        categoryselect.value = String(state.categoryid);
    }
    state.categoryid = Number(categoryselect.value) || 0;

    const buttons = state.root.querySelectorAll(`${SELECTORS.methodgroup} button`);
    buttons.forEach((button) => {
        const enabled = button.dataset.method === 'cohort' ? bootstrap.cohortenabled : bootstrap.selfenabled;
        button.disabled = !enabled;
    });
    if (!bootstrap.cohortenabled && bootstrap.selfenabled && state.method === 'cohort') {
        applyMethodChange(state, 'self');
    }
};

/**
 * Fetch the cohorts and the first competency page, then populate the whole pane. Runs on
 * mount and again on the Refresh action, so a cohort attached meanwhile on the Cohorts tab
 * appears without closing the modal. Keeps the current cohort/role/category when possible.
 *
 * @param {Object} state Tab state.
 * @return {Promise<void>}
 */
const init = async(state) => {
    // A refresh is a reload too (see reload).
    state.loadtoken += 1;
    const token = state.loadtoken;
    stopPolling(state);
    state.pending.clear();
    state.selected.clear();
    state.reads.clear();
    state.root.querySelector(SELECTORS.tree).textContent = '';
    const error = state.root.querySelector(SELECTORS.error);
    let cohortdata;
    let compdata;
    try {
        [cohortdata, compdata] = await Promise.all(Ajax.call([
            {
                methodname: 'local_dimensions_list_template_cohorts',
                args: {templateid: state.templateid},
            },
            {
                methodname: 'local_dimensions_list_enrol_competencies',
                args: {
                    templateid: state.templateid,
                    categoryid: state.categoryid,
                    includehidden: state.showhidden,
                    includebootstrap: true,
                    query: state.query,
                    limitnum: PAGE_COMPETENCIES,
                },
            },
        ]));
    } catch (e) {
        // A newer load owns the pane; this failure is about a request nobody is waiting for.
        if (token !== state.loadtoken) {
            return;
        }
        // This load runs before any region is revealed, so a failure would otherwise leave the pane
        // blank. Show the error region (the modal header refresh retries), then rethrow so the
        // caller still reports the error.
        error.hidden = false;
        state.root.querySelector(SELECTORS.empty).hidden = true;
        state.root.querySelector(SELECTORS.nocourses).hidden = true;
        state.root.querySelector(SELECTORS.disabled).hidden = true;
        state.root.querySelector(SELECTORS.main).hidden = true;
        throw e;
    }
    if (token !== state.loadtoken) {
        return;
    }
    error.hidden = true;
    const empty = state.root.querySelector(SELECTORS.empty);
    const nocourses = state.root.querySelector(SELECTORS.nocourses);
    const disabled = state.root.querySelector(SELECTORS.disabled);
    const main = state.root.querySelector(SELECTORS.main);
    const bootstrap = compdata.bootstrap || {
        roles: [], defaultroleid: 0, categories: [], cohortenabled: true, selfenabled: true,
    };
    // Neither method is enabled sitewide: the whole tab is inert, warn instead. The modal footer
    // link to the enrol-plugins admin page (site admins only) is where this gets fixed.
    if (!bootstrap.cohortenabled && !bootstrap.selfenabled) {
        disabled.hidden = false;
        empty.hidden = true;
        nocourses.hidden = true;
        main.hidden = true;
        return;
    }
    disabled.hidden = true;
    if (!cohortdata.cohorts.length) {
        empty.hidden = false;
        nocourses.hidden = true;
        main.hidden = true;
        return;
    }
    empty.hidden = true;
    // The methods act on the courses linked to the plan's competencies. A plan with no
    // competencies, or none linked to a course the viewer may configure, has nothing to act on:
    // say so and point at the two steps that fill the pane, instead of an empty grid that reads
    // as a permission problem.
    if (!compdata.total) {
        nocourses.hidden = false;
        main.hidden = true;
        return;
    }
    nocourses.hidden = true;
    main.hidden = false;

    const cohortselect = state.root.querySelector(SELECTORS.cohort);
    fillSelect(cohortselect, cohortdata.cohorts.map((cohort) => ({value: cohort.cohortid, label: cohort.name})));
    if (state.cohortid && cohortdata.cohorts.some((cohort) => Number(cohort.cohortid) === state.cohortid)) {
        cohortselect.value = String(state.cohortid);
    }
    state.cohortid = Number(cohortselect.value) || 0;
    state.selfneedskey = Boolean(bootstrap.selfneedskey);
    applyBootstrap(state, bootstrap);
    paintHint(state);
    setActionLabels(state);
    updateFooter(state);
    await loadCompetencies(state, 0, compdata);
};

/**
 * Wire the pane's delegated click and change handlers.
 *
 * @param {Object} state Tab state.
 * @return {void}
 */
const wireEvents = (state) => {
    state.root.addEventListener('click', (event) => {
        const toggle = event.target.closest('[data-action="enrol-toggle"]');
        if (toggle) {
            toggleGroup(state, toggle).catch(notifyError);
            return;
        }
        const info = event.target.closest('[data-action="enrol-info"]');
        if (info) {
            showDetail(state, info.closest(SELECTORS.row)).catch(notifyError);
            return;
        }
        const statustoggle = event.target.closest(SELECTORS.statustoggle);
        if (statustoggle) {
            onToggleStatus(state, statustoggle.closest(SELECTORS.row)).catch(notifyError);
            return;
        }
        const morecomps = event.target.closest('[data-action="enrol-morecomps"]');
        if (morecomps) {
            morecomps.remove();
            loadCompetencies(state, Number(morecomps.dataset.offset)).catch(notifyError);
            return;
        }
        const morecourses = event.target.closest('[data-action="enrol-morecourses"]');
        if (morecourses) {
            morecourses.remove();
            readCourses(state, Number(morecourses.dataset.competencyid), false).catch(notifyError);
            return;
        }
        const methodbutton = event.target.closest(`${SELECTORS.methodgroup} button[data-method]`);
        if (methodbutton && !methodbutton.disabled) {
            applyMethodChange(state, methodbutton.dataset.method);
            return;
        }
        if (event.target.closest(SELECTORS.apply)) {
            queueAction(state, 'apply').catch(notifyError);
            return;
        }
        if (event.target.closest(SELECTORS.remove)) {
            queueAction(state, 'remove').catch(notifyError);
        }
    });

    state.root.addEventListener('input', (event) => {
        if (!event.target.matches(SELECTORS.search)) {
            return;
        }
        // Debounced server-side filter: the competency list is paginated, so a client-side
        // filter would miss the pages not loaded yet.
        clearTimeout(state.searchtimer);
        state.searchtimer = setTimeout(() => {
            state.query = event.target.value.trim();
            reload(state).catch(notifyError);
        }, 300);
    });

    state.root.addEventListener('change', (event) => {
        const target = event.target;
        if (target.matches(SELECTORS.cohort)) {
            state.cohortid = Number(target.value) || 0;
            reload(state).catch(notifyError);
        } else if (target.matches(SELECTORS.role)) {
            state.roleid = Number(target.value) || 0;
        } else if (target.matches(SELECTORS.category)) {
            state.categoryid = Number(target.value) || 0;
            reload(state).catch(notifyError);
        } else if (target.matches(SELECTORS.hiddentoggle)) {
            state.showhidden = target.checked;
            reload(state).catch(notifyError);
        } else if (target.matches(SELECTORS.rowcheck)) {
            const row = target.closest(SELECTORS.row);
            setCourseSelected(state, Number(row.dataset.courseid), target.checked);
            updateFooter(state);
        } else if (target.matches('input[data-groupcheck]')) {
            selectGroup(state, target).catch(notifyError);
        }
    });
};

/**
 * Mount the enrolment methods manager into its tab pane.
 *
 * @param {HTMLElement} container The pane element.
 * @param {Object} opts Options: templateid, contextid.
 * @return {Promise<Object>} A refresh handle: {refresh} reloads the pane in place.
 */
export const mount = async(container, opts) => {
    const labels = await loadLabels();
    const {html} = await Templates.renderForPromise('local_dimensions/central/enrol_methods', {});
    await Templates.replaceNodeContents(container, html, '');

    const state = {
        templateid: Number(opts.templateid),
        root: container,
        labels: labels,
        method: 'cohort',
        cohortid: 0,
        roleid: 0,
        categoryid: 0,
        showhidden: false,
        selfneedskey: false,
        polllost: false,
        query: '',
        searchtimer: null,
        selected: new Set(),
        pending: new Set(),
        // The last reading of each group's courses, by competency: the next one waits for it.
        reads: new Map(),
        polltimer: null,
        // Bumped by every reload and refresh, so an answer that arrives later can tell it is stale.
        loadtoken: 0,
    };

    wireEvents(state);
    // The wireEvents listeners are delegated onto the container, which a remount would not discard,
    // so mount() must reject only before it. A failed initial load is reported and swallowed, so the
    // host keeps its mount latch and never double-wires on a re-click.
    await init(state).catch(notifyError);
    // The host's header refresh re-runs init, which reloads in place (the delegated listeners
    // survive), so it also retries a failed initial load.
    return {refresh: () => init(state)};
};
