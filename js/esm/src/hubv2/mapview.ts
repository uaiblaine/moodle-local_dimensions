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
import {ROOT, ancestors, visibleItems} from './tree';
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

/** How a map can be drawn: as it is kept, or as the network of relations, which lasts for the visit. */
export type Drawn = Arrangement | 'network';

/**
 * What a map shows, by how it can be drawn: how, and from which competency down, null for the whole structure. Of a network that
 * has room for some of the related ones alone, `centre` is the one they are the nearest to.
 */
export type ViewOf<A extends Drawn> = {arrangement: A, only: number | null, centre?: number | null};

/** What the map shows. */
export type MapView = ViewOf<Drawn>;

/** The items of the map: the card they all hang from, and what is drawn under it, in the order of the walk. */
export type MapItems = {root: string, items: VisibleItem[]};

/**
 * The items the map shows in Columns and on the board: those of a network are networkview.ts's.
 *
 * @param {object} tree The tree.
 * @param {object} view What the map shows.
 * @param {Set} lost The parents a page was lost of as the board was read, which the tree is not told of.
 * @returns {object} The items.
 */
export const mapItems = (tree: Tree, {arrangement, only}: MapView, lost?: ReadonlySet<number>): MapItems => ({
    root: only === null ? FRAMEWORK_ID : competencyKey(only),
    items: visibleItems(tree, {
        from: only ?? ROOT, ...arrangement === 'board' ? {all: true, lost} : {},
        // A branch alone is open by itself, so what was lost of it has its place there too, whatever the tree has open.
        ...only !== null && arrangement !== 'board' && lost?.has(only) ? {lost: new Set([only])} : {},
    }),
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

/**
 * What keeps each view of the map apart from the others (useframing.ts, useview.ts): how it is arranged, and the branch that stands
 * alone. Whom a network is drawn round is no part of it: who is led to another card of it stays on the same map.
 *
 * @param {object} view What the map shows.
 * @returns {string} The shape.
 */
export const shapeOf = ({arrangement, only}: MapView): string => (only === null ? arrangement : `${arrangement}:${only}`);

/**
 * The level of the card the map hangs from: 0 for the structure's, 1 for a first-level competency's, where its branch stands alone.
 *
 * @param {object} tree The tree.
 * @param {number|null} only The competency, null for the whole structure.
 * @returns {number} The level.
 */
export const topLevel = (tree: Tree, only: number | null): number => (only === null ? 0 : ancestors(tree, only).length + 1);

/** What gave way for somebody, which they are told of. */
export type Why = 'branch' | 'network';

/** What decides what gives way. */
export type LedFacts<A extends Drawn> = {
    // The arrangement a network goes back to.
    kept: A,
    // Whether the one led to has a card under a view.
    shows: (view: ViewOf<A>) => boolean,
};

/** Where somebody is led: the view, and what gave way for it, in order; nothing where only another part of the network is drawn. */
export type Led<A extends Drawn> = {view: ViewOf<A>, why: Why[]};

/**
 * What the map has to show for an item to have a card: what it shows, or the nearest to it that has it. The network is drawn round
 * another competency; else a branch alone goes back to the whole structure; else a network to the arrangement there was before it,
 * with the branch still alone; else both. There is no other way, so it ends, and nothing gives way that did not have to.
 *
 * Whoever is led to a competency asks this before it is selected. A press on a row of the tree is not being led.
 *
 * @param {object} view What the map shows.
 * @param {number} target The competency, ROOT for the structure.
 * @param {object} facts What decides it.
 * @returns {object|null} The view, the same one where the item has a card already, and what gave way; null when it has one in none.
 */
export const viewFor = <A extends Drawn>(view: ViewOf<A>, target: number, {kept, shows}: LedFacts<A>): Led<A> | null => {
    const [network, alone] = [view.arrangement === 'network', view.only !== null];
    const round = network && view.centre !== undefined ? {...view, centre: target} : view;
    const ways: [boolean, Led<A>][] = [
        [true, {view, why: []}],
        [round !== view, {view: round, why: []}],
        [alone, {view: {...round, only: null}, why: ['branch']}],
        [network, {view: {arrangement: kept, only: view.only}, why: ['network']}],
        [network && alone, {view: {arrangement: kept, only: null}, why: ['branch', 'network']}],
    ];
    return ways.find(([there, led]) => there && shows(led.view))?.[1] ?? null;
};
