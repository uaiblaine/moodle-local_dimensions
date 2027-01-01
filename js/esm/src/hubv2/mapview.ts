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
 * What the map shows: how it is arranged, and from which competency down; which items that is; and where somebody is taken who is
 * led to one that has no card there.
 *
 * The map's list is its own and not what the tree has open. In Columns the two are the same. On the board every branch that was
 * read is drawn, whatever the tree beside has open, so nothing closes there and the tree is never opened for it. The map's walk,
 * its cards, its lines and its picking by area all read this list.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID, competencyKey, competencyOf} from './graph';
import {ROOT, visibleItems} from './tree';
import type {Tree, VisibleItem} from './tree';

/** The arrangements that are kept from one visit to the next (hub_map::ARRANGEMENTS). */
export const ARRANGEMENTS = ['columns', 'board'] as const;

/** One of the arrangements. */
export type Arrangement = typeof ARRANGEMENTS[number];

/**
 * Whether a value is an arrangement.
 *
 * @param {unknown} value The value.
 * @returns {boolean} Whether it is.
 */
export const isArrangement = (value: unknown): value is Arrangement => (ARRANGEMENTS as readonly unknown[]).includes(value);

/** What the map shows: how, and from which competency down, null for the whole structure. */
export type MapView = {arrangement: Arrangement, only: number | null};

/** The items of the map: the card they all hang from, and what is drawn under it, in the order of the walk. */
export type MapItems = {root: string, items: VisibleItem[]};

/**
 * The items the map shows.
 *
 * @param {object} tree The tree.
 * @param {object} view What the map shows.
 * @param {Set} lost The parents a page was lost of as the board was read, which the tree is not told of.
 * @returns {object} The items.
 */
export const mapItems = (tree: Tree, {arrangement, only}: MapView, lost?: ReadonlySet<number>): MapItems => ({
    root: only === null ? FRAMEWORK_ID : competencyKey(only),
    items: visibleItems(tree, {from: only ?? ROOT, ...arrangement === 'board' ? {all: true, lost} : {}}),
});

/**
 * Whether an item has a card where the map shows something.
 *
 * @param {object} items What it shows.
 * @param {number} id The competency, ROOT for the structure.
 * @returns {boolean} Whether it has.
 */
export const hasCard = ({root, items}: MapItems, id: number): boolean => (id === ROOT ? root === FRAMEWORK_ID
    : competencyOf(root) === id || items.some((item) => item.kind === 'competency' && item.id === id));

/** What gives way for a competency that has no card, one at a time and in this order: each takes away what it answers to. */
const WAYS_OUT: ((view: MapView) => MapView | null)[] = [
    /**
     * One branch alone, for the whole structure.
     *
     * @param {object} view What the map shows.
     * @returns {object|null} What it shows then, null where that is so already.
     */
    (view) => (view.only === null ? null : {...view, only: null}),
];

/**
 * What the map has to show for an item to have a card: what it shows, or the first that has it as one thing after another gives
 * way. It ends, since none of them comes back.
 *
 * @param {object} view What the map shows.
 * @param {Function} shows Whether the item has a card under a view.
 * @returns {object|null} The view, the same one where it has a card already; null when it has one under none.
 */
export const viewFor = (view: MapView, shows: (view: MapView) => boolean): MapView | null => {
    let now: MapView | null = view;
    while (now !== null && !shows(now)) {
        const from: MapView = now;
        now = WAYS_OUT.map((out) => out(from)).find((next) => next !== null) ?? null;
    }
    return now;
};
