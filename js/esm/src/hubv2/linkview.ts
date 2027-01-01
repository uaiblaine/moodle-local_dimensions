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
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {InsightsIndex} from './insights';
import type {Rect} from './keynav';
import type {LinkFacts} from './linkmode';
import type {Pair} from './relationlines';
import {isWithin} from './tree';
import type {Tree} from './tree';

/** Where it stands: over the map, in a strip over both panes, or at the workspace's foot. */
export type CapsulePlace = 'map' | 'strip' | 'foot';

/** What the person has to know of the lines meanwhile. */
export type LinkNote = 'unread' | 'waits' | 'reading' | 'many' | 'board' | null;

/** Which panes are drawn, or are linked in. */
type Panes = {outline: boolean, map: boolean};

/**
 * What the mode asks of where the competencies are.
 *
 * @param {object} tree The tree.
 * @returns {object} Its two answers.
 */
export const placesIn = (tree: Tree): Pick<LinkFacts, 'parentOf' | 'inside'> => ({
    /**
     * The parent of a competency.
     *
     * @param {number} id The competency.
     * @returns {number|null} It, null for one the tree does not hold.
     */
    parentOf: (id) => tree.nodes[id]?.parentid ?? null,
    /**
     * Whether a competency is in the branch of another.
     *
     * @param {number} id The competency.
     * @param {number} above The other.
     * @returns {boolean} Whether it is.
     */
    inside: (id, above) => isWithin(tree, id, above),
});

/** What is drawn while a press links two: the place, what it takes of the page there, and in which panes a press is one. */
export type LinkView = {
    place: CapsulePlace | null,
    // How much of the map it covers under the headings; what the panes are lower for it, as a length; whether anything of the
    // workspace stays under the site's bar as the page scrolls.
    head: number,
    lower: string | undefined,
    stays: boolean,
    pressed: Panes,
};

/**
 * Where it stands, and what follows from that.
 *
 * @param {boolean} linking Whether a press links two.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {object} panes Which panes are drawn.
 * @param {number} room How tall it is over the map or over both panes, in pixels.
 * @returns {object} It.
 */
export const linkView = (linking: boolean, stacked: boolean, panes: Panes, room: number): LinkView => {
    if (!linking) {
        return {place: null, head: 0, lower: undefined, stays: stacked, pressed: {outline: false, map: false}};
    }
    const over = panes.outline ? 'strip' : 'map';
    const place = stacked || !panes.map ? 'foot' : over;
    return {
        place, head: place === 'map' ? room : 0, lower: place === 'strip' ? `${room}px` : undefined,
        stays: stacked || place === 'strip', pressed: {outline: panes.outline, map: panes.map},
    };
};

/** How far a card's sign in a simulation stands over the card (styles.css, -card-disc), in pixels. */
export const SIGN_STANDS = 9;

/**
 * A card's box with the room of what stands over its edge, which nothing is to lie on.
 *
 * @param {object} box The card.
 * @param {number} over How much stands over it, in pixels.
 * @returns {object} The box.
 */
export const withOver = (box: Rect, over: number): Rect =>
    (over === 0 ? box : {...box, y: box.y - over, height: box.height + over});

/**
 * What lies over the map once it is measured: under its headings, or on a narrow page at its foot.
 *
 * @param {object} view Where it stands.
 * @param {number} foot How much is covered at the workspace's foot, in pixels.
 * @param {boolean} simulating Whether it says that a press marks, and not that it links two.
 * @returns {string|null} It, null for nothing.
 */
export const liesOver = ({place, head, pressed}: LinkView, foot: number, simulating: boolean): 'marks' | 'pairs' | null => {
    const covered = place === 'foot' && pressed.map ? foot : head;
    if (covered <= 0) {
        return null;
    }
    return simulating ? 'marks' : 'pairs';
};

/**
 * Every relation the page has read.
 *
 * @param {object|null} index The structure's answer, null before there is one.
 * @returns {Array|null} The pairs, null while nobody read them.
 */
export const pairsRead = (index: InsightsIndex | null): Pair[] | null => index?.pairs ?? null;

/** What decides which note is shown. */
export type NoteFacts = {
    // Whether two are being related: of the relations there is nothing to know for anything else.
    relates: boolean,
    // How the reading of the structure's relations is, and whether there is an answer of an earlier one.
    status: 'idle' | 'loading' | 'ready' | 'failed',
    known: boolean,
    // Whether the page waits to be drawn again, and whether the map draws only some of the lines.
    waits: boolean,
    many: boolean,
    // Whether the map is a board, which never draws all of them; not when not said.
    board?: boolean,
};

/**
 * The one thing to know: what the person can do something about first.
 *
 * @param {object} facts What decides.
 * @returns {string|null} The note, null for none.
 */
export const linkNote = ({relates, status, known, waits, many, board = false}: NoteFacts): LinkNote => {
    if (relates && status === 'failed') {
        return 'unread';
    }
    if (waits) {
        return 'waits';
    }
    if (relates && !known) {
        return 'reading';
    }
    const some = board ? 'board' : 'many';
    return relates && many ? some : null;
};
