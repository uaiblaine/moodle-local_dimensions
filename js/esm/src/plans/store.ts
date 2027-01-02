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
 * The store of the Learning plans tab: what the list, the open template and the chosen competency are, what an answer changes of
 * them, and what is read of them to draw.
 *
 * A row acted on stays, even one the server would no longer list, until the next reading: what undoes it is on it, and so is the
 * focus. So the rows are not a prefix of the server's list, and the next page starts from what the server would list of them. A
 * visibility being written lies over the rows (`flying`) and is not written into them: a reading that was on its way as it was
 * pressed cannot undo it. So does what is done to the open template's competencies (`ordering`, order.ts), until the server
 * answered.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/store
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {laidOver} from './order';
import type {Asked, Group, Laid, ListPage, ListState, Scope, Start, State, TemplateDetail, TemplateRow} from './types';

/** How many templates one more press brings, and the most the service gives at once (list_templates::MAX_LIMIT). */
export const PAGE = 100;
export const PAGE_MOST = 200;

/** The most competencies the list is filtered by (template_list::FILTERS_MAX). */
export const FILTERS_MAX = 10;

/** The id of the open template while none is. */
export const NONE = 0;

/** What changes the store. */
export type Action =
    // The person chose something.
    | {type: 'chose'}
    | {type: 'described', competency: number | null}
    // A template is read: its answer, or none.
    | {type: 'opening', id: number, serial: number}
    | {type: 'opened', serial: number, detail: TemplateDetail}
    | {type: 'missed', serial: number}
    // A template was read for its row.
    | {type: 'rowread', detail: TemplateDetail}
    // A template is not there any more.
    | {type: 'dropped', id: number}
    | {type: 'liststatus', status: ListState['status']}
    | {type: 'listed', list: ListState}
    // A visibility is being written; its write ended, with what is stored now, null for what was.
    | {type: 'flies', id: number, visible: boolean, serial: number}
    | {type: 'landed', id: number, serial: number, visible: boolean | null}
    // A change of a template's competencies is being written, or is another now; that ended, with the order the server answered,
    // null for what was before it.
    | {type: 'lays', id: number, laid: Laid}
    | {type: 'ordered', id: number, serial: number, order: number[] | null}
    // A list of a competency's courses told how many there are by now.
    | {type: 'counted', id: number, competency: number, count: number};

/**
 * The context a scope is of, as the services take it.
 *
 * @param {object} scope The scope.
 * @returns {number} Its id, 0 for the whole site.
 */
export const placeOf = (scope: Scope): number => (scope.kind === 'whole' ? 0 : scope.contextid);

/**
 * Whether two scopes are one.
 *
 * @param {object} a One.
 * @param {object} b The other.
 * @returns {boolean} Whether they are.
 */
export const sameScope = (a: Scope, b: Scope): boolean => a.kind === b.kind && placeOf(a) === placeOf(b);

/**
 * Whether two questions are one.
 *
 * @param {object} a One.
 * @param {object} b The other.
 * @returns {boolean} Whether they are.
 */
export const sameAsked = (a: Asked, b: Asked): boolean => sameScope(a.scope, b.scope) && a.withhidden === b.withhidden
    && a.sort === b.sort && a.has.map(({id}) => id).join() === b.has.map(({id}) => id).join();

/**
 * The list a first page begins. The competencies it is filtered by are those the server kept.
 *
 * @param {object} asked The question.
 * @param {number} currentid The open template it was asked with.
 * @param {object} page The answer.
 * @returns {object} The list.
 */
export const begin = (asked: Asked, currentid: number, {items, filters, ...page}: ListPage): ListState => ({
    ...page, rows: items, currentid, status: 'ready',
    asked: {...asked, has: filters.map(({id, shortname}) => ({id, name: shortname}))},
});

/**
 * Whether the server lists a template as it is now.
 *
 * @param {object} list The list.
 * @param {object} row The template.
 * @returns {boolean} Whether it does.
 */
