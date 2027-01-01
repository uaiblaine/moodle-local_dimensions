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
 * Where the map of a narrow workspace, or of a low window, opens: over one column, at a size that can be read. The whole tree would
 * be a third of its size there, or a fifth, and tell nobody where they are.
 *
 * The column is that of the current competency, or the first level while none is; the lines from its parents are seen before it.
 * Down, it begins at its top, under the headings and with the room of a toolbar over the first card, which a press may give one,
 * and goes on by the least that has the current card in sight with its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/openingview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {branchTarget, underLine} from './keynav';
import type {LinedMap, Rect, Viewport} from './keynav';
import {TOOLS_ZOOM} from './toolgroups';

/** The column a map opens on: the box of the highest of its cards, and of the current one when it is one of them. */
export type Opening = {top: Rect, current: Rect | null};

/** How far the column stands from the map's start, in pixels, where the width allows, and how far from its edges at the least. */
const START = 64;
const MARGIN = 16;

/** How far a card's toolbar rises over it, in pixels: a finger's. */
const TOOLBAR_RISES = 48;

/** The least height of a map, in pixels, that has room to spare for that while no card has one. */
const ROOMY = 320;

/**
 * Whether a map opens on a column, and not on the whole tree.
 *
 * @param {object} map Whether the workspace is narrow, whether the window is a low one (toolgroups.LOW_PAGE), as that of a phone
 *     lying down, and whether the structure has no competency, whose card has words under it.
 * @returns {boolean} Whether it does.
 */
export const opensOnColumn = ({stacked, low, empty}: {stacked: boolean, low: boolean, empty: boolean}): boolean =>
    stacked || low || empty;

/**
 * The column a map opens on.
 *
 * @param {object} boxes Where the cards are, by key.
 * @param {string} root The framework's key.
 * @param {string|null} key The current competency's, null for none.
 * @returns {object|null} The column, null while no card is drawn.
 */
export const openingColumn = (boxes: Record<string, Rect>, root: string, key: string | null): Opening | null => {
    const from = boxes[root];
    if (!from) {
        return null;
    }
    const all = Object.values(boxes);
    const current = key === null ? null : boxes[key] ?? null;
    // The first level's is the column nearest to the framework's, on either side; a framework with none is its own.
    const [nearest] = all.map(({x}) => x).filter((x) => x !== from.x).sort((a, b) => Math.abs(a - from.x) - Math.abs(b - from.x));
    const x = current?.x ?? nearest ?? from.x;
    return {top: all.filter((box) => box.x === x).reduce((high, box) => (box.y < high.y ? box : high)), current};
};

/**
 * The view over a column.
 *
 * @param {object} opening The column.
 * @param {object} map The map's size, what of it is seen, what stands on it, and where what has a line at its head ends.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {object} The view.
 */
export const openingView = ({top, current}: Opening, map: LinedMap, rtl: boolean): Viewport => {
    const {view, obstacles} = map;
    // Three decimals, and down, or a card as wide as the room would be found wider than it.
    const zoom = Math.max(TOOLS_ZOOM, Math.min(1, Math.floor((view.width - START - MARGIN) / top.width * 1000) / 1000));
    const width = top.width * zoom;
    const start = START + width + MARGIN <= view.width ? START : MARGIN;
    const opened = {
        x: Math.round((rtl ? view.width - start - width : start) - top.x * zoom),
        y: Math.round(underLine(map, MARGIN, top.height * zoom) + (view.height < ROOMY ? 0 : TOOLBAR_RISES) - top.y * zoom),
        zoom,
    };
    if (!current) {
        return opened;
    }
    /**
     * The view with the current card in sight, and some room over it. Down alone: across, the column stands where it is wanted.
     *
     * @param {number} rises The room, in pixels.
     * @returns {object} The view.
     */
    const seen = (rises: number): Viewport => {
        const over = rises / zoom;
        const box = {...current, y: current.y - over, height: current.height + over};
        const target = branchTarget(box, [], opened, view, obstacles, rtl);
        return target ? {...opened, y: Math.round(view.height / 2 - target.y * zoom)} : opened;
    };
    const roomy = seen(TOOLBAR_RISES);
    // On the lowest maps the card and its toolbar do not both fit over what stands at the foot: the card comes first. It is asked
    // for a pixel less all round, which the whole pixels of a view may take from it.
    const inner = {x: current.x + 1, y: current.y + 1, width: current.width - 2, height: current.height - 2};
    return branchTarget(inner, [], roomy, view, obstacles, rtl) ? seen(0) : roomy;
};
