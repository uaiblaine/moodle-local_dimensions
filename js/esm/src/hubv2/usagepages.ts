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
 * What the usage window holds and what it asks next (UsageWindow.tsx): one tab at a time, its rows read a page at a time.
 *
 * The activities are read in groups of courses, since the server opens each course to know what it shows: `group` is the
 * one being read, `before` adds up the finished ones. The other kinds have one group, the whole list. What to ask next is
 * one rule for all: the rows of this group still missing, else the next courses, else nothing.
 *
 * A page repeats the numbers of its group. When they are not those of the rows shown, a link changed in between, and the
 * window reads the list again from its beginning, so that no row is counted and missing.
 *
 * A new order keeps the rows of the old one on the screen (`stale`) until its answer replaces them: they are the same list,
 * and the heading that was pressed stands on them. A new text and another tab drop the rows at once.
 *
 * Once every activity is here, and was read without a text to find, the search and the order need no request: they are the
 * browser's own, over what it holds.
 *
 * Each request has its number (`ask`), and an answer to any but the newest is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usagepages
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fold} from './paletteitems';
import {isPartial, rowsOf} from './usage';
import type {UsageRow} from './usage';
import type {AccessWord, Usage, UsageKind} from './types';

/** The rows of a page: the service's own limit (competency_usage::MAX_LIMIT). */
export const PAGE = 100;

/** Where a request goes on from. */
export type Cursor = {coursefrom: number, limitfrom: number};

/** What a request of the window asks for. */
export type WindowRequest = Cursor & {kind: UsageKind, query: string, descending: boolean};

/** The rows of the courses being read: from which course, how many arrived, how many there are and the text finds. */
type Group = {from: number, shown: number, total: number, matching: number};

/** What the window's one spoken line says. */
export type Said = 'found' | 'page' | 'courses' | 'failed' | null;

/** The window. */
export type WindowState = {
    kind: UsageKind,
    // The text in the field, and the one the rows answer to.
    typed: string,
    query: string,
    descending: boolean,
    rows: UsageRow[],
    // The rows are several groups, each in order by itself.
    mixed: boolean,
    group: Group,
    before: {total: number, matching: number},
    coursesread: number,
    coursestotal: number,
    // The rows and the numbers are of the order before the one asked for: the answer replaces them.
    stale: boolean,
    // The access word the kind's last answer gave, null before one.
    access: AccessWord | null,
    status: 'loading' | 'more' | 'ready' | 'failed',
    ask: number,
    request: WindowRequest,
    said: Said,
};

/** What happens in it. */
export type WindowAction =
    | {type: 'tab', kind: UsageKind}
    | {type: 'type', text: string}
    // The text has rested: read what it finds.
    | {type: 'find'}
    | {type: 'sort'}
    // The next rows, or the next courses.
    | {type: 'more'}
    // The newest request again, after it failed.
    | {type: 'again'}
    | {type: 'answer', ask: number, answer: Usage | null, origin: string};

const START: Cursor = {coursefrom: 0, limitfrom: 0};
const NO_GROUP: Group = {from: 0, shown: 0, total: 0, matching: 0};

/** A list of which nothing is read. */
const EMPTY = {
    rows: [], mixed: false, group: NO_GROUP, before: {total: 0, matching: 0}, coursesread: 0, coursestotal: 0, stale: false,
};

/**
 * Ask for a list from its beginning, what is shown left as it is.
 *
 * @param {object} state The state, its kind, query and order the new ones.
 * @returns {object} The next state.
 */
const reread = (state: WindowState): WindowState => ({
    ...state,
    status: 'loading',
    ask: state.ask + 1,
    request: {...START, kind: state.kind, query: state.query, descending: state.descending},
    said: null,
});

/**
 * Read a list from its beginning, dropping the rows shown.
 *
 * @param {object} state The state, its kind, query and order the new ones.
 * @returns {object} The next state.
 */
const restart = (state: WindowState): WindowState => reread({...state, ...EMPTY, access: null});

