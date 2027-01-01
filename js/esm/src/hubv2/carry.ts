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
 * What the workspace keeps across a reload of its pane: the branches the viewer opened, the selection and the picks.
 *
 * An edit of the framework (its name, its taxonomies, its scale) and "Refresh" reload the Competencies tab's pane, so the bar,
 * the root node and every competency's taxonomy are the server's again; the workspace is mounted afresh. Before the reload the
 * workspace holds what the viewer had opened, and the new mount takes it back when it shows the same framework, opening the same
 * branches (as many children loaded as before), selecting the same item, picking the same ones, in closed branches too
 * (pickreturn.ts), with the map showing what it did, whatever is saved, and giving the focus back to the item acted on, which the
 * reload took away. Another framework takes nothing.
 *
 * Node-local by nature: it lives in this page's module, for one reload. The tree is pure (tree.ts), so Jest pins
 * what is held without a DOM, and that only a mount takes it with a component that is drawn again.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useState} from 'react';
import type {Pane} from './focusreturn';
import type {MapView} from './mapview';
import {keptOf} from './pickreturn';
import type {Kept} from './pickreturn';
import {ROOT, ancestors} from './tree';
import type {Tree} from './tree';

/** A competency and its ancestors, root first. */
export type Placed = {id: number, pathids: number[]};

/** What a reload keeps. */
export type Carry = {
    frameworkid: number,
    // The opened competencies, a parent before its children.
    expanded: Placed[],
    // How many children of each parent were loaded (ROOT for the top level).
    loaded: Record<number, number>,
    // The selected competency, or null for the framework.
    selected: Placed | null,
    // The pane whose root was acted on, or null when neither had the focus.
    pane: Pane | null,
    // The competencies picked for the dock.
    picked: Kept,
    // Whether a press picks.
    several: boolean,
    // What the map shows (mapview.ts); absent from a workspace that says nothing of it.
    view?: MapView,
    // The competency whose branch stands alone there, with its name, by which the map tells of it before it is read again; absent
    // for the whole structure.
    only?: Placed & {name: string},
};

/**
 * The competency whose branch stood alone on the map.
 *
 * @param {object|null} carry What was carried over, null for nothing.
 * @returns {object|null} It, with its name; null for none, and where the tree lacked it as the tab was drawn.
 */
export const carriedBranch = (carry: Carry | null): {id: number, name: string} | null => carry?.only
    ?? (carry?.view?.only ? {id: carry.view.only, name: ''} : null);

/** The one held, until the next mount takes it. */
let held: Carry | null = null;

/**
 * What a tree keeps across a reload.
 *
 * @param {number} frameworkid The framework shown.
 * @param {object} tree The tree.
 * @param {number|null} selected The selected competency, or null for the framework.
 * @param {string|null} pane The pane last acted in, or null.
 * @param {Array} picked The picked competencies.
 * @param {boolean} several Whether a press picks.
 * @param {object} view What the map shows.
 * @returns {object} The carry.
 */
export const carryOf = (
    frameworkid: number, tree: Tree, selected: number | null, pane: Pane | null = null, picked: number[] = [],
    several: boolean = false, view?: MapView,
): Carry => {
    const expanded = tree.expanded
        .filter((id) => tree.nodes[id] !== undefined)
        .map((id) => ({id, pathids: ancestors(tree, id)}))
        .sort((one, other) => one.pathids.length - other.pathids.length);
    const loaded: Record<number, number> = {};
    Object.entries(tree.branches).forEach(([parent, branch]) => {
        loaded[Number(parent)] = branch.ids.length;
    });
    const alone = view?.only ?? null;
    return {
        frameworkid,
        expanded,
        loaded,
        selected: selected !== null && selected !== ROOT && tree.nodes[selected]
            ? {id: selected, pathids: ancestors(tree, selected)}
            : null,
        pane,
        picked: keptOf(tree, picked),
        several,
        ...view ? {view} : {},
        ...alone !== null && tree.nodes[alone]
            ? {only: {id: alone, pathids: ancestors(tree, alone), name: tree.nodes[alone].shortname}} : {},
    };
};

/**
 * Whether a reload left the focus on nothing: on the page's body, or on an element around the workspace, where the tab
 * puts it. A person who has moved on meanwhile keeps the focus.
 *
 * @param {Element|null} active What has the focus.
 * @param {Element|null} workspace The workspace.
 * @returns {boolean} Whether the focus is free to be placed.
 */
export const focusIsFree = (active: Element | null, workspace: Element | null): boolean =>
    active === null || active === document.body || (active !== workspace && workspace !== null && active.contains(workspace));

/**
 * Hold what the next mount takes back.
 *
 * @param {object} carry The carry.
 * @returns {void}
 */
export const hold = (carry: Carry): void => {
    held = carry;
};

/**
 * Take what was held, once: only a mount of the same framework gets it, and nothing is held after.
 *
 * @param {number} frameworkid The framework the mount shows.
 * @returns {object|null} The carry, or null.
 */
export const take = (frameworkid: number): Carry | null => {
    const carry = held;
    held = null;
    return carry && carry.frameworkid === frameworkid ? carry : null;
};

/**
 * What was held, taken as the component mounts and at no other time. The workspace that is about to go is drawn once more
 * between hold() and the next mount, as its window closes: taking in an argument of useRef() or useState(), which is
 * worked out at every drawing, it would take what is not its own.
 *
 * @param {number} frameworkid The framework the mount shows.
 * @returns {object} A box with the carry, or with null; whoever has used the carry empties it.
 */
export const useCarried = (frameworkid: number): {current: Carry | null} => {
    const [box] = useState(() => ({current: take(frameworkid)}));
    return box;
};
