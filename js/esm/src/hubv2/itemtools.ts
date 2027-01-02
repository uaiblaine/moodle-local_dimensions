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
 * What an item's own toolbar holds, and in which pane the selected item's is pinned (Toolbar.tsx draws it).
 *
 * Hovering a card or a row offers its first two actions and "More", the item's menu; on the selected item they
 * stay, and where there is width (a card, or a row when the tree has the whole workspace) two more join them and
 * the first takes its word. How much of that a row has room for beside its name is decided for each row
 * (outlinewidth.rowTools). On a narrow workspace a row has its first action and "More", the framework's the "+" it always has and
 * "More", and a card its first two, the first with its word. Every action passes through the registry's decision
 * (commands.actionState), so the toolbar offers nothing the menu refuses, a reader none of it, and none is drawn during a move,
 * while the bulk dock acts or while a press picks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/itemtools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {actionState, specOf} from './commands';
import type {ActionContext, ActionId, ActionView} from './commands';
import {drawnPane} from './focusreturn';
import type {Pane} from './focusreturn';
import type {RowTools} from './outlinewidth';

/** The actions of a competency's toolbar: always, and besides them on the selected one where there is width. */
const NODE_TOOLS: ActionId[] = ['edit', 'addchild'];
const NODE_EXTRAS: ActionId[] = ['links', 'rule'];

/** The framework's, on the root. */
const ROOT_TOOLS: ActionId[] = ['fwedit', 'addtop'];

/** Where and how an item is drawn. */
export type ToolbarAsk = {
    pane: Pane,
    selected: boolean,
    // Whether the pointer is on the item, and whether nothing hovers: a browser says so of what a finger pressed last all the same.
    hovered: boolean,
    touch?: boolean,
    // Whether its menu is open in this pane.
    open?: boolean,
    // The pane the selected item's toolbar is pinned in (toolbarHome).
    home: Pane | null,
    // How much of the toolbar the row has room for beside its name (outlinewidth.rowTools); a card has room for all.
    room?: RowTools,
};

/** An item's toolbar; "More" always follows the actions. */
export type ItemTools<A extends string = ActionId> = {
    actions: ActionView<A>[],
    // The one drawn as the primary button, with its word.
    primary: A | null,
    // Whether it stands in the place of the row's meta; the root row's own "+" stands beside it.
    replaces: boolean,
};

/**
 * The pane the selected item's toolbar is pinned in: the one where the pointer is on that item, else the one the
 * person last acted in, else the first drawn.
 *
 * @param {string|null} acted The pane last acted in.
 * @param {object|null} over The item under the pointer, or whose menu is open, and its pane.
 * @param {number} selected The selected item.
 * @param {object} panes Which panes are drawn.
 * @returns {string|null} The pane, or null when none is drawn.
 */
export const toolbarHome = (
    acted: Pane | null,
    over: {id: number, pane: Pane} | null,
    selected: number,
    panes: {outline: boolean, map: boolean},
): Pane | null => drawnPane(over && over.id === selected && panes[over.pane] ? over.pane : acted, panes);

/**
 * The actions a toolbar would hold, before the registry decides on each.
 *
 * @param {boolean} root Whether the item is the framework.
 * @param {boolean} shown Whether the item is hovered or pinned.
 * @param {boolean} wide Whether it is pinned where there is width.
 * @param {string} pane The pane.
 * @returns {Array} The actions.
 */
const wanted = (root: boolean, shown: boolean, wide: boolean, pane: Pane): ActionId[] => {
    if (root) {
        // The root's row always offers "+", as the way to add at the top level.
        const rest: ActionId[] = pane === 'outline' ? ['addtop'] : [];
        return shown ? ROOT_TOOLS : rest;
    }
    if (!shown) {
        return [];
    }
    return wide ? [...NODE_TOOLS, ...NODE_EXTRAS] : NODE_TOOLS;
};

/**
 * The action drawn as the primary button. A framework without competencies asks for its first one: on the map the
 * root's "+" is that button, and in the tree the empty state's own button is, so the toolbar has none.
 *
 * @param {Array} actions The toolbar's actions.
 * @param {object} context What the registry's decision reads.
 * @param {string} pane The pane.
 * @returns {string|null} The action.
 */
const primaryOf = (actions: ActionView[], context: ActionContext, pane: Pane): ActionId | null => {
    if (context.node === null && context.empty) {
        return pane === 'map' ? 'addtop' : null;
    }
    return actions[0].spec.id;
};

/**
 * Whether an item that is not selected has its toolbar for now: the pointer is on it, or its menu is open.
 *
 * @param {object} ask Where and how the item is drawn.
 * @returns {boolean} Whether it has.
 */
const isPointed = ({hovered, touch, open, selected}: ToolbarAsk): boolean => !selected && ((hovered && !touch) || open === true);

/**
 * An item's toolbar, or null when it has none now.
 *
 * The selected item is drawn in two panes and its toolbar in one: hovered in the other one, it moves there
 * (toolbarHome) and never shows twice.
 *
 * @param {object} context What the registry's decision reads, for the item; no node is the framework.
 * @param {object} ask Where and how the item is drawn.
 * @returns {object|null} The toolbar.
 */
export const itemTools = (context: ActionContext, ask: ToolbarAsk): ItemTools | null => {
    if ((context.picked ?? 0) > 0 || context.several || context.simulating) {
        return null;
    }
    const pinned = ask.selected && ask.home === ask.pane;
    const shown = pinned || isPointed(ask);
    const room = ask.room ?? 'all';
    const wide = pinned && room === 'all' && (ask.pane === 'map' || context.layout === 'outline');
    const root = context.node === null;
    const held = wanted(root, shown, wide && !context.stacked, ask.pane);
    const actions = (room === 'two' && !root ? held.slice(0, 1) : held)
        .map((id) => ({spec: specOf(id), state: actionState(id, context)}))
        .filter((view) => view.state !== 'hidden');
    if (actions.length === 0) {
        return null;
    }
    if (room === 'more' || (room === 'two' && root)) {
        // "More" alone, whose menu holds them all; the root's row keeps the "+" it always offers.
        return {actions: actions.filter((view) => view.spec.id === 'addtop'), primary: null, replaces: shown};
    }
    return {actions, primary: wide ? primaryOf(actions, context, ask.pane) : null, replaces: shown};
};

/**
 * A toolbar that shares a low window's one line with the map's own: its first two actions, or the first beside what opens the
 * item's children. The others are in its menu, as all of them are.
 *
 * @param {object} tools The toolbar.
 * @param {boolean} opens Whether what opens the children is in it.
 * @returns {object} The toolbar.
 */
export const fewTools = (tools: ItemTools, opens: boolean): ItemTools =>
    ({...tools, actions: tools.actions.slice(0, opens ? 1 : 2)});
