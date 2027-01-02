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
 * Where a dragged row would land, from the row and the part of it the pointer is on.
 *
 * A row's top is before it, its middle inside it, its bottom after it. Under the last row of an open
 * branch "after" can mean after that row or after any of its ancestors: the level starts at the row's own when the pointer
 * gets there and climbs one for each 16 pixels it then travels towards the start, wherever the row was taken hold of.
 *
 * A target is a place to ask for, never a promise: moves.ts reads the branch again before anything is sent.
 *
 * Pure: the caller measures the rows and mirrors the distances where the text runs from right to left.
 *
 * @module     local_dimensions/hubv2/droptarget
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {parentKey} from './graph';
import type {Place} from './movesteps';
import type {OutlineRow} from './outlinerows';
import {ROOT, ancestors, childrenOf, isWithin} from './tree';
import type {Tree} from './tree';

/** The part of a row, from its top, that is before it, and the part from which it is after it. */
const TOP_UNTIL = 0.3;
const BOTTOM_FROM = 0.7;

/** How far the pointer travels towards the start to climb one level, in pixels. */
export const CLIMB = 16;

/** How long the pointer rests on a closed branch, or on "load more", before it opens, in milliseconds. */
export const DWELL_MS = 600;

/** How near an edge of what scrolls the pointer makes it scroll, how far a step goes, and how often one is taken. */
export const EDGE_ZONE = 32;
export const EDGE_STEP = 10;
export const EDGE_EVERY = 30;

/** How long the pointer stays near an edge before the first step, in milliseconds. */
export const EDGE_WAIT = 250;

/** How far a pointer goes towards an edge before that means to scroll, in pixels: half a row. */
export const EDGE_PULL = 18;

/** The level of the framework's own children (outlinerows.ts). */
const FIRST_LEVEL = 2;

/**
 * What the pointer is on: a row by its index, how far down it (0 to 1), and how far the pointer has travelled towards the
 * start since it reached the row's bottom; the room under the last row; or nothing, outside the list.
 */
export type Pointed = {row: number, ratio: number, climb: number} | 'below' | null;

/** The row whose bottom the pointer is on, and where it got there, in pixels from the list's start edge. */
export type Gap = {row: number, inset: number} | null;

/**
 * Where a drop would land.
 *
 * A place has a line under a row at a level, or none when it is "inside, last"; the row of the parent that would receive it,
 * null when that is not drawn; and how many children the parent would have, null where nobody told of one whose branch is not read.
 */
export type Target =
    | {kind: 'place', place: Place, line: {row: number, level: number} | null, inside: number | null, total: number | null}
    // Inside itself.
    | {kind: 'refused'}
    // Where it already is.
    | {kind: 'same'}
    // Outside the tree.
    | {kind: 'none'};

/** The part of a row the pointer is on. */
type Zone = 'top' | 'middle' | 'bottom';

/**
 * The part of a row a ratio is in.
 *
 * @param {number} ratio How far down the row, 0 to 1.
 * @returns {string} The part.
 */
const zoneOf = (ratio: number): Zone => {
    if (ratio < TOP_UNTIL) {
        return 'top';
    }
    return ratio < BOTTOM_FROM ? 'middle' : 'bottom';
};

/**
 * Follow the pointer on a row: where it reached the row's bottom is kept while it stays there.
 *
 * @param {object|null} gap What was kept so far.
 * @param {number} row The row's index.
 * @param {number} ratio How far down the row, 0 to 1.
 * @param {number} inset How far from the list's start edge, in pixels.
 * @returns {object} What to keep, and what the pointer is on.
 */
export const pointAt = (gap: Gap, row: number, ratio: number, inset: number): {gap: Gap, pointed: Pointed} => {
    if (zoneOf(ratio) !== 'bottom') {
        return {gap: null, pointed: {row, ratio, climb: 0}};
    }
    const kept = gap && gap.row === row ? gap : {row, inset};
    return {gap: kept, pointed: {row, ratio, climb: kept.inset - inset}};
};

/** What a target is worked out from: the rows, the tree they were made from and the competency dragged. */
type Scene = {rows: OutlineRow[], tree: Tree, source: number};

/** Where a line is drawn: under a row, at a level. */
export type Line = {row: number, level: number};

/** What is drawn on the rows of a place: its line, and the parent that receives. */
export type Cue = {line: Line | null, inside: number | null};

/**
 * The last of some siblings, the competency dragged left out.
 *
 * @param {Array} ids The siblings.
 * @param {number} source The competency dragged.
 * @returns {number|null} The sibling, or null when there is none.
 */
