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
 * The lists of the window that adds competencies to a template: a structure's tree, read level by level, and what a text finds in
 * every structure or in one.
 *
 * Each list, a level of a tree or the hits of a text, has its own place and its own count of what the server gave. So a late answer
 * goes where it was asked for or nowhere, and never into what is shown by then.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/addlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NavItem} from '../hubv2/keynav';
import {fill, fillCount, fillObject} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {AccessWord} from '../hubv2/types';

/** How many rows a page has. */
export const PAGE = 25;

/** The shortest text the services look for (search_competencies and browse_competencies, MIN_QUERY_LENGTH). */
export const QUERY_LEAST = 2;

/** The most competencies one request adds (template_order::MOST). */
export const MOST = 100;

/** A structure competencies may be taken from (local_dimensions_list_template_structures). `place` is empty for the site. */
export type Structure = {id: number, name: string, place: string, count: number};

/** A competency of a page of local_dimensions_browse_competencies. `coursecount` is null for who is told of no course. */
export type BrowsedItem = {
    id: number, shortname: string, idnumber: string, haschildren: boolean, path: string, bgcolor: string,
    coursecount: number | null,
};

/** A competency of a page of local_dimensions_search_competencies, asked with a template. */
export type FoundItem = Omit<BrowsedItem, 'haschildren'> & {frameworktag: string, frameworkid: number};

/** A page of either. */
export type Page<Item> = {items: Item[], total: number};

/** What became of one competency that was to be added (local_dimensions_add_template_competencies). */
export type AddStatus = 'added' | 'already' | 'hidden' | 'gone';

/** The answer to an adding: each competency asked for, and the template's order as it is now. */
export type AddAnswer = {results: {id: number, status: AddStatus}[], order: number[]};

/** A competency as the window shows it, with the structure it is of. */
export type Choice = BrowsedItem & {structure: number, structurename: string};

/** Which list: the children of a competency (0 for a structure's first level), or what a text finds (in every structure for 0). */
export type Asked = {kind: 'level', structure: number, parent: number} | {kind: 'search', structure: number, query: string};

/** A list, as far as it was read. */
export type List = {
    items: Choice[],
    // How many rows the server gave, which the next page is asked after: some of them may have been here already.
    given: number,
    // How many there are; null until a page came.
    total: number | null,
    // Whether a page of it is waited for: one at a time.
    reading: boolean,
    // Why the last reading brought nothing: a refusal's own words, or '' for none that answered; null when it did not fail.
    failed: string | null,
};

/** A list nobody asked for yet. */
export const UNREAD: List = {items: [], given: 0, total: null, reading: false, failed: null};

/**
 * The name a list is kept by.
 *
 * @param {object} asked Which.
 * @returns {string} It.
 */
export const keyOf = (asked: Asked): string => (asked.kind === 'level'
    ? `level:${asked.structure}:${asked.parent}` : `search:${asked.structure}:${asked.query}`);

/**
 * How many rows are still to be read.
 *
 * @param {object} list The list.
 * @returns {number} The number, 0 for a list nothing is known of.
 */
export const leftOf = ({total, given}: List): number => Math.max(0, (total ?? 0) - given);

/**
 * A list with a page after what it has. One that is there stays where it is, since the order may have changed between two pages,
 * and a page with nothing in it ends the list, whatever its total says.
 *
 * @param {object} list The list.
 * @param {object} page The page.
 * @returns {object} The list.
 */
export const withPage = (list: List, page: Page<Choice>): List => {
    const given = list.given + page.items.length;
    return {
        items: [...list.items, ...page.items.filter(({id}) => !list.items.some((one) => one.id === id))],
        given, total: page.items.length === 0 ? given : page.total, reading: false, failed: null,
    };
};

/**
 * The structure the window opens on: the one most of the template's competencies are of, among those offered; else the first.
 *
 * @param {Array} structures The structures offered.
 * @param {Array} competencies The template's competencies.
 * @returns {number} Its id, 0 when none is offered.
 */
export const firstStructure = (structures: Structure[], competencies: {frameworkid: number}[]): number => {
    const counts = structures.map(({id}) => ({id, count: competencies.filter(({frameworkid}) => frameworkid === id).length}));
    return counts.reduce((most, one) => (one.count > most.count ? one : most), counts[0] ?? {id: 0, count: 0}).id;
};

/** A row: a competency, what reads on at a list's end, or the grey lines of a branch that is read. */
export type AddRow = {
    kind: 'choice', key: string, choice: Choice, level: number, at: number, of: number, parent: string | null,
    // Whether its branch is open, null for one that has none.
    open: boolean | null,
} | {
    kind: 'more', key: string, asked: Asked, level: number, parent: string | null, left: number, reading: boolean,
    failed: string | null,
    // Who could not be opened, when it is the first page that is lost.
    whose: string | null,
} | {kind: 'wait', key: string, level: number};

/**
 * The key of a competency's row.
 *
 * @param {number} id The competency.
 * @returns {string} It.
 */
export const rowKey = (id: number): string => `choice:${id}`;

/**
 * The rows of a list, with those of the branches that are open in it.
 *
 * @param {object} lists Every list, by its key.
 * @param {object} asked Which one.
 * @param {Set} open The competencies whose branch is open.
 * @param {number} level The level of its rows.
 * @param {object|null} parent Whose children they are.
 * @returns {Array} The rows, in their order.
 */
