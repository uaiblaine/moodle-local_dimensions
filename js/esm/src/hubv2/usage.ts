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
 * Where the selected competency is used, as the panel holds it: for each kind of use the viewer may be told about, its
 * number and, while there are few, its first rows, which come with the number.
 *
 * The number is the one the usage service gives with its list, so the two can never disagree. A kind the viewer has no
 * access to is not asked for: the word that says so describes the viewer, and is the same on every competency. While an
 * answer is on its way the numbers already shown stay when they are the same competency's (a reload after a change), and
 * go at once when they are not.
 *
 * Each selection has its number (`ask`); an answer to another one is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {sameOriginHref} from './sections';
import {USAGE_KINDS} from './types';
import type {AccessWord, Usage, UsageAccess, UsageKind, UsageSummary} from './types';

/** The most uses of a kind the panel lists under its numbers; more open in the window. */
export const FEW = 5;

/** One use, whatever its kind. */
export type UsageRow = {
    id: number,
    name: string,
    // The course's short name: the course itself, or the activity's.
    code: string,
    // The activity's course.
    course: string,
    // The page it leads to, of this site; '' for none.
    url: string,
    // Whether a plan template is offered to who does not manage it.
    visible: boolean,
};

/**
 * The rows of a kind in an answer of the service. An address that is not of this site is dropped, and the name stays.
 *
 * @param {string} kind The kind.
 * @param {object} answer The answer.
 * @param {string} origin The page's origin.
 * @returns {Array} The rows.
 */
export const rowsOf = (kind: UsageKind, answer: Usage, origin: string): UsageRow[] => {
    if (kind === 'courses') {
        return answer.courses.map(({id, name, shortname, url}) =>
            ({id, name, code: shortname, course: '', url: sameOriginHref(url, origin), visible: true}));
    }
    if (kind === 'activities') {
        return answer.activities.map(({cmid, name, coursename, courseshortname, url}) =>
            ({id: cmid, name, code: courseshortname, course: coursename, url: sameOriginHref(url, origin), visible: true}));
    }
    return answer.templates.map(({id, name, visible}) => ({id, name, code: '', course: '', url: '', visible}));
};

/**
 * Whether courses are left whose activities were not read: the number is then a floor.
 *
 * @param {object} summary What the service says of a kind.
 * @returns {boolean} Whether there are.
 */
export const isPartial = ({coursesread, coursestotal}: Pick<UsageSummary, 'coursesread' | 'coursestotal'>): boolean =>
    (coursesread ?? 0) < (coursestotal ?? 0);

/** One kind's number and first rows. */
export type UsageList = {total: number, partial: boolean, rows: UsageRow[]};

/** Where a kind stands. */
export type UsageCell = {
    status: 'loading' | 'ready' | 'failed',
    // What is shown: the newest answer, the one before it while a newer is on its way, null before the first.
    list: UsageList | null,
};

/** The usage the panel shows, and for which request. */
export type UsageState = {
    // The competency, null with nothing selected.
    competencyid: number | null,
    ask: number,
    access: UsageAccess,
    // The kinds asked for, the ones the viewer is told of.
    cells: Partial<Record<UsageKind, UsageCell>>,
};

/** What happens to it. */
export type UsageAction =
    // A selection, or the same one again after a change.
    | {type: 'select', ask: number, competencyid: number}
    // What failed is asked for again, for the same selection.
    | {type: 'retry', ask: number}
    | {type: 'answer', ask: number, kind: UsageKind, answer: Usage | null, origin: string}
    // The word another answer of the service gave, which is of the viewer and no competency's: the usage window's.
    | {type: 'access', kind: UsageKind, access: AccessWord}
    | {type: 'clear', ask: number};

/**
 * The kinds the viewer is told of, in the order they are shown.
 *
 * @param {object} access The viewer's words.
 * @returns {Array} The kinds.
 */
export const offeredKinds = (access: UsageAccess): UsageKind[] => USAGE_KINDS.filter((kind) => access[kind] !== 'none');

/**
 * The state before the first selection.
 *
 * @param {object} access The viewer's words, from the page.
 * @returns {object} The state.
 */
export const startUsage = (access: UsageAccess): UsageState => ({competencyid: null, ask: 0, access, cells: {}});

/**
 * Take the viewer's word for a kind: with no access to it, the kind goes.
 *
 * @param {object} state The state.
 * @param {string} kind The kind.
 * @param {string} word The word.
 * @returns {object} The next state, the same object when the word is the known one.
 */
const worded = (state: UsageState, kind: UsageKind, word: AccessWord): UsageState => {
    if (state.access[kind] === word) {
        return state;
    }
    const cells = {...state.cells};
    if (word === 'none') {
        delete cells[kind];
    }
    return {...state, access: {...state.access, [kind]: word}, cells};
};

/**
 * Take one kind's answer.
 *
 * @param {object} state The state.
 * @param {string} kind The kind.
 * @param {object|null} answer The answer, null when it could not be read.
 * @param {string} origin The page's origin.
 * @returns {object} The next state.
 */
