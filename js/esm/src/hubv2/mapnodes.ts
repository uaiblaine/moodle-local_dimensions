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
 * The cards as React Flow takes them, from the graph's: once it measured one, or in a large map before that, with its size told. A
 * card is as large as its box, so that is what is told: the same card is another size as the map is arranged in another way, and
 * would have the old one until it is measured again.
 *
 * Of a large map the library makes only the cards in sight. One it has no measure of it makes all the same, to measure it: 2,000
 * cards that would each be there once. So each is told its size, which is its box's, and where its lines end, which is what the
 * library measures besides. Those that stay whatever is in sight (keepdrawn.ts) are said to be dragged: the library makes a card
 * that is, wherever it stands, and reads that in no other place the hub uses. It is a detail of the version that ships with the
 * plugin, which hub_workspace_contract_test.php looks for in its file. They are said to be on a small map as well: as one more
 * card makes it a large one the library chooses at once, by the cards it was told of before that.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapnodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodeHandle} from '../../vendor/xyflow/xyflow.js';
import type {CardStep} from './cardstep';
import {isNamedFar, withEnter} from './graph';
import type {CanvasNode} from './graph';
import {isMany} from './mapsize';

/** How deep what a card is made of is compared: the card, what it is drawn with, and what that holds. */
const DEEP = 4;

/**
 * Whether two values say the same.
 *
 * @param {unknown} one The one.
 * @param {unknown} other The other.
 * @param {number} deep How deep they are compared; what is further down has to be the very same.
 * @returns {boolean} Whether they do.
 */
const isAlike = (one: unknown, other: unknown, deep: number = DEEP): boolean => {
    if (Object.is(one, other)) {
        return true;
    }
    if (deep === 0 || typeof one !== 'object' || typeof other !== 'object' || one === null || other === null) {
        return false;
    }
    const [had, has] = [one as Record<string, unknown>, other as Record<string, unknown>];
    const keys = Object.keys(had);
    return keys.length === Object.keys(has).length && keys.every((key) => key in has && isAlike(had[key], has[key], deep - 1));
};

/**
 * The cards, each the very object it was where it says the same: the graph is built anew with every press, and a card that is
 * another object is drawn again, by this and by the library.
 *
 * @param {Array} nodes The cards.
 * @param {Array} before What they were.
 * @returns {Array} The cards; the same array where all of them are as they were.
 */
export const sameNodes = (nodes: CanvasNode[], before: CanvasNode[]): CanvasNode[] => {
    const had = new Map(before.map((node) => [node.id, node]));
    const now = nodes.map((node) => {
        const was = had.get(node.id);
        return was && isAlike(was, node) ? was : node;
    });
    return now.length === before.length && now.every((node, at) => node === before[at]) ? before : now;
};

/** The sizes the library measured, by key. */
export type Measured = Record<string, {width: number, height: number}>;

/** A card's connection point is a pixel wide and centred on its side (styles.css, react-flow__handle). */
const HANDLE = {size: 1, off: 0.5};

/**
 * Where a card's lines end: its parent's in the middle of the side the tree comes from, its children's in that of the other. What
 * stands in the place of children that are not read has none.
 *
 * @param {object} node The card.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {Array} The points.
 */
const handlesOf = ({width = 0, height = 0, data}: CanvasNode, rtl: boolean): NodeHandle[] => {
    const at = {y: height / 2 - HANDLE.off, width: HANDLE.size, height: HANDLE.size};
    const left = {...at, position: 'left' as const, x: 0 - HANDLE.off};
    const right = {...at, position: 'right' as const, x: width - HANDLE.off};
    const target = {...rtl ? right : left, type: 'target' as const};
    return data.kind === 'more' ? [target] : [target, {...rtl ? left : right, type: 'source'}];
};

/**
 * The cards with their sizes.
 *
 * @param {Array} nodes The graph's.
 * @param {object} measured The sizes the library measured.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {Array} The cards; one there is nothing to say of is the same object.
 */
export const sizedNodes = (nodes: CanvasNode[], measured: Measured, rtl: boolean): CanvasNode[] => (isMany(nodes.length)
    ? nodes.map((node) => ({...node, measured: {width: node.width, height: node.height}, handles: handlesOf(node, rtl)}))
    : nodes.map((node) => (measured[node.id] ? {...node, measured: {width: node.width ?? measured[node.id].width,
        height: node.height ?? measured[node.id].height}} : node)));

/** What the element round a card has where that is drawn larger than its box: the ring of the focus is the card's own then. */
const FAR = 'local-dimensions-hubv2-nodefar';

/**
 * The cards, those of the first level marked where the map is so far that they alone have a name (Nodes.tsx).
 *
 * @param {Array} nodes The cards.
 * @param {string} step What the zoom leaves of a card.
 * @returns {Array} The cards; the same array where none is.
 */
export const farNodes = (nodes: CanvasNode[], step: CardStep): CanvasNode[] => (step === 'blocks'
    ? nodes.map((node) => (isNamedFar(node.data) ? {...node, className: FAR} : node)) : nodes);

/** What tells one card from the rest. */
export type Told = {
    // The map's Tab stop; and whether it is told that the keyboard is on it.
    stop: string,
    standing: boolean,
    // The cards that stay in the page.
    kept: ReadonlySet<string>,
    // Those under a finger, with what each goes on showing until it is lifted.
    fingers: ReadonlyMap<string, CardStep>,
};

/**
 * The cards with the Tab stop on one of them, and those that stay marked. Only the few that change are other objects when one of
 * these does: the library draws those wrappers again, and no more.
 *
 * @param {Array} nodes The cards, sized.
 * @param {object} told What tells one from the rest.
 * @returns {Array} The cards.
 */
export const toldNodes = (nodes: CanvasNode[], {stop, standing, kept, fingers}: Told): CanvasNode[] => nodes.map((node) => {
    const held = fingers.get(node.id);
    const stays = kept.has(node.id) ? {...node, dragging: true, data: held ? {...node.data, held} : node.data} : node;
    return node.id === stop ? {
        ...withEnter(stays), domAttributes: {...stays.domAttributes, tabIndex: 0},
        data: standing ? {...stays.data, standing} : stays.data,
    } : stays;
});