const lastOf = (ids: number[], source: number): number | null => ids.filter((id) => id !== source).pop() ?? null;

/**
 * A place under a parent, or what is wrong with it.
 *
 * @param {object} scene The rows, the tree and the competency dragged.
 * @param {number} parent The parent.
 * @param {number|null|string} after The sibling it follows, null for the start, 'last' for the end.
 * @param {object|null} line Where the line is drawn.
 * @returns {object} The target.
 */
const under = ({rows, tree, source}: Scene, parent: number, after: number | null | 'last', line: Line | null): Target => {
    if (parent !== ROOT && isWithin(tree, parent, source)) {
        return {kind: 'refused'};
    }
    const branch = tree.branches[parent] ?? {ids: [], total: 0};
    const others = branch.ids.filter((id) => id !== source);
    const own = branch.ids.indexOf(source);
    const total = branch.total - (own < 0 ? 0 : 1);
    // Without one to follow it is the start: the source is not among the others.
    const position = after === 'last' ? total : others.indexOf(after ?? source) + 1;
    if (position === own) {
        return {kind: 'same'};
    }
    const inside = rows.findIndex((row) => row.key === parentKey(parent));
    // The source is drawn, so it is not among children that are not read.
    const known = tree.branches[parent] ? total : childrenOf(tree, parent);
    return {
        kind: 'place',
        place: after === 'last'
            ? {parent, position: after, after: others[total - 1] ?? null, before: null}
            : {parent, position, after, before: others[position] ?? null},
        line,
        inside: inside < 0 ? null : inside,
        total: known === null ? null : known + 1,
    };
};

/**
 * Where a drop on a competency's row would land.
 *
 * @param {object} scene The rows, the tree and the competency dragged.
 * @param {number} index The row's index.
 * @param {string} zone The part of it the pointer is on.
 * @param {number} climb How far the pointer went towards the start since it reached the row's bottom.
 * @returns {object} The target.
 */
const onCompetency = (scene: Scene, index: number, zone: Zone, climb: number): Target => {
    const {rows, tree, source} = scene;
    const {id, level} = rows[index];
    const lowest = rows[index + 1]?.level ?? FIRST_LEVEL;
    // Its children are drawn right under it.
    const isopen = lowest > level;
    if (id === source && (zone !== 'bottom' || isopen)) {
        return {kind: 'same'};
    }
    if (zone === 'middle') {
        return under(scene, id, 'last', null);
    }
    if (zone === 'top') {
        const parent = tree.nodes[id].parentid;
        const siblings = tree.branches[parent].ids;
        return under(scene, parent, lastOf(siblings.slice(0, siblings.indexOf(id)), source), {row: index - 1, level});
    }
    if (isopen) {
        return under(scene, id, null, {row: index, level: level + 1});
    }
    const reached = Math.min(level, Math.max(lowest, level - Math.floor(climb / CLIMB)));
    const after = [...ancestors(tree, id), id][reached - FIRST_LEVEL];
    return after === source ? {kind: 'same'} : under(scene, tree.nodes[after].parentid, after, {row: index, level: reached});
};

/**
 * Where a drop would land.
 *
 * @param {Array} rows The outline's rows, the framework's first.
 * @param {object} tree The tree they were made from.
 * @param {number} source The competency dragged.
 * @param {object|string|null} pointed What the pointer is on.
 * @returns {object} The target.
 */
export const dropTarget = (rows: OutlineRow[], tree: Tree, source: number, pointed: Pointed): Target => {
    const scene = {rows, tree, source};
    if (pointed === 'below') {
        return under(scene, ROOT, 'last', null);
    }
    const row = pointed && rows[pointed.row];
    if (!row) {
        return {kind: 'none'};
    }
    const zone = zoneOf(pointed.ratio);
    if (row.kind === 'competency') {
        return onCompetency(scene, pointed.row, zone, pointed.climb);
    }
    if (row.kind === 'more') {
        if (!tree.branches[row.id]) {
            // Nothing is known of what is there: its parent's own row takes a drop inside, at the end.
            return {kind: 'none'};
        }
        // After the last child loaded, which is a place in the middle of the branch.
        return under(scene, row.id, lastOf(tree.branches[row.id].ids, source), {row: pointed.row - 1, level: row.level});
    }
    return zone === 'bottom' ? under(scene, ROOT, null, {row: 0, level: FIRST_LEVEL}) : under(scene, ROOT, 'last', null);
};