const isListed = ({asked, currentid}: ListState, row: TemplateRow): boolean =>
    row.visible || row.id === currentid || (asked.withhidden && row.canmanage);

/**
 * Where the next page starts: after the rows the server would list.
 *
 * @param {object} list The list.
 * @returns {number} How many to pass over.
 */
export const nextFrom = (list: ListState): number => list.rows.filter((row) => isListed(list, row)).length;

/**
 * How many more there are to read.
 *
 * @param {object} list The list.
 * @returns {number} How many, 0 for none.
 */
export const left = (list: ListState): number => Math.max(0, list.total - nextFrom(list));

/**
 * The contexts of the rows after one more page, in the order they came: a page names those of its own rows alone.
 *
 * @param {Array} known Those so far.
 * @param {Array} more The page's.
 * @returns {Array} All of them.
 */
const joined = (known: Group[], more: Group[]): Group[] => {
    const fresh = new Map(more.map((group) => [group.contextid, group]));
    const before = new Set(known.map(({contextid}) => contextid));
    return [
        ...known.map((group) => fresh.get(group.contextid) ?? group),
        ...more.filter(({contextid}) => !before.has(contextid)),
    ];
};

/**
 * The list with its next page.
 *
 * @param {object} list The list.
 * @param {object} page What was read from nextFrom() on.
 * @returns {object|null} The list; null when somebody changed it meanwhile, and it is to be read again.
 */
export const grow = (list: ListState, page: ListPage): ListState | null => {
    const known = new Set(list.rows.map(({id}) => id));
    if (page.total !== list.total || page.items.length === 0 || page.items.some(({id}) => known.has(id))) {
        return null;
    }
    const {hidden, hiddenmatching, cancreate} = page;
    return {
        ...list, hidden, hiddenmatching, cancreate, status: 'ready',
        rows: [...list.rows, ...page.items],
        groups: joined(list.groups, page.groups),
    };
};

/**
 * The list with another row in the place of one, and the numbers that go with it.
 *
 * @param {object} list The list.
 * @param {object} before The row.
 * @param {object|null} after The one in its place, null for none.
 * @returns {object} The list.
 */
const replaced = (list: ListState, before: TemplateRow, after: TemplateRow | null): ListState => {
    const listed = Number(after !== null && isListed(list, after)) - Number(isListed(list, before));
    // A reader is told of no hidden one.
    const hidden = Number(after !== null && !after.visible && after.canmanage) - Number(!before.visible && before.canmanage);
    return {
        ...list,
        rows: list.rows.flatMap((row) => (row.id === before.id ? after ?? [] : row)),
        groups: list.groups.map((group) => ({
            ...group, count: group.count + (group.contextid === before.contextid ? listed : 0),
        })),
        total: list.total + listed,
        hidden: list.hidden + hidden,
        hiddenmatching: list.hiddenmatching + hidden,
    };
};

/**
 * The list after a template of it changed.
 *
 * @param {object} list The list.
 * @param {number} id The template.
 * @param {object|null} change What is another now, null for a template that is gone.
 * @returns {object} The list, the same one when it has no such row.
 */
const changed = (list: ListState, id: number, change: Partial<TemplateRow> | null): ListState => {
    const before = list.rows.find((row) => row.id === id);
    return before ? replaced(list, before, change && {...before, ...change}) : list;
};

/**
 * What a template's answer says of its row. The list writes its due date in another form, so that is left to the list.
 *
 * @param {object} detail The answer.
 * @returns {object} What the row takes.
 */
const rowOf = ({template, counts, competencies}: TemplateDetail): Partial<TemplateRow> => ({
    shortname: template.shortname,
    idnumber: template.idnumber,
    visible: template.visible,
    canmanage: template.canmanage,
    bgcolor: template.bgcolor,
    competencycount: competencies.length,
    activeplans: counts.active,
});