/**
 * The window as it opens on a kind, its first page asked for.
 *
 * @param {string} kind The kind.
 * @returns {object} The state.
 */
export const openWindow = (kind: UsageKind): WindowState => restart({
    kind, typed: '', query: '', descending: false, ask: 0,
} as WindowState);

/**
 * Whether every activity is here, read without a text: the search and the order are then the browser's.
 *
 * @param {object} state The state.
 * @returns {boolean} Whether it is.
 */
export const isWhole = (state: WindowState): boolean => state.kind === 'activities' && state.request.query === ''
    && state.status === 'ready' && !isPartial(state) && state.rows.length >= state.before.total + state.group.total;

/**
 * What the window reads next, null when everything is here.
 *
 * @param {object} state The state.
 * @returns {object|null} The cursor.
 */
export const nextCursor = (state: WindowState): Cursor | null => {
    if (state.group.shown < state.group.matching) {
        return {coursefrom: state.group.from, limitfrom: state.group.shown};
    }
    return isPartial(state) ? {coursefrom: state.coursesread, limitfrom: 0} : null;
};

/** What the button at the end of the rows does: brings this many rows, or reads this many courses. */
export type NextStep = {step: 'rows' | 'courses', count: number};

/**
 * The next step, as the button names it.
 *
 * How many courses one request reads is the server's to say: what the first one read is taken for the next.
 *
 * @param {object} state The state.
 * @returns {object|null} The step, null when everything is here.
 */
export const nextStep = (state: WindowState): NextStep | null => {
    const missing = state.group.matching - state.group.shown;
    if (missing > 0) {
        return {step: 'rows', count: Math.min(PAGE, missing)};
    }
    if (!isPartial(state)) {
        return null;
    }
    const read = state.coursesread - state.group.from;
    const left = state.coursestotal - state.coursesread;
    return {step: 'courses', count: read > 0 ? Math.min(read, left) : left};
};

/**
 * Compare two rows by name as the reader's language does, equal names by id.
 *
 * @param {object} one A row.
 * @param {object} other Another.
 * @returns {number} Their order.
 */
const byName = (one: UsageRow, other: UsageRow): number =>
    one.name.localeCompare(other.name, document.documentElement.lang || undefined) || one.id - other.id;

/**
 * The rows drawn: those the text finds, when the browser is the one that looks.
 *
 * @param {object} state The state.
 * @returns {Array} The rows.
 */
export const shownRows = (state: WindowState): UsageRow[] => {
    const wanted = fold(state.query.trim());
    if (!isWhole(state) || wanted === '') {
        return state.rows;
    }
    return state.rows.filter((row) => [row.name, row.course, row.code].some((text) => fold(text).includes(wanted)));
};

/**
 * How many rows there are to show, of what was read, and how many the text finds.
 *
 * @param {object} state The state.
 * @returns {object} The two numbers.
 */
export const countsOf = (state: WindowState): {total: number, matching: number} => ({
    total: state.before.total + state.group.total,
    matching: isWhole(state) ? shownRows(state).length : state.before.matching + state.group.matching,
});

/**
 * The order the rows shown are in, as their heading says it: while they are of the order before, that one.
 *
 * @param {object} state The state.
 * @returns {string} The order; 'other' for several groups, each in order by itself.
 */
export const orderOf = ({mixed, stale, descending}: WindowState): 'ascending' | 'descending' | 'other' => {
    if (mixed) {
        return 'other';
    }
    return stale === descending ? 'ascending' : 'descending';
};

/**
 * Put a page after the rows shown, or in the place of those that are of the order before.
 *
 * A viewer who lost their access is told no number and no "nothing": the rows go, and the word says it (`access`).
 *
 * @param {object} given The state.
 * @param {object} answer The service's answer.
 * @param {string} origin The page's origin.
 * @returns {object} The next state.
 */