/**
 * Where a drop would land in a list with no levels: the upper half of a row is before it, the lower after it, and the room under
 * the last one is the end.
 *
 * @param {Array} ids The rows.
 * @param {number} source The one dragged.
 * @param {object|string|null} pointed What the pointer is on.
 * @returns {object} The target, whose line is under the row of its index, -1 for over the first one.
 */
export const flatTarget = (ids: number[], source: number, pointed: Pointed): Target => {
    const own = ids.indexOf(source);
    if (pointed === null || own < 0) {
        return {kind: 'none'};
    }
    const slot = pointed === 'below' ? ids.length : pointed.row + (pointed.ratio < 0.5 ? 0 : 1);
    if (slot === own || slot === own + 1) {
        return {kind: 'same'};
    }
    const position = slot > own ? slot - 1 : slot;
    return {
        kind: 'place',
        place: {parent: ROOT, position, after: ids[slot - 1] ?? null, before: ids[slot] ?? null},
        line: {row: slot - 1, level: FIRST_LEVEL},
        inside: null,
        total: ids.length,
    };
};

/**
 * What is drawn on the rows of a place asked for, while it is waited for: the line and the tint its drop showed.
 *
 * @param {Array} rows The outline's rows.
 * @param {object} place The place.
 * @returns {object} The line, null for "inside, last" or where its row is not drawn, and the row that receives.
 */
export const cueOf = (rows: OutlineRow[], place: Place): Cue => {
    const inside = rows.findIndex((row) => row.key === parentKey(place.parent));
    const cue: Cue = {line: null, inside: inside < 0 ? null : inside};
    if (place.position === 'last' || inside < 0) {
        return cue;
    }
    const {level} = rows[inside];
    if (place.after === null) {
        return {...cue, line: {row: inside, level: level + 1}};
    }
    let row = rows.findIndex((other) => other.kind === 'competency' && other.id === place.after);
    if (row < 0) {
        return cue;
    }
    // Under what is drawn of the sibling's own branch.
    while (rows[row + 1]?.level > level + 1) {
        row++;
    }
    return {...cue, line: {row, level: level + 1}};
};

/**
 * What opens when the pointer rests where it is: a closed branch under its middle, or the next page under "load more".
 *
 * @param {Array} rows The outline's rows.
 * @param {object} tree The tree they were made from.
 * @param {number} source The competency dragged, which never opens, nor what is inside it.
 * @param {object|string|null} pointed What the pointer is on.
 * @returns {object|null} The branch to open or to go on with, by its parent, or null.
 */
export const opensOnRest = (
    rows: OutlineRow[],
    tree: Tree,
    source: number,
    pointed: Pointed,
): {kind: 'open' | 'more', parent: number} | null => {
    const row = pointed === null || pointed === 'below' ? undefined : rows[pointed.row];
    if (!row || pointed === null || pointed === 'below' || row.kind === 'framework' || isWithin(tree, row.id, source)) {
        return null;
    }
    if (row.kind === 'more') {
        return {kind: 'more', parent: row.id};
    }
    return row.expandable && !row.expanded && zoneOf(pointed.ratio) === 'middle' ? {kind: 'open', parent: row.id} : null;
};

/**
 * How far what scrolls goes at the next step while the pointer is near one of its edges, or past it.
 *
 * @param {number} y The pointer, on the same scale as the edges.
 * @param {number} top The top edge.
 * @param {number} bottom The bottom edge.
 * @returns {number} The step in pixels, negative towards the top, 0 away from both edges.
 */
export const edgeStep = (y: number, top: number, bottom: number): number => {
    const above = top + EDGE_ZONE - y;
    const below = y - (bottom - EDGE_ZONE);
    if (above <= 0 && below <= 0) {
        return 0;
    }
    return above > below ? -EDGE_STEP : EDGE_STEP;
};

/**
 * Whether a pointer near an edge means it to scroll. The first and the last row in sight reach into the edge's zone and out of
 * it, so a press on either does not, wherever on the row, nor a hand that trembles: it goes some way towards the edge first.
 *
 * @param {object} been The highest and the lowest the pointer was since the press, on the same scale as the edges.
 * @param {number} y The pointer.
 * @param {number} top The top edge.
 * @param {number} bottom The bottom edge.
 * @returns {boolean} Whether it does.
 */
export const meansEdge = (been: {high: number, low: number}, y: number, top: number, bottom: number): boolean => {
    const step = edgeStep(y, top, bottom);
    return step !== 0 && (step > 0 ? y - been.high : been.low - y) >= EDGE_PULL;
};
