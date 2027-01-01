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
 * The outline's rows: one per stop of the keyboard walk (keynav.navOrder), with what the APG Tree View
 * pattern needs on each when the whole set is not in the DOM.
 *
 * The outline is a flat list of treeitems, each carrying aria-level, aria-setsize and aria-posinset,
 * rather than nested groups: the tree is lazy, so a parent's set is never whole in the DOM and the
 * three attributes are needed on every item anyway, and a flat list keeps the rows in exactly the
 * walk's order, one to one, which is what the shared key map moves through. The framework is the
 * root item at level 1; a competency's aria-level is its depth plus one, and the level its row says the one its column of the
 * map is headed with (Outline.tsx); a parent's set size is its total
 * from the server, not what is loaded. A "load more" item stands at the level of the children it
 * loads, after them, at the position the next child will take; so does the row of a branch that could not be read.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/outlinerows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID, competencyKey, moreKey, parentKey} from './graph';
import {indentOf} from './outlinewidth';
import {ROOT, childrenOf, isExpanded, visibleItems} from './tree';
import type {Tree} from './tree';
import type {StructureNode} from './types';

/** One row of the outline. */
export type OutlineRow = {
    key: string,
    kind: 'framework' | 'competency' | 'more',
    // The competency, ROOT for the framework, the parent for a "load more" row.
    id: number,
    // The parent row's key; null for the framework.
    parent: string | null,
    level: number,
    setsize: number,
    posinset: number,
    expandable: boolean,
    expanded: boolean,
    // The name type-ahead matches; empty for a "load more" row.
    name: string,
    // How many children a parent has (tree.childrenOf()); null for one that has none, or whose number nobody told.
    childcount: number | null,
    // How many children a "load more" row stands for; 0 on other rows, and on one of a branch nothing was read of.
    remaining: number,
    // Whether what a "load more" row stands for was lost, and the name of the parent it is under; false and empty on other rows.
    failed: boolean,
    of: string,
    node: StructureNode | null,
};

/**
 * The outline's rows, in the walk's order.
 *
 * @param {object} tree The tree.
 * @param {string} frameworkname The framework's name, the root row's.
 * @returns {Array} The rows.
 */
export const outlineRows = (tree: Tree, frameworkname: string): OutlineRow[] => {
    const rows: OutlineRow[] = [{
        key: FRAMEWORK_ID, kind: 'framework', id: ROOT, parent: null, level: 1, setsize: 1, posinset: 1, expandable: true,
        expanded: true, name: frameworkname, childcount: tree.branches[ROOT]?.total ?? 0, remaining: 0,
        failed: false, of: '', node: null,
    }];
    visibleItems(tree).forEach((item) => {
        const siblings = tree.branches[item.parent];
        const total = siblings ? siblings.total : 1;
        if (item.kind === 'more') {
            rows.push({
                key: moreKey(item.parent), kind: 'more', id: item.parent, parent: parentKey(item.parent), level: item.depth + 1,
                setsize: total, posinset: (siblings ? siblings.ids.length : 0) + 1, expandable: false, expanded: false, name: '',
                childcount: null, remaining: item.remaining, failed: item.failed,
                of: item.parent === ROOT ? frameworkname : tree.nodes[item.parent].shortname, node: null,
            });
            return;
        }
        const node = tree.nodes[item.id];
        rows.push({
            key: competencyKey(item.id), kind: 'competency', id: item.id, parent: parentKey(item.parent), level: item.depth + 1,
            setsize: total, posinset: (siblings ? siblings.ids.indexOf(item.id) : 0) + 1, expandable: node.haschildren,
            expanded: node.haschildren && isExpanded(tree, item.id), name: node.shortname,
            childcount: node.haschildren ? childrenOf(tree, item.id) : null, remaining: 0, failed: false, of: '', node,
        });
    });
    return rows;
};

/** The display options of the outline; each shows or leaves out one part of every row. */
export type OutlineDisplay = {idnumber: boolean, taxonomy: boolean, rule: boolean};

/** One of them. */
export type DisplayOption = keyof OutlineDisplay;

/** The options in the order of their menu, each with the member of the kept preference that holds it. */
export const DISPLAY_MEMBERS: Record<DisplayOption, 'id' | 'tax' | 'rule'> = {idnumber: 'id', taxonomy: 'tax', rule: 'rule'};

/**
 * The display options as the preference holds them; the rule is shown until it is turned off.
 *
 * @param {object} kept The preference's `structure` section.
 * @returns {object} The options.
 */