/**
 * What stands nearest to something that is gone: what came after it, else what came before.
 *
 * @param {Array} before The ids with it.
 * @param {Array} after The ids there are now.
 * @param {number} lost It.
 * @returns {number|null} The nearest, null when nothing is left.
 */
export const nearest = <K>(before: K[], after: K[], lost: K): K | null => {
    const there = new Set(after);
    const at = before.indexOf(lost);
    return before.slice(at + 1).find((id) => there.has(id))
        ?? before.slice(0, Math.max(0, at)).reverse().find((id) => there.has(id))
        ?? after[0] ?? null;
};

/**
 * The competency described once a template was read: the same, or the nearest where it was when that one is gone.
 *
 * @param {object} state The store.
 * @param {object} detail The answer.
 * @returns {number|null} The competency, null for the template.
 */
const describedIn = ({competency, detail: {detail: old}}: State, detail: TemplateDetail): number | null => {
    const ids = detail.competencies.map(({id}) => id);
    return competency === null || ids.includes(competency) ? competency
        : nearest(old?.competencies.map(({id}) => id) ?? [], ids, competency);
};

/**
 * The writes on their way without one that ended. One that another has followed leaves the other's.
 *
 * @param {object} flying The writes.
 * @param {number} id The template.
 * @param {number} serial The one that ended.
 * @returns {object} The others.
 */
const without = (flying: State['flying'], id: number, serial: number): State['flying'] =>
    (flying[id]?.serial === serial ? Object.fromEntries(Object.entries(flying).filter(([key]) => key !== String(id))) : flying);

/**
 * The open template with another visibility, when it is the one that was written.
 *
 * @param {object|null} detail The open one.
 * @param {number} id The one written.
 * @param {boolean} visible What it is.
 * @returns {object|null} The open one.
 */
const seen = (detail: TemplateDetail | null, id: number, visible: boolean): TemplateDetail | null =>
    (detail?.template.id === id && detail.template.visible !== visible
        ? {...detail, template: {...detail.template, visible}} : detail);

/**
 * The store with a change of a template's competencies over it, in the place of the same one from before.
 *
 * @param {object} state The store.
 * @param {number} id The template.
 * @param {object} laid The change.
 * @returns {object} The store.
 */
const laidOn = (state: State, id: number, laid: Laid): State => {
    const before = state.ordering[id] ?? [];
    return {...state, ordering: {...state.ordering, [id]: before.some(({serial}) => serial === laid.serial)
        ? before.map((one) => (one.serial === laid.serial ? laid : one)) : [...before, laid]}};
};

/**
 * The store once a change of a template's competencies ended. What the answer names and nothing here knows is left out: the
 * template is read again then (useorder.ts).
 *
 * @param {object} state The store.
 * @param {number} id The template.
 * @param {number} serial The change.
 * @param {Array|null} order What is stored, null for what was before it.
 * @returns {object} The store.
 */
const orderEnded = ({ordering, ...state}: State, id: number, serial: number, order: number[] | null): State => {
    const all = ordering[id] ?? [];
    const rest = all.filter((one) => one.serial !== serial);
    const others = Object.entries(ordering).filter(([key]) => key !== String(id));
    const ended = {...state, ordering: Object.fromEntries(rest.length > 0 ? [...others, [id, rest]] : others)};
    if (!order) {
        return ended;
    }
    const {list, detail} = state;
    const read = detail.detail;
    const back = all.flatMap((one) => (one.serial === serial && one.does === 'put' ? one.competency : []));
    const known = new Map([...back, ...read?.competencies ?? []].map((one) => [one.id, one]));
    return {...ended, list: changed(list, id, {competencycount: order.length}), detail: read?.template.id === id
        ? {...detail, detail: {...read, competencies: order.flatMap((one) => known.get(one) ?? [])}} : detail};
};

/**
 * The open template with another number of courses of one of its competencies.
 *
 * @param {object|null} detail The open one.
 * @param {number} id The one that was asked about.
 * @param {number} competency Whose.
 * @param {number} count How many.
 * @returns {object|null} The open one.
 */