const append = (given: WindowState, answer: Usage, origin: string): WindowState => {
    const {coursefrom, limitfrom, query} = given.request;
    const summary = answer.summary[given.kind];
    if (!summary) {
        return {...given, status: 'failed', said: 'failed'};
    }
    if (summary.access === 'none') {
        return {...given, ...EMPTY, status: 'loading', access: 'none', said: null};
    }
    const state = given.stale ? {...given, ...EMPTY} : given;
    const {total, matching, coursesread = 0, coursestotal = 0} = summary;
    const first = state.rows.length === 0 && state.coursesread === 0;
    const same = limitfrom > 0;
    const changed = (same && (total !== state.group.total || matching !== state.group.matching))
        || (!first && coursestotal !== state.coursestotal);
    if (changed) {
        return restart(state);
    }
    const page = rowsOf(state.kind, answer, origin);
    const known = new Set(state.rows.map((row) => row.id));
    const fresh = page.filter((row) => !known.has(row.id));
    // An empty page ends its group, whatever the number says, or the window would ask for it for ever.
    const shown = page.length === 0 ? matching : limitfrom + page.length;
    let said: Said = query === '' ? null : 'found';
    if (!first) {
        said = same ? 'page' : 'courses';
    }
    return {
        ...state,
        rows: [...state.rows, ...fresh],
        mixed: state.mixed || (!same && state.rows.length > 0 && fresh.length > 0),
        group: {from: coursefrom, shown, total, matching},
        before: same ? state.before : {
            total: state.before.total + state.group.total,
            matching: state.before.matching + state.group.matching,
        },
        coursesread,
        coursestotal,
        access: summary.access,
        status: 'ready',
        said,
    };
};

/**
 * Look for the text in the field: over what is here when that is everything, else by asking again.
 *
 * @param {object} state The state.
 * @returns {object} The next state.
 */
const find = (state: WindowState): WindowState => {
    const query = state.typed.trim();
    if (query === state.query) {
        return state;
    }
    return isWhole(state) ? {...state, query, said: query === '' ? null : 'found'} : restart({...state, query});
};

/**
 * Turn the order round. Rows of several groups are in no order yet: the first press gives them the one asked for. While an
 * order is on its way another press asks for nothing, and after it failed the press asks for it again.
 *
 * @param {object} state The state.
 * @returns {object} The next state.
 */
const sorted = (state: WindowState): WindowState => {
    if (state.stale) {
        return state.status === 'failed' ? reread(state) : state;
    }
    if (!isWhole(state)) {
        return reread({...state, stale: true, descending: !state.descending});
    }
    const descending = state.mixed ? state.descending : !state.descending;
    const rows = [...state.rows].sort(byName);
    return {...state, descending, mixed: false, rows: descending ? rows.reverse() : rows};
};

/**
 * Ask for what comes next, while nothing is on its way.
 *
 * @param {object} state The state.
 * @returns {object} The next state.
 */
const more = (state: WindowState): WindowState => {
    const next = nextCursor(state);
    return next && state.status === 'ready' ? {
        ...state,
        status: 'more',
        ask: state.ask + 1,
        request: {...next, kind: state.kind, query: state.query, descending: state.descending},
    } : state;
};

/**
 * The next state of the window.
 *
 * @param {object} state The state.
 * @param {object} action What happened.
 * @returns {object} The next state; the same object when nothing changes.
 */
export const windowReducer = (state: WindowState, action: WindowAction): WindowState => {
    switch (action.type) {
        case 'tab':
            return action.kind === state.kind
                ? state
                : restart({...state, kind: action.kind, typed: '', query: '', descending: false});
        case 'type':
            return {...state, typed: action.text};
        case 'find':
            return find(state);
        case 'sort':
            return sorted(state);
        case 'more':
            return more(state);
        case 'again':
            return state.status === 'failed'
                ? {...state, status: state.rows.length > 0 && !state.stale ? 'more' : 'loading', ask: state.ask + 1, said: null}
                : state;
        case 'answer':
            if (action.ask !== state.ask) {
                return state;
            }
            return action.answer
                ? append(state, action.answer, action.origin)
                : {...state, status: 'failed', said: 'failed'};
        default:
            return state;
    }
};