const answered = (state: UsageState, kind: UsageKind, answer: Usage | null, origin: string): UsageState => {
    const summary = answer?.summary[kind];
    if (!answer || !summary) {
        const list = state.cells[kind]?.list ?? null;
        return {...state, cells: {...state.cells, [kind]: {status: 'failed', list}}};
    }
    const told = worded(state, kind, summary.access);
    if (summary.access === 'none') {
        return told;
    }
    const list = {total: summary.total, partial: isPartial(summary), rows: rowsOf(kind, answer, origin)};
    return {...told, cells: {...told.cells, [kind]: {status: 'ready', list}}};
};

/**
 * The next state of the usage.
 *
 * @param {object} state The state.
 * @param {object} action What happened.
 * @returns {object} The next state; the same object when the action is stale.
 */
export const usageReducer = (state: UsageState, action: UsageAction): UsageState => {
    switch (action.type) {
        case 'select': {
            const same = action.competencyid === state.competencyid;
            const cells: UsageState['cells'] = {};
            offeredKinds(state.access).forEach((kind) => {
                cells[kind] = {status: 'loading', list: same ? state.cells[kind]?.list ?? null : null};
            });
            return {...state, ask: action.ask, competencyid: action.competencyid, cells};
        }
        case 'retry': {
            const cells = {...state.cells};
            failedKinds(state).forEach((kind) => {
                cells[kind] = {status: 'loading', list: cells[kind]?.list ?? null};
            });
            return {...state, cells};
        }
        case 'answer':
            return action.ask === state.ask ? answered(state, action.kind, action.answer, action.origin) : state;
        case 'access':
            return worded(state, action.kind, action.access);
        case 'clear':
            return {...state, ask: action.ask, competencyid: null, cells: {}};
        default:
            return state;
    }
};

/**
 * A kind's number as its newest answer gave it.
 *
 * @param {object} state The state.
 * @param {string} kind The kind.
 * @returns {number|null} The number, null while it is not read.
 */
export const toldTotal = (state: UsageState, kind: UsageKind): number | null => {
    const cell = state.cells[kind];
    return cell?.status === 'ready' && cell.list ? cell.list.total : null;
};

/**
 * The kinds that could not be read.
 *
 * @param {object} state The state.
 * @returns {Array} The kinds.
 */
export const failedKinds = (state: UsageState): UsageKind[] =>
    USAGE_KINDS.filter((kind) => state.cells[kind]?.status === 'failed');

/** How a number is drawn: grey while it is read, plain text at zero, a list that opens under it, or one in the window. */
export type BoxForm = 'loading' | 'zero' | 'list' | 'window';

/** One number of the panel. */
export type UsageBox = {
    kind: UsageKind,
    form: BoxForm,
    total: number,
    partial: boolean,
    // The rows, null while only the number is known.
    rows: UsageRow[] | null,
};

/**
 * The panel's numbers, one for each kind the viewer is told of and that was not refused by a failure.
 *
 * The courses' number is painted at once: the tree counted it by the same rule as the list, and the answer confirms it.
 *
 * @param {object} state The state.
 * @param {number|null} coursecount The courses' number in the tree, null when it says none.
 * @returns {Array} The numbers, in order.
 */
export const usageBoxes = (state: UsageState, coursecount: number | null): UsageBox[] => offeredKinds(state.access)
    .filter((kind) => state.cells[kind] !== undefined && (state.cells[kind].status !== 'failed' || state.cells[kind].list))
    .map((kind) => {
        const list = state.cells[kind]?.list ?? null;
        const total = list?.total ?? (kind === 'courses' ? coursecount : null);
        const partial = list?.partial ?? false;
        if (total === null) {
            return {kind, form: 'loading', total: 0, partial: false, rows: null};
        }
        const few = total === 0 ? 'zero' : 'list';
        return {kind, form: partial || total > FEW ? 'window' : few, total, partial, rows: list?.rows ?? null};
    });

/**
 * The list drawn open under the numbers: the one the viewer opened last, on this competency or on one before, when this
 * one has few of that kind.
 *
 * @param {Array} boxes The numbers.
 * @param {string|null} chosen The kind opened last.
 * @returns {object|undefined} Its number, undefined for none.
 */
export const openBox = (boxes: UsageBox[], chosen: UsageKind | null): UsageBox | undefined =>
    boxes.find((box) => box.kind === chosen && box.form === 'list');

/** The line that names the kinds a viewer who is told of others has no access to: courses and activities share one door. */
const WITHHELD: [UsageKind, string][] = [
    ['courses', 'hubv2_usage_noaccess_courses'],
    ['templates', 'hubv2_usage_noaccess_templates'],
];

/**
 * What the viewer is told of what they may not see, by its string's key: one sentence for everything, or a line for each
 * door that is closed.
 *
 * @param {object} access The viewer's words.
 * @returns {Array} The keys, none when every kind is offered.
 */
export const withheldLines = (access: UsageAccess): string[] => (offeredKinds(access).length === 0
    ? ['hubv2_usage_noaccess']
    : WITHHELD.filter(([kind]) => access[kind] === 'none').map(([, key]) => key));

/**
 * Whether what is shown may leave something out, which is said whatever the numbers are.
 *
 * @param {object} access The viewer's words.
 * @returns {boolean} Whether it may.
 */
export const isScoped = (access: UsageAccess): boolean => offeredKinds(access).some((kind) => access[kind] === 'some');