const counted = (detail: TemplateDetail | null, id: number, competency: number, count: number): TemplateDetail | null =>
    (detail?.template.id === id ? {...detail, competencies: detail.competencies.map((one) =>
        (one.id === competency && one.coursecount !== null ? {...one, coursecount: count} : one))} : detail);

/**
 * The competencies of the open template as they are drawn.
 *
 * @param {object} state The store.
 * @returns {Array} Their ids.
 */
const drawnIds = (state: State): number[] => drawnDetail(state)?.detail.competencies.map(({id}) => id) ?? [];

/**
 * The store with the panel on the nearest one, when the one it described went with a change.
 *
 * @param {object} before The store before the change.
 * @param {object} after The store after it.
 * @returns {object} The store.
 */
const followed = (before: State, after: State): State => {
    const ids = drawnIds(after);
    return after.competency === null || ids.includes(after.competency) ? after
        : {...after, competency: nearest(drawnIds(before), ids, after.competency)};
};

/**
 * The store after something happened.
 *
 * @param {object} state The store.
 * @param {object} action What happened.
 * @returns {object} The store; the same one when it changes nothing.
 */
export const reduce = (state: State, action: Action): State => {
    const {list, detail} = state;
    switch (action.type) {
        case 'chose':
            return {...state, serial: state.serial + 1};
        case 'described':
            return {...state, competency: action.competency};
        case 'opening':
            return {...state, competency: action.id === detail.id ? state.competency : null,
                detail: {...detail, id: action.id, serial: action.serial, status: 'reading'}};
        case 'opened':
            // An answer to another choice, or to an older reading of this one.
            return action.serial === detail.serial ? {...state, competency: describedIn(state, action.detail),
                detail: {...detail, status: 'ready', detail: action.detail}} : state;
        case 'missed':
            return action.serial === detail.serial ? {...state, detail: {...detail, status: 'failed'}} : state;
        case 'rowread':
            return {...state, list: changed(list, action.detail.template.id, rowOf(action.detail))};
        case 'dropped':
            return {...state, list: changed(list, action.id, null), ...(action.id === detail.id
                ? {competency: null, detail: {...detail, id: NONE, serial: 0, status: 'ready', detail: null}} : {})};
        case 'liststatus':
            return {...state, list: {...list, status: action.status}};
        case 'listed':
            return {...state, list: action.list};
        case 'flies':
            return {...state, flying: {...state.flying, [action.id]: {visible: action.visible, serial: action.serial}}};
        case 'lays':
            return followed(state, laidOn(state, action.id, action.laid));
        case 'ordered':
            return followed(state, orderEnded(state, action.id, action.serial, action.order));
        case 'counted':
            return {...state, detail: {...detail, detail: counted(detail.detail, action.id, action.competency, action.count)}};
        default:
            return {...state, flying: without(state.flying, action.id, action.serial), ...(action.visible === null ? {} : {
                list: changed(list, action.id, {visible: action.visible}),
                detail: {...detail, detail: seen(detail.detail, action.id, action.visible)},
            })};
    }
};

/**
 * The store the page is drawn with.
 *
 * @param {object} start What the server gave.
 * @returns {object} The store.
 */
export const begun = ({asked, page, detail}: Start): State => ({
    list: page ? begin(asked, detail?.template.id ?? NONE, page) : {
        asked, currentid: NONE, rows: [], groups: [], total: 0, hidden: 0, hiddenmatching: 0, cancreate: false, status: 'reading',
    },
    detail: {id: detail?.template.id ?? NONE, serial: 0, status: 'ready', detail},
    competency: null,
    serial: 0,
    flying: {},
    ordering: {},
});

/**
 * The template that is opened where nobody chose one: the first visible one of the order, else the first.
 *
 * @param {object} list The list.
 * @returns {number} Its id, NONE in an empty list.
 */
