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
 * What of the structure the board reads next.
 *
 * A board says which domain is thin, so it is read a level at a time and never half of one: a level is asked for when all of it
 * fits under the bound with what is read already, and not at all where it does not. How many children each has is known before
 * they are read, so nothing is asked to find out. What does not fit is read a branch at a time, by whoever asks for it on the
 * board.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardreads
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ROOT, ancestors, childrenOf, visibleItems} from './tree';
import type {Tree} from './tree';

/** A page of a parent's children: how many of them are before it. */
export type Page = {parent: number, from: number};

/** What is read next: the pages of one level, none where all is read or the next one does not fit, which `held` tells apart. */
export type BoardStep = {pages: Page[], held: boolean};

/** How many pages one request asks for. */
export const PAGES_A_REQUEST = 25;

/** A parent with children to read: its level, how many of them are read, and how many there are, null when nobody told. */
type Short = {id: number, depth: number, read: number, total: number | null};

/**
 * What is read next.
 *
 * @param {object} tree The tree.
 * @param {number} bound The most competencies the board reads by itself.
 * @param {number} pagesize How many a page has.
 * @param {Set} left The parents that are not asked for by itself: those a page was lost of, and those that never come whole.
 * @param {number} from The competency whose branch stands alone, which is all that is read then; ROOT for the whole structure.
 * @returns {object} The step.
 */
export const boardStep = (tree: Tree, bound: number, pagesize: number, left: ReadonlySet<number>, from: number = ROOT
): BoardStep => {
    if (from !== ROOT && !tree.nodes[from]?.haschildren) {
        return {pages: [], held: false};
    }
    const drawn = visibleItems(tree, {from, all: true}).flatMap((item) => (item.kind === 'competency' ? [item] : []));
    const above = from === ROOT ? 0 : ancestors(tree, from).length + 1;
    const parents = [{id: from, depth: above}, ...drawn.filter(({id}) => tree.nodes[id].haschildren)];
    const short = parents.filter(({id}) => !left.has(id)).map(({id, depth}): Short =>
        ({id, depth, read: tree.branches[id]?.ids.length ?? 0, total: childrenOf(tree, id)}))
        .filter(({id, read, total}) => tree.branches[id] === undefined || (total !== null && read < total));
    if (short.length === 0) {
        return {pages: [], held: false};
    }
    const next = Math.min(...short.map(({depth}) => depth));
    // Of one nobody told the number of, a page: it has some, or it would be no parent.
    const level = short.filter(({depth}) => depth === next).map((one) => ({...one, total: one.total || one.read + pagesize}));
    if (drawn.length + level.reduce((sum, {read, total}) => sum + total - read, 0) > bound) {
        return {pages: [], held: true};
    }
    return {
        pages: level.flatMap(({id, read, total}) => Array.from({length: Math.ceil((total - read) / pagesize)},
            (nothing, index) => ({parent: id, from: read + index * pagesize}))),
        held: false,
    };
};