export const displayFrom = (kept: Record<string, unknown>): OutlineDisplay =>
    ({idnumber: !!kept.id, taxonomy: !!kept.tax, rule: kept.rule !== false});

/**
 * Where a row's parts start, for its `padding-inline-start`: one formula for the outline's rows, those of a branch being
 * loaded, the inline editor and the tree of the move dialogue.
 *
 * @param {number} level The row's level, the framework's being 1.
 * @param {boolean} narrow Whether the outline is a narrow one, whose levels are indented less.
 * @returns {string} The length.
 */
export const rowIndent = (level: number, narrow = false): string => `${0.25 + indentOf(level, narrow)}rem`;

/** One part of a row's quiet meta, at its end. */
export type MetaPart = {kind: 'count', value: number} | {kind: 'rule', label: string} | {kind: 'related', value: number};

/**
 * What a row shows at its end, the last to give way first: its count (the framework's competencies, a
 * parent's children), a rule's mark unless the display options leave it out, and its related competencies when they
 * are known and any. The count stands last on the row, so they are drawn in the other order (styles.css).
 *
 * Each part is short (a number, an icon, an icon and a number), and is drawn whole or not at all, before the name loses
 * anything; the rule's label and the words of each part are in the row's description, never only on screen.
 * A "load more" row carries none: it says what is left in its own name.
 *
 * @param {object} row The row.
 * @param {number} competencies The framework's competency count.
 * @param {number|null} related The row's related competencies, when known.
 * @param {boolean} rule Whether rules are shown.
 * @returns {Array} The parts.
 */
export const rowMeta = (row: OutlineRow, competencies: number, related: number | null, rule: boolean): MetaPart[] => {
    if (row.kind === 'more') {
        return [];
    }
    if (row.kind === 'framework') {
        return [{kind: 'count', value: competencies}];
    }
    const parts: MetaPart[] = [];
    if (row.childcount !== null) {
        parts.push({kind: 'count', value: row.childcount});
    }
    if (rule && row.node?.ruletype) {
        parts.push({kind: 'rule', label: row.node.rulelabel});
    }
    if (related !== null && related > 0) {
        parts.push({kind: 'related', value: related});
    }
    return parts;
};

/**
 * Where the outline's list must scroll to show a row whole, or null when it already does.
 *
 * Only the outline's own list scrolls, never the page: a selection made on the map must not move the
 * map out of view.
 *
 * @param {number} top The row's top, from the list's top, in pixels.
 * @param {number} height The row's height.
 * @param {number} scrolltop The list's scroll position.
 * @param {number} viewheight The list's visible height.
 * @returns {number|null} The new scroll position, or null.
 */
export const scrollToShow = (top: number, height: number, scrolltop: number, viewheight: number): number | null => {
    if (top < scrolltop) {
        return top;
    }
    if (top + height > scrolltop + viewheight) {
        return Math.max(0, top + height - viewheight);
    }
    return null;
};

/**
 * How far something must move up, or down when negative, to stand whole between two edges: by the least, and by its head when it
 * is taller than what is between them.
 *
 * @param {number} top Its top, in pixels.
 * @param {number} bottom Its bottom.
 * @param {number} from The upper edge.
 * @param {number} to The lower edge.
 * @returns {number} The move, 0 when it stands there.
 */
export const pageShift = (top: number, bottom: number, from: number, to: number): number => {
    if (top < from || bottom - top > to - from) {
        return top - from;
    }
    return Math.max(0, bottom - to);
};

/**
 * The row the inline editor of a new competency is drawn after: the parent's row for a new first
 * child, else the last row of the anchor's drawn subtree, so the editor stands right below the anchor
 * and its open branch. Null when the row it needs is not drawn.
 *
 * @param {Array} rows The outline's rows.
 * @param {string} parentkey The new competency's parent's key.
 * @param {string|null} afterkey The sibling it follows, or null for a first child.
 * @returns {string|null} The key of the row the editor follows.
 */
export const editorSlot = (rows: OutlineRow[], parentkey: string, afterkey: string | null): string | null => {
    const anchor = afterkey ?? parentkey;
    const index = rows.findIndex((row) => row.key === anchor);
    if (index < 0) {
        return null;
    }
    if (afterkey === null) {
        return anchor;
    }
    let last = index;
    while (last + 1 < rows.length && rows[last + 1].level > rows[index].level) {
        last++;
    }
    return rows[last].key;
};