export const rowsOf = (lists: Record<string, List>, asked: Asked, open: Set<number>, level: number = 1,
    parent: Choice | null = null): AddRow[] => {
    const own = parent ? rowKey(parent.id) : null;
    const list = lists[keyOf(asked)] ?? UNREAD;
    const rows = list.items.flatMap((choice, index): AddRow[] => {
        const branch = asked.kind === 'level' && choice.haschildren;
        const isopen = branch && open.has(choice.id);
        return [
            {kind: 'choice', key: rowKey(choice.id), choice, level, at: index + 1, of: list.total ?? list.items.length,
                parent: own, open: branch ? isopen : null},
            ...(isopen
                ? rowsOf(lists, {kind: 'level', structure: asked.structure, parent: choice.id}, open, level + 1, choice) : []),
        ];
    });
    const key = `end:${keyOf(asked)}`;
    const left = leftOf(list);
    if (list.total === null && list.failed === null) {
        return [...rows, {kind: 'wait', key, level}];
    }
    return left > 0 || list.failed !== null ? [...rows, {
        kind: 'more', key, asked, level, parent: own, left: Math.min(PAGE, left), reading: list.reading, failed: list.failed,
        whose: list.total === null ? parent?.shortname ?? '' : null,
    }] : rows;
};

/**
 * The rows that can be picked, as the picks' own rules take them (hubv2/multiselect.ts): a range runs over no other.
 *
 * @param {Array} rows The rows.
 * @param {Set} inside Those the template has.
 * @returns {Array} They.
 */
export const pickable = (rows: AddRow[], inside: Set<number>): NavItem[] => rows.flatMap((row): NavItem[] =>
    (row.kind === 'choice' && !inside.has(row.choice.id)
        ? [{key: row.key, parent: row.parent ?? '', kind: 'competency', id: row.choice.id, expandable: false, expanded: false}]
        : []));

/**
 * What is said of a competency's courses: nothing to who is told of none, and "no course" only where none can be left out.
 *
 * @param {object} labels The labels.
 * @param {number|null} count How many, as the service tells.
 * @param {string} access What the viewer may be told of any competency's courses.
 * @returns {string} The words, empty for nothing.
 */
export const courseWords = (labels: Labels, count: number | null, access: AccessWord): string => {
    if (count === null || access === 'none') {
        return '';
    }
    if (count > 0) {
        return fillCount(labels, 'hubplans_coursecount', count);
    }
    return access === 'all' ? labels.hubplans_nocourse : labels.hubplans_nocourse_yours;
};

/** How an adding ended, for the page to tell and to undo. */
export type AddEnd = {
    // What the window added, which is what an Undo takes away: never one that was there already.
    added: number[],
    // What a request that nobody answered asked for and the template has now: nothing says whose they are, so no Undo takes them.
    found: number[],
    // How many of those asked for were not.
    not: number,
    // Whether nobody knows what became of the last request.
    unknown: boolean,
    // The template's order as it was last told, null when it was not.
    order: number[] | null,
};

/**
 * What is told of an adding.
 *
 * @param {object} labels The labels.
 * @param {object} end How it ended.
 * @returns {string} The words.
 */
export const endWords = (labels: Labels, {added, found, not, unknown}: AddEnd): string => {
    const came = added.length + found.length;
    if (unknown) {
        return labels.hubplans_add_unknown;
    }
    return not > 0 ? fillObject(labels.hubplans_added_some, {added: String(came), not: String(not)})
        : fillCount(labels, 'hubplans_added', came);
};

/** Why one was not added, as the list of the chosen says it. */
const REASONS: Record<Exclude<AddStatus, 'added'>, string> = {
    already: 'hubplans_add_already', hidden: 'hubplans_add_hidden', gone: 'hubplans_add_gone',
};

/**
 * Why one was not added.
 *
 * @param {object} labels The labels.
 * @param {string} status What became of it.
 * @returns {string} The words.
 */
export const reasonWords = (labels: Labels, status: Exclude<AddStatus, 'added'>): string => labels[REASONS[status]];

/**
 * A structure as the select names it: with its category, since two may have one name.
 *
 * @param {object} structure The structure.
 * @returns {string} The words.
 */
export const structureWords = ({name, place}: Structure): string => (place === '' ? name : `${name} · ${place}`);

/**
 * What the line over the buttons says: where they go, and in how many plans they are seen at once.
 *
 * @param {object} labels The labels.
 * @param {number} plans How many active plans the template has.
 * @returns {string} The words.
 */
export const effectWords = (labels: Labels, plans: number): string =>
    (plans > 0 ? fillCount(labels, 'hubplans_add_effect_plans', plans) : labels.hubplans_add_effect);

/**
 * What the button that adds says: how many, or that they are too many for one request.
 *
 * @param {object} labels The labels.
 * @param {number} count How many are picked.
 * @returns {string} The words.
 */
export const buttonWords = (labels: Labels, count: number): string => {
    if (count > MOST) {
        return fill(labels.hubplans_add_most, String(MOST));
    }
    return count > 0 ? fill(labels.hubplans_add_go, String(count)) : labels['core:add'];
};
