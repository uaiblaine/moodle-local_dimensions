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
import type {Pair} from './relationlines';

/** Where it stands: over the map, in a strip over both panes, or at the workspace's foot. */
export type CapsulePlace = 'map' | 'strip' | 'foot';

/** What the person has to know of the lines meanwhile. */
export type LinkNote = 'unread' | 'waits' | 'reading' | 'many' | null;

/** Which panes are drawn, or are linked in. */
type Panes = {outline: boolean, map: boolean};

/**
 * Whether a press on an item means something else than selecting it.
 *
 * @param {number|null} moving The competency whose new parent is being picked, null for none.
 * @param {boolean} linking Whether a press links two.
 * @returns {boolean} Whether it does.
 */
export const isPressTaken = (moving: number | null, linking: boolean): boolean => moving !== null || linking;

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

/**
 * Every relation the page has read.
 *
 * @param {object|null} index The structure's answer, null before there is one.
 * @returns {Array|null} The pairs, null while nobody read them.
 */
export const pairsRead = (index: InsightsIndex | null): Pair[] | null => index?.pairs ?? null;

/** What decides which note is shown. */
export type NoteFacts = {
    // How the reading of the structure's relations is, and whether there is an answer of an earlier one.
    status: 'idle' | 'loading' | 'ready' | 'failed',
    known: boolean,
    // Whether the page waits to be drawn again, and whether the map draws only some of the lines.
    waits: boolean,
    many: boolean,
};

/**
 * The one thing to know: what the person can do something about first.
 *
 * @param {object} facts What decides.
 * @returns {string|null} The note, null for none.
 */
export const linkNote = ({status, known, waits, many}: NoteFacts): LinkNote => {
    if (status === 'failed') {
        return 'unread';
    }
    if (waits) {
        return 'waits';
    }
    if (!known) {
        return 'reading';
    }
    return many ? 'many' : null;
};
