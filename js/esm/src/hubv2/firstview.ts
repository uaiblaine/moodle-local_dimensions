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
 * one in sight. Where the columns are one domain's competencies, its card, which heads them all, is in sight with the first.
 *
 * And where a map by columns stands that was not there as the page opened: by the same rule, over the current card. So does the
 * network of relations, each time it opens, from a lesser zoom, since its cards have their words there.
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
import {branchTarget, underLine} from './keynav';
import type {LinedMap, Rect, Viewport} from './keynav';
import type {LegendView} from './legendview';
import type {Pair} from './relationlines';
import {ancestors} from './tree';
import type {Tree} from './tree';
import type {BoardReads} from './useboardreads';
import {HAIR} from './viewportfeed';

/** The least zoom at which a board opens whole, and the one at which it opens over a domain, or on a narrow map the least one. */
export const WHOLE_FROM = 0.55;
export const OVER_DOMAIN = 0.75;

/** The least zoom at which a network opens whole. */
export const NETWORK_FROM = 0.5;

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
    // The card that heads all the columns and no frame holds: of the only domain, or of the branch that stands alone; null
    // elsewhere.
    lone: Rect | null,
    narrow: boolean,
};

/**
 * What of a board decides where it opens, for the competency that is current.
 *
 * @param {object} plan The board.
 * @param {object} tree The tree.
 * @param {number|null} current The competency, null for the structure.
 * @param {boolean} narrow Whether the map is a narrow or a low one.
 * @param {number|null} only The competency whose branch stands alone, null for the structure.
 * @returns {object} It.
 */
export const boardOpening = ({boxes, frames, onedomain}: BoardPlan, tree: Tree, current: number | null, narrow: boolean,
    only: number | null = null): BoardOpening => {
    const head = onedomain ?? (only === null ? null : competencyKey(only));
    const above = current === null ? [] : [...ancestors(tree, current), current].map(competencyKey);
    return {
        boxes, narrow, frame: frames.find(({key}) => above.includes(key)) ?? frames[0] ?? null,
        current: current === null ? null : boxes[competencyKey(current)] ?? null,
        lone: head === null ? null : boxes[head] ?? null,
    };
};

/**
 * The map it opens on: what is seen of it, what stands on it, and how much of its foot and of its head is covered; and how far down
 * what tells of one branch alone reaches there, 0 or nothing where nothing does.
 */
export type BoardMap = LinedMap & {foot: number, head: number};

/** What of a board has to be seen under what stands at the map's head: a card and two rows, in pixels. */
const LEAST_BOARD = 150;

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
 * What a board opens over: a frame, and with it the card that heads all the columns, which stands over them.
 *
 * @param {object} frame The frame.
 * @param {object|null} lone That card, null where each column is a domain.
 * @returns {object} The box.
 */
const withLone = (frame: Rect, lone: Rect | null): Rect => {
    if (!lone) {
        return frame;
    }
    const [x, y] = [Math.min(frame.x, lone.x), Math.min(frame.y, lone.y)];
    return {x, y, width: Math.max(frame.x + frame.width, lone.x + lone.width) - x, height: frame.y + frame.height - y};
};

/**
 * The view a board opens in.
 *
 * @param {object} board What of the board decides it.
 * @param {object} map The map.
 * @param {boolean} rtl Whether the page is written from right to left.
 * @returns {object|null} The view, null for that of the whole board.
 */
