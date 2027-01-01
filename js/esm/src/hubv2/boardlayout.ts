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
 * The board: every domain a column of its own, in a frame, with all that is below it under its card as rows.
 *
 * Domains stand in one line up to eight, and in more of about three to one from there on, by their number alone, so that no branch
 * that is read sends one to another line. A domain of many rows flows in columns inside its frame, which then widens, and those
 * after it move aside; nothing else moves a domain. Where the structure has one domain the columns are its competencies, and its
 * own card stands beside the structure's; with nothing below those, they are the rows of its one frame.
 *
 * In a language written right to left all of it is mirrored about the structure's card, as the columns are (layout.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardlayout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Rect} from './keynav';
import {CARD, mirrorLayout} from './layout';

/**
 * The board's measures, in the map's pixels. A row is `row` tall, two lines of its name, and `indent` further in at each level but
 * no more than `deepest` times. `headgap` is the room between a domain's card and its rows, which its name has from far away
 * (styles.css). `flow` is how many rows a column of a frame has, `sub` how far the next one stands, and `least` the fewest where
 * one frame holds them all.
 */
export const BOARD = {
    column: 296, pad: 14, headgap: 32, row: 48, gap: 6, indent: 18, deepest: 4,
    lines: 60, sub: 244, flow: 25, least: 12, above: 108,
};

/** How many domains one line has at most before there are more lines. */
const ONE_LINE = 8;

/** An item of the board, in the order of the walk: its level, 1 for a domain, and whether it has children, read or not. */
export type BoardItem = {key: string, parent: string, kind: 'competency' | 'more', depth: number, haschildren: boolean};

/** The frame round a domain: its card's key, and its box. */
export type BoardFrame = {key: string} & Rect;

/** The board. */
export type BoardPlan = {
    boxes: Record<string, Rect>,
    frames: BoardFrame[],
    // The cards that head a frame, and the items that are rows; the others are cards with no frame.
    heads: ReadonlySet<string>,
    rows: ReadonlySet<string>,
    // The only domain, where the columns are its competencies; null elsewhere.
    onedomain: string | null,
};

/** The branch that stands alone: its own card, from which the board hangs then. */
export type BoardTop = Pick<BoardItem, 'key' | 'depth'>;

/** A column of the board: what heads it, whether that has a frame, and its rows. */
type Column = {head: BoardItem, framed: boolean, rows: BoardItem[]};

/**
 * The rows of a frame in its columns: after so many the next one begins, but never right after a row whose children would be its
 * first. That row goes with them.
 *
 * @param {Array} rows The rows.
 * @param {number} most How many a column has.
 * @returns {Array} The columns.
 */
const flowed = (rows: BoardItem[], most: number): BoardItem[][] => {
    const columns: BoardItem[][] = [];
    rows.forEach((row) => {
        const last = columns[columns.length - 1];
        if (last && last.length < most) {
            last.push(row);
            return;
        }
        // The parents that stand last, each over the one after it, go on with their children.
        let stays = last?.length ?? 0;
        for (let next = row; stays > 1 && last[stays - 1].depth < next.depth; stays--) {
            next = last[stays - 1];
        }
        columns.push([...last?.splice(stays) ?? [], row]);
    });
    return columns;
};

/**
 * The items as the columns they come to: one for each of a level, with all that follows it down to the next of them.
 *
 * @param {Array} items The items, in the order of the walk.
 * @param {string} parent What those that head a column hang from.
 * @returns {Array} The columns.
 */
const columnsUnder = (items: BoardItem[], parent: string): Column[] => {
    const columns: Column[] = [];
    items.forEach((item) => {
        if (item.parent === parent) {
            columns.push({head: item, framed: item.kind === 'competency', rows: []});
        } else {
            columns[columns.length - 1]?.rows.push(item);
        }
    });
    return columns;
};

/**
 * Lay the board. Where one branch stands alone its children head the columns, as the domains do; where none of them has any of its
 * own they are rows, in one frame that the branch's card heads.
 *
 * @param {string} root The key of the card all of it hangs from.
 * @param {Array} items The items, in the order of the walk.
 * @param {boolean} rtl Whether the page is written from right to left.
 * @param {object|null} top The branch that stands alone, null for the whole structure.
 * @returns {object} The board.
 */
export const boardLayout = (root: string, items: BoardItem[], rtl: boolean = false, top: BoardTop | null = null): BoardPlan => {
    const flat = top !== null && items.length > 0 && items.every((item) => item.parent === root && !item.haschildren);
    const domains: Column[] = flat
        ? [{head: {...top, parent: '', kind: 'competency', haschildren: true}, framed: true, rows: items}]
        : columnsUnder(items, root);
    const [first] = domains;
    // Told by what is known of its children before any of theirs is read, so that no level that comes lays it out in another way.
    const alone = domains.length === 1 && first.rows.length > 0;
    const parted = top === null && alone && first.rows.some((row) => row.parent === first.head.key && row.haschildren);
    const columns = parted ? columnsUnder(first.rows, first.head.key) : domains;

    const boxes: Record<string, Rect> = {[root]: {x: 0, y: -BOARD.above, ...CARD}};
    const frames: BoardFrame[] = [];
    const rows = new Set<string>();
    if (parted) {
        boxes[first.head.key] = {x: BOARD.column, y: -BOARD.above, ...CARD};
    }
    const perline = columns.length <= ONE_LINE ? columns.length : Math.ceil(Math.sqrt(3 * columns.length));
    let [x, y, tall] = [0, 0, 0];
    columns.forEach(({head, framed, rows: below}, index) => {
        if (index > 0 && index % perline === 0) {
            [x, y, tall] = [0, y + tall + BOARD.lines, 0];
        }
        const parts = flowed(below, alone && !parted ? Math.max(BOARD.least, Math.ceil(Math.sqrt(2 * below.length))) : BOARD.flow);
        const level = head.depth + 1;
        boxes[head.key] = {x, y, ...CARD};
        parts.forEach((part, across) => part.forEach((row, down) => {
            const inset = Math.min(row.depth - level, BOARD.deepest) * BOARD.indent;
            rows.add(row.key);
            boxes[row.key] = {
                x: x + across * BOARD.sub + inset, y: y + CARD.height + BOARD.headgap + down * (BOARD.row + BOARD.gap),
                width: CARD.width - inset, height: BOARD.row,
            };
        }));
        const longest = Math.max(0, ...parts.map((part) => part.length));
        const wide = CARD.width + Math.max(0, parts.length - 1) * BOARD.sub;
        const height = CARD.height + (longest > 0 ? BOARD.headgap + longest * (BOARD.row + BOARD.gap) - BOARD.gap : 0);
        if (framed) {
            frames.push({key: head.key, x: x - BOARD.pad, y: y - BOARD.pad, width: wide + 2 * BOARD.pad,
                height: height + 2 * BOARD.pad});
        }
        tall = Math.max(tall, height + 2 * BOARD.pad);
        x += wide + BOARD.column - CARD.width;
    });
    const mirrored = rtl ? mirrorLayout(Object.fromEntries(frames.map((frame) => [frame.key, frame]))) : null;
    return {
        boxes: rtl ? mirrorLayout(boxes) : boxes,
        frames: mirrored ? frames.map((frame) => ({...frame, x: mirrored[frame.key].x})) : frames,
        heads: new Set(frames.map(({key}) => key)), rows, onedomain: parted ? first.head.key : null,
    };
};
