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
 * What the structures' list holds: the rows read so far, each once, and the numbers that go with them.
 *
 * A row acted on is changed in place and stays, even one that the server would no longer list, until the next reading: what
 * undoes it is on it, and so is the focus. So the rows are not a prefix of the server's list, and the next page starts from
 * what the server would list of them. A total that is not the one expected says that somebody else changed the list
 * meanwhile: the rows are then read again from the first, since a page would pass over one or repeat it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/structurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {StructureItem, StructurePage} from './types';

/** How many structures one more press brings, and the most the service gives at once (list_frameworks::MAX_LIMIT). */
export const PAGE = 50;
export const PAGE_MOST = 100;

/** What was asked for: a text, with the hidden ones or without them, and the structure shown, which is listed either way. */
export type StructureQuery = {text: string, withhidden: boolean, currentid: number};

/** The list: what answers a question, as far as it was read. */
export type StructureList = {
    asked: StructureQuery,
    items: StructureItem[],
    // How many the server lists.
    total: number,
    // How many hidden ones the person manages here, and how many of those match the text, listed or not.
    hidden: number,
    hiddenmatching: number,
};

/**
 * Whether a list answers a question.
 *
 * @param {object|null} list The list, null before anything was read.
 * @param {object} asked The question.
 * @returns {boolean} Whether it does.
 */
export const answers = (list: StructureList | null, asked: StructureQuery): boolean => list !== null
    && list.asked.text === asked.text && list.asked.withhidden === asked.withhidden && list.asked.currentid === asked.currentid;

/**
 * The list a first page begins.
 *
 * @param {object} asked The question.
 * @param {object} page The answer.
 * @returns {object} The list.
 */
export const begin = (asked: StructureQuery, page: StructurePage): StructureList => ({...page, asked});

/**
 * Whether the server lists a structure as it is now.
 *
 * @param {object} asked The question.
 * @param {object} item The structure.
 * @returns {boolean} Whether it does.
 */
const isListed = (asked: StructureQuery, item: StructureItem): boolean =>
    item.visible || asked.withhidden || item.id === asked.currentid;

/**
 * Where the next page starts: after the rows the server would list.
 *
 * @param {object} list The list.
 * @returns {number} How many to pass over.
 */
export const nextFrom = (list: StructureList): number => list.items.filter((item) => isListed(list.asked, item)).length;

/**
 * How many more there are to read.
 *
 * @param {object} list The list.
 * @returns {number} How many, 0 for none.
 */
export const left = (list: StructureList): number => Math.max(0, list.total - nextFrom(list));

/**
 * How many rows there are in all, those not read yet and those kept that the server lists no more.
 *
 * @param {object} list The list.
 * @returns {number} How many.
 */
export const rowCount = (list: StructureList): number => list.items.length + left(list);

/**
 * The list with its next page.
 *
 * @param {object} list The list.
 * @param {object} page What was read from nextFrom() on.
 * @returns {object|null} The list; null when it is no longer the one the page belongs to, and is to be read again.
 */
export const grow = (list: StructureList, page: StructurePage): StructureList | null => {
    const known = new Set(list.items.map((item) => item.id));
    if (page.total !== list.total || page.items.length === 0 || page.items.some((item) => known.has(item.id))) {
        return null;
    }
    return {...list, ...page, items: [...list.items, ...page.items]};
};

/**
 * The list after a structure was hidden or shown: its row in place, and the numbers with it.
 *
 * @param {object} list The list.
 * @param {number} id The structure.
 * @param {boolean} visible Whether it is visible now.
 * @returns {object} The list, the same one when it says so already or has no such row.
 */
export const change = (list: StructureList, id: number, visible: boolean): StructureList => {
    const before = list.items.find((item) => item.id === id);
    if (!before || before.visible === visible) {
        return list;
    }
    const after = {...before, visible};
    const more = visible ? -1 : 1;
    return {
        ...list,
        items: list.items.map((item) => (item.id === id ? after : item)),
        total: list.total + Number(isListed(list.asked, after)) - Number(isListed(list.asked, before)),
        hidden: list.hidden + more,
        hiddenmatching: list.hiddenmatching + more,
    };
};

/**
 * How many hidden ones match the text and are not among the rows: what a person who looks for one is told of.
 *
 * @param {object} list The list.
 * @returns {number} How many; 0 when nothing is searched for, or the hidden ones are listed.
 */
export const unlistedMatches = (list: StructureList): number => (list.asked.text === '' || list.asked.withhidden ? 0
    : Math.max(0, list.hiddenmatching - list.items.filter((item) => !item.visible && item.canmanage).length));

/**
 * What an answer from the first row on says of the structure shown.
 *
 * @param {object} asked The question.
 * @param {object} page The answer.
 * @returns {object|string|null} The structure; 'gone' when nothing was searched for and it is not listed, which it always is;
 *     null when a text leaves it out, which says nothing.
 */
export const shownIn = (asked: StructureQuery, page: StructurePage): StructureItem | 'gone' | null =>
    page.items.find((item) => item.id === asked.currentid) ?? (asked.text === '' ? 'gone' : null);