export const boardView = ({boxes, frame, current, narrow, lone}: BoardOpening, map: BoardMap, rtl: boolean
): Viewport | null => {
    const {view, obstacles, foot, head} = map;
    const all = Object.values(boxes);
    if (!frame || (!narrow && wholeZoom(all, {...view, foot, head, heads: false}) + HAIR >= WHOLE_FROM)) {
        return null;
    }
    /**
     * The zoom at which something is as wide as a narrow map.
     *
     * @param {object} box Its box.
     * @returns {number} The zoom, three decimals and down.
     */
    const filled = (box: Rect): number => Math.floor((view.width - 2 * MARGIN.narrow) / box.width * 1000) / 1000;
    const both = withLone(frame, lone);
    // On a narrow map the two are side by side as long as they can be told apart so; the column alone after that.
    const over = narrow && filled(both) < WHOLE_FROM ? frame : both;
    const least = over === frame ? OVER_DOMAIN : WHOLE_FROM;
    const zoom = narrow ? Math.min(1, Math.max(least, filled(over))) : OVER_DOMAIN;
    const opened = {
        x: Math.round(across(narrow ? over : frame, all, zoom, view.width, {narrow, rtl})),
        // Short of the structure's card, which stands over the first line of them; but for the only domain's, beside it.
        y: Math.round(underLine(map, HEAD, LEAST_BOARD) - both.y * zoom), zoom,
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
 * @param {boolean} waits Whether a network is being read.
 * @returns {boolean} Whether it is.
 */
export const isAnswered = (legend: Pick<LegendView, 'status'> | null, {reading}: Pick<BoardReads, 'reading'>,
    waits: boolean = false): boolean => legend?.status !== 'reading' && !reading && !waits;

/** The least room round the cards at the head and the foot of a map that is seen over one of them, in pixels. */
const ROUND = 16;

/**
 * The view of a map that comes later than the page did, by columns: whatever was opened meanwhile, on a board or in the tree, is
 * there. As a board opens: the whole where that can be read, else over the current card, with no room left at one side for which
 * there are cards on the other.
 *
 * @param {Array} boxes All that is on the map.
 * @param {object|null} current The current card's box, null while it is not drawn.
 * @param {object} map The map.
 * @param {boolean} rtl Whether the page is written from right to left.
 * @param {object} how From which zoom the whole can be read, and whether the map has headings.
 * @returns {object|null} The view, null for that of the whole map.
 */
export const lateView = (boxes: Rect[], current: Rect | null, map: BoardMap, rtl: boolean,
    {from, heads}: {from: number, heads: boolean} = {from: WHOLE_FROM, heads: true}): Viewport | null => {
    const {view, obstacles, foot, head} = map;
    if (!current || wholeZoom(boxes, {...view, foot, head, heads}) + HAIR >= from) {
        return null;
    }
    const zoom = OVER_DOMAIN;
    const roof = underLine(map, ROUND, current.height * zoom);
    const floor = Math.min(view.to ?? view.height, view.height - foot) - ROUND;
    const least = floor - Math.max(...boxes.map(({y, height}) => y + height)) * zoom;
    const most = roof - Math.min(...boxes.map(({y}) => y)) * zoom;
    const middle = (roof + floor - current.height * zoom) / 2 - current.y * zoom;
    const opened = {
        x: Math.round(across(current, boxes, zoom, view.width, {narrow: false, rtl})),
        y: Math.round(least > most ? most : Math.min(most, Math.max(least, middle))), zoom,
    };
    const target = branchTarget(current, [], opened, view, obstacles, rtl);
    return target ? {x: Math.round(view.width / 2 - target.x * zoom), y: Math.round(view.height / 2 - target.y * zoom), zoom}
        : opened;
};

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
 * @param {object} facts The tree, the current competency, the one whose branch stands alone, whether the workspace is narrow or the
 *     window low, and which way the page is written.
 * @returns {object|null} It, null in Columns.
 */
export const boardFraming = (plan: BoardPlan | null, facts: {tree: Tree, current: number | null, only?: number | null,
    stacked: boolean, low: boolean, rtl: boolean}): BoardFraming | null => {
    const {tree, current, only, stacked, low, rtl} = facts;
    const narrow = stacked || low;
    return plan && {
        narrow, cards: Object.keys(plan.boxes).length,
        /**
         * Where it opens.
         *
         * @param {object} map The map.
         * @returns {object|null} The view, null for all of it.
         */
        view: (map) => boardView(boardOpening(plan, tree, current, narrow, only), map, rtl),
    };
};

/**
 * Who of a network is related to most, from whom its group is laid out: that explains the picture where nobody is current.
 *
 * @param {Array} pairs The relations.
 * @returns {number|null} The competency, the first of several; null without any.
 */
export const mostRelated = (pairs: Pair[]): number | null => {
    const counts = new Map<number, number>();
    pairs.flat().forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
    return [...counts.keys()].reduce<number | null>((best, id) =>
        ((counts.get(id) ?? 0) > (best === null ? 0 : counts.get(best) ?? 0) ? id : best), null);
};

/**
 * A network of relations as what frames the map takes it.
 *
 * @param {boolean} on Whether the map is one.
 * @param {object} boxes Where its cards are.
 * @param {object} facts The current competency, whom the network is drawn round, its relations, whether the workspace is narrow or
 *     the window low, and which way the page is written.
 * @returns {object|null} It, null on another map.
 */
export const networkFraming = (on: boolean, boxes: Record<string, Rect>, facts: {current: number | null, centre?: number | null,
    pairs?: Pair[] | null, stacked: boolean, low: boolean, rtl: boolean}): BoardFraming | null => {
    const {current, centre = null, pairs, stacked, low, rtl} = facts;
    const over = [current, centre, mostRelated(pairs ?? [])]
        .map((id) => (id === null ? undefined : boxes[competencyKey(id)])).find((box) => box);
    const all = Object.values(boxes);
    return on ? {
        narrow: stacked || low, cards: all.length,
        /**
         * Where it opens: nowhere while it has no card, since what is framed then waits for the first of them.
         *
         * @param {object} map The map.
         * @returns {object|null} The view, null for all of it.
         */
        view: (map) => (all.length === 0 ? {x: 0, y: 0, zoom: 1} : lateView(all,
            over ?? all[0], map, rtl, {from: NETWORK_FROM, heads: false})),
    } : null;
};

/**
 * What frames a map that is not by columns.
 *
 * @param {object|null} plan The board, null for none.
 * @param {boolean} network Whether the map is a network.
 * @param {object} boxes Where its cards are.
 * @param {object} facts What decides where either opens.
 * @returns {object|null} It, null in Columns.
 */
export const apartFraming = (plan: BoardPlan | null, network: boolean, boxes: Record<string, Rect>,
    facts: Parameters<typeof boardFraming>[1] & {centre?: number | null, pairs?: Pair[] | null}): BoardFraming | null =>
    (network ? networkFraming(network, boxes, facts) : boardFraming(plan, facts));
