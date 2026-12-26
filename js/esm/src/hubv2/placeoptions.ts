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
 * The positions "Move to…" offers under the parent that is chosen, for one competency or for several that land as a block.
 *
 * Up to a hundred siblings they are a list, each place named by the one it follows; above that a number, since a list of
 * hundreds is no way to choose. Both make the same kind of place a drag makes (movesteps.ts), so the dialogue reaches every
 * place a drag reaches. The position a person reads counts from 1, among the siblings without the ones that move.
 *
 * One opens on the place it has. Several open on the end, which is a choice of its own in their list (END), since it leaves those
 * that are under the parent already where they are.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/placeoptions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {among} from './blockplace';
import {AROUND, PAGE_MAX, atTheEnd} from './movesteps';
import type {PageAsk, Place} from './movesteps';

/** The most siblings, the ones that move left out, whose places are offered as a list. */
export const LIST_MAX = 100;

/** The number the end has in the list of several. */
export const END = 0;

/** A sibling as the choices need it. */
export type Sibling = {id: number, name: string};

/**
 * The children of the chosen parent as they were read, the ones that move among them when they are some: from the first one on,
 * with how many there are.
 */
export type Children = {items: Sibling[], total: number};

/** One place of the list: its number as it is read, and the sibling it follows, null for the start. */
export type PlaceOption = {number: number, follows: string | null, place: Place};

/** What the dialogue draws for the position. */
export type PositionControl =
    // The list needs these rows as well before it can name every place.
    | {kind: 'reading', page: PageAsk}
    | {kind: 'list', options: PlaceOption[], chosen: number}
    // A number from 1 to max; `chosen` is where it opens.
    | {kind: 'number', max: number, chosen: number}
    // The siblings cannot be read: the one choice is the end.
    | {kind: 'end', place: Place};

/**
 * The places of a list, one more than there are siblings.
 *
 * @param {number} parent The chosen parent.
 * @param {Array} others Every sibling but the ones that move, in order.
 * @returns {Array} The options, the start first.
 */
export const placeOptions = (parent: number, others: Sibling[]): PlaceOption[] =>
    Array.from({length: others.length + 1}, (none, position) => ({
        number: position + 1,
        follows: others[position - 1]?.name ?? null,
        place: {parent, position, after: others[position - 1]?.id ?? null, before: others[position]?.id ?? null},
    }));

/**
 * What to draw for the position under a parent. It opens on the place one competency has there, or on the end.
 *
 * @param {number} parent The chosen parent.
 * @param {object|null} children What was read of its children; null when they cannot be read.
 * @param {Array} ids The competencies that move.
 * @param {Array} own Where those of them that are under this parent stand, counted from 0, in order.
 * @returns {object} The control.
 */
export const positionControl = (parent: number, children: Children | null, ids: number[], own: number[]): PositionControl => {
    if (children === null) {
        return {kind: 'end', place: atTheEnd(parent)};
    }
    const several = ids.length > 1;
    const others = children.total - own.length;
    const chosen = several || own.length === 0 ? others + 1 : own[0] + 1;
    if (others > LIST_MAX) {
        return {kind: 'number', max: others + 1, chosen};
    }
    // A hundred siblings and the ones that move are more rows than an answer holds.
    const read = children.items.length;
    if (read < children.total) {
        return {kind: 'reading', page: {parent, from: read, count: Math.min(PAGE_MAX, children.total - read)}};
    }
    return {kind: 'list', options: placeOptions(parent, children.items.filter((item) => !ids.includes(item.id))),
        chosen: several ? END : chosen};
};

/**
 * The number typed, held to what there is.
 *
 * @param {string} typed What stands in the field.
 * @param {number} max The last position.
 * @returns {object} The number, null when it is none, and whether it had to be changed, which is said to the person.
 */
export const heldNumber = (typed: string, max: number): {number: number | null, corrected: boolean} => {
    const text = typed.trim();
    if (!/^[+-]?\d+$/.test(text)) {
        return {number: null, corrected: false};
    }
    const number = Math.min(max, Math.max(1, Number(text)));
    return {number, corrected: number !== Number(text)};
};

/**
 * The rows that hold both neighbours of a numbered place, to read when the tree does not hold them.
 *
 * @param {number} parent The chosen parent.
 * @param {number} number The position, from 1.
 * @param {Array} own Where those that move stand among the parent's children, in order.
 * @returns {object} The page.
 */
export const neighbourPage = (parent: number, number: number, own: number[]): PageAsk =>
    ({parent, from: Math.max(0, among(number - 1, own) - AROUND), count: 2 * AROUND + 2});

/**
 * The place of a number, with the neighbours when they were read, and without them when that failed: the number alone then
 * says where.
 *
 * @param {number} parent The chosen parent.
 * @param {number} number The position, from 1.
 * @param {number} max The last position.
 * @param {object|null} page The rows read around it and the index of the first, or null.
 * @param {Array} ids The competencies that move.
 * @param {Array} own Where those of them that are under the parent stand among its children, from 0, in order.
 * @returns {object} The place, and the name of the sibling it follows: null at the start, undefined while it is not known.
 */
export const numberedPlace = (
    parent: number,
    number: number,
    max: number,
    page: {from: number, items: Sibling[]} | null,
    ids: number[],
    own: number[],
): {place: Place, follows: string | null | undefined} => {
    const position = number - 1;
    /**
     * The sibling at a place counted without the ones that move.
     *
     * @param {number} place The place.
     * @returns {object|undefined} The sibling, when it was read.
     */
    const sibling = (place: number): Sibling | undefined => {
        const found = place < 0 ? undefined : page?.items[among(place, own) - page.from];
        return found && !ids.includes(found.id) ? found : undefined;
    };
    const after = sibling(position - 1);
    const before = sibling(position);
    return {
        place: {
            parent,
            position: number === max && !after ? 'last' : position,
            after: after?.id ?? null,
            before: before?.id ?? null,
        },
        follows: position === 0 ? null : after?.name,
    };
};