export const firstOf = ({rows}: ListState): number => (rows.find(({visible}) => visible) ?? rows[0])?.id ?? NONE;

/**
 * What a list read for another place says of the open template. One that is in no row may be on a page not read yet, where the
 * place is the whole site or the template's own.
 *
 * @param {object} state The store, with the new list.
 * @returns {string} Whether it is there, whether that is to be asked, or not.
 */
export const openIn = ({list, detail}: State): 'there' | 'ask' | 'not' => {
    if (list.rows.some(({id}) => id === detail.id)) {
        return 'there';
    }
    const {scope} = list.asked;
    return detail.id !== NONE && left(list) > 0
        && (scope.kind === 'whole' || detail.detail?.template.contextid === scope.contextid) ? 'ask' : 'not';
};

/** A row as it is drawn: with the visibility it is being given, and whether that is on its way. */
export type DrawnRow = TemplateRow & {busy: boolean};

/**
 * What a change being written makes of how many competencies a template has.
 *
 * @param {object} laid The change.
 * @returns {number} How many more.
 */
const adds = (laid: Laid): number =>
    (laid.does === 'remove' ? -1 - (laid.others?.length ?? 0) : Number(laid.does === 'put'));

/**
 * The rows as they are drawn, in the list's order.
 *
 * @param {object} state The store.
 * @returns {Array} The rows.
 */
export const rowsOf = ({list, flying, ordering}: State): DrawnRow[] => list.rows.map((row) => ({
    ...row, visible: flying[row.id]?.visible ?? row.visible, busy: row.id in flying,
    competencycount: (ordering[row.id] ?? []).reduce((count, laid) => count + adds(laid), row.competencycount),
}));

/**
 * The rows under their contexts; all of them under none when they are in the order of their dates.
 *
 * @param {object} state The store.
 * @returns {Array} The contexts that have a row, each with its rows.
 */
export const groupsOf = (state: State): {group: Group | null, rows: DrawnRow[]}[] => {
    const rows = rowsOf(state);
    if (state.list.asked.sort === 'due') {
        return rows.length > 0 ? [{group: null, rows}] : [];
    }
    return state.list.groups.map((group) => ({group, rows: rows.filter(({contextid}) => contextid === group.contextid)}))
        .filter((part) => part.rows.length > 0);
};

/** The template as it is drawn. */
export type DrawnDetail = {detail: TemplateDetail, waiting: boolean, busy: boolean};

/**
 * The template as it is drawn, with the visibility it is being given and what is done to its competencies. It is the last one
 * read: `waiting` says that it is another than the one chosen, whose answer is on its way or failed.
 *
 * @param {object} state The store.
 * @returns {object|null} It, null while none was read.
 */
export const drawnDetail = ({detail: {id, detail: read}, flying, ordering}: State): DrawnDetail | null => {
    if (!read) {
        return null;
    }
    const laid = ordering[read.template.id];
    const detail = laid ? {...read, competencies: laidOver(read.competencies, laid)} : read;
    const flight = flying[detail.template.id];
    return {detail: flight ? seen(detail, detail.template.id, flight.visible) ?? detail : detail,
        waiting: detail.template.id !== id, busy: flight !== undefined};
};

/**
 * Why no template is listed.
 *
 * @param {object} list The list.
 * @returns {string|null} 'has' for the competencies asked for, 'hidden' when all are hidden, 'place' for none in this context,
 *     'site' for none at all; null while there is one, or while that is not known.
 */
export const emptyOf = ({asked, rows, total, hidden, status}: ListState): 'has' | 'hidden' | 'place' | 'site' | null => {
    if (rows.length > 0 || total > 0 || status !== 'ready') {
        return null;
    }
    if (asked.has.length > 0) {
        return 'has';
    }
    if (hidden > 0 && !asked.withhidden) {
        return 'hidden';
    }
    return asked.scope.kind === 'whole' ? 'site' : 'place';
};
