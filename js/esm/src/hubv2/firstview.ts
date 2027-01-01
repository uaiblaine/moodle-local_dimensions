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
 * Where a board opens. The whole of it, where that is large enough for its rows to be told apart; else over one domain, that of the
 * current competency, with its frame's top at the head of the map and "Fit everything" one press away.
 *
 * On a narrow workspace, and in a low window, it always opens over a domain: as wide as the map has it, and the edge of the next
 * one in sight.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/firstview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {BoardPlan} from './boardlayout';
import {wholeZoom} from './footroom';
import {competencyKey} from './graph';
import {branchTarget, roomTop} from './keynav';
import type {MapView, Rect, Viewport} from './keynav';
import type {LegendView} from './legendview';
import {ancestors} from './tree';
import type {Tree} from './tree';
import type {BoardReads} from './useboardreads';
import {HAIR} from './viewportfeed';

/** The least zoom at which a board opens whole, and the one at which it opens over a domain, or on a narrow map the least one. */
export const WHOLE_FROM = 0.55;
export const OVER_DOMAIN = 0.75;

/** How far a frame stands from the map's edge, on a narrow map and on a wide one, in pixels. */
const MARGIN = {narrow: 16, wide: 32};

/** How far it begins under the map's head, or what stands there. */
const HEAD = 12;

/** What of a board decides where it opens. */
export type BoardOpening = {
    boxes: Record<string, Rect>,
    // The frame of the current domain, or the first; null for a board with none.
    frame: Rect | null,
    // The current competency's box, null for the structure's card.
    current: Rect | null,
    narrow: boolean,
};

/**
 * What of a board decides where it opens, for the competency that is current.
 *
 * @param {object} plan The board.
 * @param {object} tree The tree.
 * @param {number|null} current The competency, null for the structure.
 * @param {boolean} narrow Whether the map is a narrow or a low one.
 * @returns {object} It.
 */
export const boardOpening = ({boxes, frames}: BoardPlan, tree: Tree, current: number | null, narrow: boolean): BoardOpening => {
    const above = current === null ? [] : [...ancestors(tree, current), current].map(competencyKey);
    return {
        boxes, narrow, frame: frames.find(({key}) => above.includes(key)) ?? frames[0] ?? null,
        current: current === null ? null : boxes[competencyKey(current)] ?? null,
    };
};

/** The map it opens on: what is seen of it, what stands on it, and how much of its foot and of its head is covered. */
export type BoardMap = {view: MapView, obstacles: Rect[], foot: number, head: number};

/**
 * Where a frame stands across the map: from its start as a narrow map has it, and in the middle of a wide one, but for a board
 * that would leave room at one side which it has cards for on the other.
 *
 * @param {object} frame The frame.
 * @param {Array} boxes All that is on the board.
 * @param {number} zoom The zoom.
 * @param {number} width The map's width.
 * @param {object} how Whether the map is narrow, and whether the page is written from right to left.
 * @returns {number} The view's place, in pixels.
 */
const across = (frame: Rect, boxes: Rect[], zoom: number, width: number, how: {narrow: boolean, rtl: boolean}): number => {
    const {narrow, rtl} = how;
    const margin = narrow ? MARGIN.narrow : MARGIN.wide;
    const [atleft, atright] = [margin - frame.x * zoom, width - margin - (frame.x + frame.width) * zoom];
    const start = rtl ? atright : atleft;
    if (narrow || frame.width * zoom > width - 2 * margin) {
        return start;
    }
    const middle = (width - frame.width * zoom) / 2 - frame.x * zoom;
    const least = width - margin - Math.max(...boxes.map((box) => box.x + box.width)) * zoom;
    const most = margin - Math.min(...boxes.map((box) => box.x)) * zoom;
    // One that is narrower than the map stands at its start.
    if (least > most) {
        return rtl ? least : most;
    }
    return Math.min(most, Math.max(least, middle));
};

/**
 * The view a board opens in.
 *
 * @param {object} board What of the board decides it.
 * @param {object} map The map.
 * @param {boolean} rtl Whether the page is written from right to left.
 * @returns {object|null} The view, null for that of the whole board.
 */
export const boardView = ({boxes, frame, current, narrow}: BoardOpening, map: BoardMap, rtl: boolean): Viewport | null => {
    const {view, obstacles, foot, head} = map;
    const all = Object.values(boxes);
    if (!frame || (!narrow && wholeZoom(all, {...view, foot, head, heads: false}) + HAIR >= WHOLE_FROM)) {
        return null;
    }
    const fills = Math.floor((view.width - 2 * MARGIN.narrow) / frame.width * 1000) / 1000;
    const zoom = narrow ? Math.min(1, Math.max(OVER_DOMAIN, fills)) : OVER_DOMAIN;
    const opened = {
        x: Math.round(across(frame, all, zoom, view.width, {narrow, rtl})),
        // Short of the structure's card, which stands over the first line of them.
        y: Math.round(roomTop(obstacles, view, HEAD) - frame.y * zoom), zoom,
    };
    const target = current && branchTarget(current, [], opened, view, obstacles, rtl);
    return target ? {x: Math.round(view.width / 2 - target.x * zoom), y: Math.round(view.height / 2 - target.y * zoom), zoom}
        : opened;
};

/**
 * Whether what a first view of the map is framed over is all there: the legend's answer, and what a board reads by itself.
 *
 * @param {object|null} legend The legend, null without a lens.
 * @param {object} reads How the board's reading is.
 * @returns {boolean} Whether it is.
 */
export const isAnswered = (legend: Pick<LegendView, 'status'> | null, {reading}: Pick<BoardReads, 'reading'>): boolean =>
    legend?.status !== 'reading' && !reading;

/** What frames a board needs of it (useframing.ts). */
export type BoardFraming = {
    // Where it opens, null for all of it.
    view: (map: BoardMap) => Viewport | null,
    // Whether that is a part of it for the room there is; and how many cards there are, more of which come while it is read.
    narrow: boolean,
    cards: number,
};

/**
 * A board as what frames the map takes it.
 *
 * @param {object|null} plan The board, null in Columns.
 * @param {object} facts The tree, the current competency, whether the workspace is narrow or the window low, and which way the page
 *     is written.
 * @returns {object|null} It, null in Columns.
 */
export const boardFraming = (plan: BoardPlan | null, facts: {tree: Tree, current: number | null, stacked: boolean, low: boolean,
    rtl: boolean}): BoardFraming | null => {
    const {tree, current, stacked, low, rtl} = facts;
    const narrow = stacked || low;
    return plan && {
        narrow, cards: Object.keys(plan.boxes).length,
        /**
         * Where it opens.
         *
         * @param {object} map The map.
         * @returns {object|null} The view, null for all of it.
         */
        view: (map) => boardView(boardOpening(plan, tree, current, narrow), map, rtl),
    };
};
