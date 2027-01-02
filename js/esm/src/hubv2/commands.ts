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
 * The workspace's one list of actions, and the one decision of when each is offered.
 *
 * Every action exists in three places, an item's toolbar (itemtools.ts), its menu and the command palette, and
 * all three render from ACTIONS through actionState(), so none of them can offer what another refuses.
 * The keyboard's shortcuts (shortcutAction) name the same ids and pass through the same decision. The
 * decision is a courtesy: every write goes through a core competency service that checks
 * moodle/competency:competencymanage in the competency's own context, whatever the client offered.
 *
 * The framework is the tree's root: its own actions have the `framework` scope and are offered on the root alone;
 * creating and importing a framework, which are not about the one shown, have the `structures` scope. Their forms
 * and services check the capability again, in the framework's context or in the context the tab lists.
 *
 * Pure: Jest pins the availability matrix and the key map without a DOM.
 *
 * @module     local_dimensions/hubv2/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {lensOffered} from './insights';
import type {Lens} from './insights';
import type {KeyPress} from './keynav';
import type {LinkKind} from './linkmode';
import type {Drawn} from './mapview';
import type {Layout} from './selection';
import {ROOT} from './tree';
import type {StructureItem, StructureNode, UsageLevel} from './types';

/** Every action of the workspace. */
export type ActionId =
    'edit' | 'rename' | 'addchild' | 'quicksibling' | 'quickchild'
    | 'moveto' | 'movepick' | 'moveup' | 'movedown'
    | 'rule' | 'links' | 'appearance' | 'relate' | 'lines'
    | 'onlybranch'
    | 'delete'
    | 'moveroot' | 'relatedone' | 'reparentdone'
    | 'undomove'
    | 'viewoutline' | 'viewmap' | 'viewboth' | 'expandview' | 'restoreview'
    | 'arrangecolumns' | 'arrangeboard' | 'arrangenetwork' | 'wholetree' | 'expandall' | 'collapseall'
    | 'addtop' | 'pickagain' | 'relatemode' | 'reparentmode' | 'summary' | 'refresh'
    | 'lensnone' | 'lensusage' | 'lensrules' | 'lensrelations' | 'simulate' | 'simulatedone'
    | 'check' | 'nextfinding' | 'prevfinding' | 'backfindings'
    | 'fwedit' | 'fwlevels' | 'fwscale' | 'fwhide' | 'fwshow' | 'fwduplicate' | 'fwexport' | 'fwdelete'
    | 'fwnew' | 'fwimport' | 'shortcuts'
    | 'bulkappearance' | 'bulkmove' | 'bulkdelete';

/**
 * Where an action applies: to one competency (its toolbar, its menu and the palette's first group), to
 * what a press links while it does (the capsule and the palette), to the workspace (the palette's
 * last group), to the framework on the root (its toolbar, its menu and the palette's first group), or to
 * the tab's structures as a whole (the foot of the structures' list and the palette's last group), or to the competencies
 * picked for the bulk dock (the dock alone).
 */
export type Scope = 'node' | 'link' | 'workspace' | 'framework' | 'structures' | 'bulk';

/** A key and its modifiers; mod is Ctrl, or Cmd on a Mac. */
export type Shortcut = {key: string, mod?: boolean, shift?: boolean, alt?: boolean};

/** One action: what it is called, how it is drawn, and its key. Another workspace's has names of its own. */
export type ActionSpec<A extends string = ActionId> = {
    id: A,
    scope: Scope,
    // The menu draws a separator between two groups.
    group: number,
    // A local_dimensions string key, or `component:key`.
    label: string,
    // A Font Awesome class, and whether it points to a side, which is the other one in a page written right to left.
    icon: string,
    turns?: boolean,
    shortcut?: Shortcut,
    danger?: boolean,
    // Only the outline has the inline editor (owner's decision H5).
    outlineonly?: boolean,
    // Offered where the map is drawn alone: picking the new parent, as "Move to"'s own "Pick on the map", and the relations' lines.
    maponly?: boolean,
    // It reads and changes nothing, so whoever may see the competency has it. A reader's items have no menu: the palette has it.
    looks?: boolean,
    // On a narrow workspace, which draws one view, it is offered in the outline too, and has the map drawn itself.
    drawsmap?: boolean,
    // Left out of the item's menu: its key, the palette or "Move to" reaches it.
    offmenu?: boolean,
    // Whether, once done, it can change what the framework's insights say (usage, rules, relations, findings):
    // the workspace reads them again then (insights.ts).
    changes?: boolean,
};

/** Whether an action is offered: not at all, shown but not now, or ready. */
export type ActionState = 'hidden' | 'disabled' | 'enabled';

/** What the decision reads. */
export type ActionContext = {
    // The competency acted on, or null for the framework.
    node: StructureNode | null,
    // Whether the viewer manages competencies in the framework's context (adding at the top level).
    frameworkcanmanage: boolean,
    // What a press links, with the one chosen, null while nobody is (uselinkmode.ts); null while a press selects.
    linking: {kind: LinkKind, first: StructureNode | null} | null,
    // Whether the competency is the first, or the last, of its siblings (the last only when all are loaded).
    first: boolean,
    last: boolean,
    layout: Layout,
    // Whether the workspace covers the page, and whether it is too narrow for its panes side by side; neither when not said.
    expanded?: boolean,
    stacked?: boolean,
    // Whether the framework holds no competency, and whether "Expand all" is running.
    empty: boolean,
    expanding: boolean,
    // Whether the framework is visible (Hide or Show is offered); visible when not said.
    frameworkvisible?: boolean,
    // Whether the framework is another than the one shown: a row of the structures' list. It has no tree here to add to.
    elsewhere?: boolean,
    // Whether the viewer may create or import a framework in the tab's context.
    cancreate?: boolean,
    // How the map is arranged; in Columns when not said. And the competency whose branch stands alone there, null, or not said,
    // for the whole structure.
    arrangement?: Drawn,
    only?: number | null,
    // Whether a press marks in a simulation (simmode.ts); it does not when not said. And how many rules the insights tell, null or
    // not said before they are read.
    simulating?: boolean,
    rules?: number | null,
    // The lens shown; none when not said.
    lens?: Lens,
    // How much usage the insights tell the viewer, null before they are read.
    usagelevel?: UsageLevel | null,
    // How many findings the checker has, null before the insights are read.
    findings?: number | null,
    // Whether the checker is open, or can be gone back to; it is neither when not said.
    checking?: boolean,
    // How many competencies are picked for the bulk dock, and how many the last set let go of had; none when not said.
    picked?: number,
    lastpicked?: number,
    // Whether a press picks (usebulk.ts); it does not when not said.
    several?: boolean,
    // Whether an appearance or a deletion of the dock's is being written; it is not when not said.
    running?: boolean,
    // How many competencies the one acted on is related to, null or not said before that is read.
    relations?: number | null,
    // Whether the last thing done, a move or a relation, can be undone now (undo.ts).
    undoable?: boolean,
};

/**
 * What the decision reads for a structure of the list: the right and the visibility are that one's own, never those of the
 * one shown.
 *
 * @param {object} context What it reads for the one shown, with no competency.
 * @param {object} item The structure.
 * @param {number} shownid The one shown.
 * @returns {object} What it reads.
 */
export const contextOf = (context: ActionContext, item: StructureItem, shownid: number): ActionContext => ({
    ...context, node: null, frameworkcanmanage: item.canmanage, frameworkvisible: item.visible, elsewhere: item.id !== shownid,
});

/** Every action, in the menu's order. */
export const ACTIONS: ActionSpec[] = [
    {id: 'edit', scope: 'node', group: 1, label: 'hubv2_edit', icon: 'fa-pen', shortcut: {key: 'Enter', alt: true},
        changes: true},
    {id: 'rename', scope: 'node', group: 1, label: 'hubv2_cmd_rename', icon: 'fa-i-cursor', shortcut: {key: 'F2'},
        outlineonly: true},
    {id: 'addchild', scope: 'node', group: 1, label: 'managecompetencies_addchild', icon: 'fa-plus', changes: true},
    {id: 'quicksibling', scope: 'node', group: 1, label: 'hubv2_cmd_quicksibling', icon: 'fa-turn-down', turns: true,
        shortcut: {key: 'Enter', mod: true}, outlineonly: true, changes: true},
    {id: 'quickchild', scope: 'node', group: 1, label: 'hubv2_cmd_quickchild', icon: 'fa-indent', turns: true,
        shortcut: {key: 'Enter', mod: true, shift: true}, outlineonly: true, offmenu: true, changes: true},
    {id: 'moveto', scope: 'node', group: 2, label: 'hubv2_cmd_moveto', icon: 'fa-folder-tree', changes: true},
    {id: 'movepick', scope: 'node', group: 2, label: 'hubv2_cmd_movepick', icon: 'fa-arrows-up-down-left-right',
        maponly: true, offmenu: true, changes: true},
    {id: 'moveup', scope: 'node', group: 2, label: 'hubv2_moveup', icon: 'fa-arrow-up', shortcut: {key: 'ArrowUp', alt: true}},
    {id: 'movedown', scope: 'node', group: 2, label: 'hubv2_movedown', icon: 'fa-arrow-down',
        shortcut: {key: 'ArrowDown', alt: true}},
    {id: 'rule', scope: 'node', group: 3, label: 'hubv2_cmd_rule', icon: 'fa-diagram-project', changes: true},
    {id: 'links', scope: 'node', group: 3, label: 'hubv2_cmd_links', icon: 'fa-link', changes: true},
    {id: 'appearance', scope: 'node', group: 3, label: 'hubv2_bulk_appearance', icon: 'fa-palette', changes: true},
    {id: 'relate', scope: 'node', group: 3, label: 'hubv2_cmd_relate', icon: 'fa-share-nodes'},
    {id: 'lines', scope: 'node', group: 3, label: 'hubv2_cmd_lines', icon: 'fa-bezier-curve', maponly: true, looks: true,
        drawsmap: true},
    {id: 'onlybranch', scope: 'node', group: 4, label: 'hubv2_cmd_onlybranch', icon: 'fa-code-branch', maponly: true, looks: true,
        drawsmap: true},
    {id: 'delete', scope: 'node', group: 5, label: 'hubv2_delete', icon: 'fa-trash', shortcut: {key: 'Delete'}, danger: true,
        changes: true},
    {id: 'fwedit', scope: 'framework', group: 1, label: 'central_frameworks_edit', icon: 'fa-pen'},
    {id: 'fwlevels', scope: 'framework', group: 1, label: 'hubv2_column_edit', icon: 'fa-i-cursor'},
    {id: 'fwscale', scope: 'framework', group: 1, label: 'central_frameworks_configurescale', icon: 'fa-scale-balanced'},
    {id: 'fwhide', scope: 'framework', group: 2, label: 'hubv2_fw_hide', icon: 'fa-eye-slash'},
    {id: 'fwshow', scope: 'framework', group: 2, label: 'hubv2_fw_show', icon: 'fa-eye'},
    {id: 'fwduplicate', scope: 'framework', group: 2, label: 'central_frameworks_duplicate', icon: 'fa-copy'},
    {id: 'fwexport', scope: 'framework', group: 2, label: 'hubv2_fw_export', icon: 'fa-download'},
    {id: 'fwdelete', scope: 'framework', group: 3, label: 'hubv2_fw_delete', icon: 'fa-trash', danger: true},
    {id: 'moveroot', scope: 'link', group: 1, label: 'hubv2_moveroot', icon: 'fa-turn-up', turns: true, changes: true},
    {id: 'relatedone', scope: 'link', group: 1, label: 'hubv2_cmd_relatedone', icon: 'fa-xmark'},
    {id: 'reparentdone', scope: 'link', group: 1, label: 'hubv2_reparent_done', icon: 'fa-xmark'},
    {id: 'undomove', scope: 'workspace', group: 0, label: 'hubv2_cmd_undomove', icon: 'fa-rotate-left',
        shortcut: {key: 'Z', mod: true}},
    {id: 'viewoutline', scope: 'workspace', group: 1, label: 'hubv2_cmd_viewoutline', icon: 'fa-list'},
    {id: 'viewmap', scope: 'workspace', group: 1, label: 'hubv2_cmd_viewmap', icon: 'fa-sitemap'},
    {id: 'viewboth', scope: 'workspace', group: 1, label: 'hubv2_cmd_viewboth', icon: 'fa-table-columns'},
    {id: 'expandview', scope: 'workspace', group: 1, label: 'hubv2_expandview', icon: 'fa-expand'},
    {id: 'restoreview', scope: 'workspace', group: 1, label: 'hubv2_restoreview', icon: 'fa-compress'},
    {id: 'arrangecolumns', scope: 'workspace', group: 2, label: 'hubv2_cmd_arrangecolumns', icon: 'fa-bars-staggered',
        turns: true},
    {id: 'arrangeboard', scope: 'workspace', group: 2, label: 'hubv2_cmd_arrangeboard', icon: 'fa-table'},
    {id: 'arrangenetwork', scope: 'workspace', group: 2, label: 'hubv2_cmd_arrangenetwork', icon: 'fa-circle-nodes'},
    {id: 'wholetree', scope: 'workspace', group: 2, label: 'hubv2_cmd_wholetree', icon: 'fa-sitemap'},
    {id: 'expandall', scope: 'workspace', group: 2, label: 'managecompetencies_expandall', icon: 'fa-angles-down'},
    {id: 'collapseall', scope: 'workspace', group: 2, label: 'managecompetencies_collapseall', icon: 'fa-angles-up'},
    {id: 'addtop', scope: 'workspace', group: 3, label: 'managecompetencies_addcompetency', icon: 'fa-plus', changes: true},
    {id: 'pickagain', scope: 'workspace', group: 3, label: 'hubv2_cmd_pickagain', icon: 'fa-square-check'},
    {id: 'relatemode', scope: 'workspace', group: 3, label: 'hubv2_relate', icon: 'fa-share-nodes'},
    {id: 'reparentmode', scope: 'workspace', group: 3, label: 'hubv2_reparent', icon: 'fa-sitemap'},
    {id: 'summary', scope: 'workspace', group: 3, label: 'hubv2_cmd_summary', icon: 'fa-chart-simple'},
    {id: 'refresh', scope: 'workspace', group: 3, label: 'core:refresh', icon: 'fa-rotate'},
    {id: 'lensnone', scope: 'workspace', group: 4, label: 'hubv2_cmd_lensnone', icon: 'fa-eye-slash'},
    {id: 'lensusage', scope: 'workspace', group: 4, label: 'hubv2_cmd_lensusage', icon: 'fa-chart-column'},
    {id: 'lensrules', scope: 'workspace', group: 4, label: 'hubv2_cmd_lensrules', icon: 'fa-diagram-project'},
    {id: 'lensrelations', scope: 'workspace', group: 4, label: 'hubv2_cmd_lensrelations', icon: 'fa-share-nodes'},
    {id: 'simulate', scope: 'workspace', group: 4, label: 'hubv2_sim', icon: 'fa-flask', looks: true},
    {id: 'simulatedone', scope: 'workspace', group: 4, label: 'hubv2_sim_leave', icon: 'fa-xmark', looks: true},
    {id: 'check', scope: 'workspace', group: 5, label: 'hubv2_cmd_check', icon: 'fa-list-check'},
    {id: 'nextfinding', scope: 'workspace', group: 5, label: 'hubv2_cmd_nextfinding', icon: 'fa-arrow-down',
        shortcut: {key: 'F8'}},
    {id: 'prevfinding', scope: 'workspace', group: 5, label: 'hubv2_cmd_prevfinding', icon: 'fa-arrow-up',
        shortcut: {key: 'F8', shift: true}},
    {id: 'backfindings', scope: 'workspace', group: 5, label: 'hubv2_cmd_backfindings', icon: 'fa-arrow-left',
        turns: true},
    {id: 'shortcuts', scope: 'workspace', group: 6, label: 'hubv2_keys', icon: 'fa-regular fa-circle-question',
        shortcut: {key: '?'}},
    {id: 'fwnew', scope: 'structures', group: 1, label: 'central_frameworks_new', icon: 'fa-plus'},
    {id: 'fwimport', scope: 'structures', group: 1, label: 'central_frameworks_import_title', icon: 'fa-upload'},
    {id: 'bulkappearance', scope: 'bulk', group: 1, label: 'hubv2_bulk_appearance', icon: 'fa-palette', changes: true},
    {id: 'bulkmove', scope: 'bulk', group: 1, label: 'hubv2_bulk_move', icon: 'fa-folder-tree', changes: true},
    {id: 'bulkdelete', scope: 'bulk', group: 2, label: 'hubv2_bulk_delete', icon: 'fa-trash', danger: true, changes: true},
];

/**
 * The classes an action's icon is drawn with.
 *
 * @param {object} action The action, or what stands for it in a menu or in the palette.
 * @returns {string} The classes.
 */
export const iconClass = ({icon, turns}: {icon?: string, turns?: boolean}): string =>
    `fa ${icon ?? 'fa-circle'}${turns ? ' local-dimensions-hubv2-chevron' : ''}`;

/** The views the palette switches to, by action. */
export const VIEW_ACTIONS: Partial<Record<ActionId, Layout>> = {viewoutline: 'outline', viewmap: 'map', viewboth: 'both'};

/** The lenses the palette switches to, by action. */
export const LENS_ACTIONS: Partial<Record<ActionId, Lens>> = {
    lensnone: 'none', lensusage: 'usage', lensrules: 'rules', lensrelations: 'relations',
};

/**
 * The action that turns a lens on.
 *
 * @param {string} lens The lens.
 * @returns {string} The action.
 */
export const lensAction = (lens: Lens): ActionId =>
    (Object.keys(LENS_ACTIONS) as ActionId[]).find((id) => LENS_ACTIONS[id] === lens) as ActionId;

/** The ways the map is arranged in, by the action that arranges it so. */
export const ARRANGE_ACTIONS = {arrangecolumns: 'columns', arrangeboard: 'board', arrangenetwork: 'network'} as const satisfies
    Partial<Record<ActionId, Drawn>>;

/** One of those actions. */
export type ArrangeAction = keyof typeof ARRANGE_ACTIONS;

/**
 * The way an action arranges the map in.
 *
 * @param {string} id The action.
 * @returns {string|undefined} The arrangement, undefined for an action that does something else.
 */
export const arrangementOf = (id: ActionId): Drawn | undefined =>
    (ARRANGE_ACTIONS as Partial<Record<ActionId, Drawn>>)[id];

/**
 * The action that arranges the map in a way.
 *
 * @param {string} arrangement The arrangement.
 * @returns {string} The action.
 */
export const arrangeAction = (arrangement: Drawn): ArrangeAction =>
    (Object.keys(ARRANGE_ACTIONS) as ArrangeAction[]).find((id) => ARRANGE_ACTIONS[id] === arrangement) as ArrangeAction;

/**
 * An action's specification.
 *
 * @param {string} id The action.
 * @returns {object} Its specification.
 */
export const specOf = (id: ActionId): ActionSpec => ACTIONS.find((spec) => spec.id === id) as ActionSpec;

/**
 * Whether a press on an item means something else than selecting it: one of two to link. What acts on an item, or adds one, is not
 * offered meanwhile.
 *
 * @param {object} context What the decision reads.
 * @returns {boolean} Whether it does.
 */
const isTaken = ({linking, simulating}: ActionContext): boolean => linking !== null || simulating === true;

/**
 * Whether an action is for a view that is not drawn.
 *
 * @param {object} spec The action.
 * @param {object} context What the decision reads.
 * @returns {boolean} Whether it is.
 */
const isElsewhere = ({outlineonly, maponly, drawsmap}: ActionSpec, {layout, stacked}: ActionContext): boolean =>
    (outlineonly && layout === 'map') || (maponly && layout === 'outline' && !(drawsmap && stacked)) || false;

/**
 * Whether showing one branch alone is offered: of a competency that has one, and not of the one that stands alone already.
 *
 * @param {object} node The competency.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const aloneState = ({id, haschildren}: StructureNode, {only}: ActionContext): ActionState => {
    if (only === id) {
        return 'hidden';
    }
    return haschildren ? 'enabled' : 'disabled';
};

/**
 * Whether an action acting on one competency is offered, and whether now.
 *
 * Hidden without a competency, without the right to manage it unless the action only looks, or while a press means something else
 * (the capsule has what can be done then); the inline editor's actions only while the outline is
 * drawn, picking the new parent and the relations' lines only while the map is, or, of the lines, where the one view of a narrow
 * workspace can be the map. Shown but disabled where the action exists and
 * cannot run now: a rule without children, up for the first, down for the last, an appearance while another is being written,
 * the lines of a competency known to have no relation.
 *
 * @param {object} spec The action.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const nodeState = (spec: ActionSpec, context: ActionContext): ActionState => {
    const {node} = context;
    // Whoever sees a chain stop wants to change why: the marks stay under the rule's window.
    const taken = isTaken(context) && (spec.id !== 'rule' || context.linking !== null);
    if (!node || !(node.canmanage || spec.looks) || taken || isElsewhere(spec, context)) {
        return 'hidden';
    }
    switch (spec.id) {
        case 'rule':
            return node.haschildren ? 'enabled' : 'disabled';
        case 'onlybranch':
            return aloneState(node, context);
        case 'lines':
            return context.relations === 0 ? 'disabled' : 'enabled';
        case 'moveup':
            return context.first ? 'disabled' : 'enabled';
        case 'movedown':
            return context.last ? 'disabled' : 'enabled';
        case 'appearance':
            return context.running ? 'disabled' : 'enabled';
        default:
            return 'enabled';
    }
};

/**
 * Whether switching to a lens is offered: not to the one shown, nor to one the lens's menu does not offer.
 *
 * @param {string} lens The lens.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const lensState = (lens: Lens, context: ActionContext): ActionState => {
    const current = context.lens ?? 'none';
    const offered = lensOffered(lens, {current, usagelevel: context.usagelevel ?? null, canmanage: context.frameworkcanmanage});
    return lens !== current && offered ? 'enabled' : 'hidden';
};

/**
 * Whether arranging the map in another way is offered: while a map is drawn, that has more than the structure's card, and not in
 * the way it is in.
 *
 * @param {string} arrangement The arrangement.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const arrangeState = (arrangement: Drawn, {layout, empty, arrangement: current = 'columns'}: ActionContext): ActionState =>
    (layout === 'outline' || empty || arrangement === current ? 'hidden' : 'enabled');

/**
 * Whether opening every branch of the tree is offered, or closing them: while there is one, and what it does shows. A board draws
 * what the tree has closed, and the network nothing of the tree, so without that beside it a press would change what is nowhere on
 * the page.
 *
 * @param {string} id Which of the two.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const wholeState = (id: 'expandall' | 'collapseall', {empty, expanding, layout, arrangement}: ActionContext): ActionState => {
    if (empty || (layout === 'map' && arrangement !== undefined && arrangement !== 'columns')) {
        return 'hidden';
    }
    return id === 'expandall' && expanding ? 'disabled' : 'enabled';
};

/**
 * Whether covering the page is offered, or giving it back. One pane under the other gains nothing by the whole window, and one
 * that has it still has the way back.
 *
 * @param {string} id Which of the two.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const coverState = (id: 'expandview' | 'restoreview', context: ActionContext): ActionState => {
    const offered = id === 'restoreview' ? context.expanded : !context.expanded && !context.stacked;
    return offered ? 'enabled' : 'hidden';
};

/**
 * Whether the walk of the findings is offered: the next one and the one before unless there are none, and before the insights
 * are read, since the walk reads them first; the way back to them, from the tree or the map where the walk leaves the focus,
 * while the person is at them.
 *
 * @param {string} id Which of the three.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const walkState = (id: 'nextfinding' | 'prevfinding' | 'backfindings', context: ActionContext): ActionState =>
    ((id === 'backfindings' ? context.checking : context.findings !== 0) ? 'enabled' : 'hidden');

/**
 * Whether a manager whose press selects is offered what the workspace changes by: adding at the top level of the framework shown,
 * and picking again the last set let go of, while nothing is picked.
 *
 * @param {string} id Which of the two.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const managersState = (id: 'addtop' | 'pickagain', context: ActionContext): ActionState => {
    const offered = id === 'addtop' ? !context.elsewhere : !context.picked && (context.lastpicked ?? 0) > 0;
    return context.frameworkcanmanage && !isTaken(context) && offered ? 'enabled' : 'hidden';
};

/** The kind of link each of these begins, or ends. */
const LINK_ACTIONS: Partial<Record<ActionId, LinkKind>> = {
    relatemode: 'relate', reparentmode: 'parent', relatedone: 'relate', reparentdone: 'parent',
};

/**
 * Whether a kind of link is offered to begin: to whoever manages the structure, once it holds a competency, while a press selects
 * or makes another kind.
 *
 * @param {string} kind The kind.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const beginsState = (kind: LinkKind, {frameworkcanmanage, linking, empty}: ActionContext): ActionState =>
    (frameworkcanmanage && !empty && linking?.kind !== kind ? 'enabled' : 'hidden');

/**
 * Whether what is done while a press links two is offered: the end of its kind; and, once a competency was chosen for another
 * parent, the top level, unless it is there already, since core's own move would change nothing.
 *
 * @param {string} id The action.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const linkState = (id: ActionId, {frameworkcanmanage, linking}: ActionContext): ActionState => {
    const offered = id === 'moveroot' ? linking?.kind === 'parent' && linking.first !== null && linking.first.parentid !== ROOT
        : linking?.kind === LINK_ACTIONS[id];
    return frameworkcanmanage && offered ? 'enabled' : 'hidden';
};

/**
 * Whether simulating a rule is offered, to whoever sees the structure: once it holds a competency, unless it is known to have no
 * rule; or its end, while it is on.
 *
 * @param {string} id Which of the two.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const simulateState = (id: 'simulate' | 'simulatedone', {simulating, empty, rules}: ActionContext): ActionState => {
    const offered = id === 'simulatedone' ? simulating : !simulating && !empty && rules !== 0;
    return offered ? 'enabled' : 'hidden';
};

/** What decides on those of the workspace's actions that come by twos. */
const OF_TWO: Partial<Record<ActionId, (context: ActionContext) => ActionState>> = {
    expandview: coverState.bind(null, 'expandview'), restoreview: coverState.bind(null, 'restoreview'),
    arrangecolumns: arrangeState.bind(null, 'columns'), arrangeboard: arrangeState.bind(null, 'board'),
    arrangenetwork: arrangeState.bind(null, 'network'),
    expandall: wholeState.bind(null, 'expandall'), collapseall: wholeState.bind(null, 'collapseall'),
    relatemode: beginsState.bind(null, 'relate'), reparentmode: beginsState.bind(null, 'parent'),
    simulate: simulateState.bind(null, 'simulate'), simulatedone: simulateState.bind(null, 'simulatedone'),
};

/**
 * Whether an action of the workspace is offered: a view other than the current one, a lens other than the
 * current one (usage only when the viewer is told usage), the whole page or its return, the map arranged in another way, the
 * tree's own commands where what they do shows, adding at the top level for a manager whose press selects, the walk of the
 * findings.
 *
 * @param {object} spec The action.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const workspaceState = (spec: ActionSpec, context: ActionContext): ActionState => {
    const view = VIEW_ACTIONS[spec.id];
    if (view) {
        // A narrow workspace shows one pane at a time.
        return view === context.layout || (view === 'both' && context.stacked) ? 'hidden' : 'enabled';
    }
    const lens = LENS_ACTIONS[spec.id];
    if (lens) {
        return lensState(lens, context);
    }
    const decides = OF_TWO[spec.id];
    if (decides) {
        return decides(context);
    }
    switch (spec.id) {
        case 'wholetree':
            // With no map drawn it would change what is nowhere on the page.
            return (context.only ?? null) !== null && context.layout !== 'outline' ? 'enabled' : 'hidden';
        case 'undomove':
            return context.undoable ? 'enabled' : 'hidden';
        case 'addtop':
        case 'pickagain':
            return managersState(spec.id, context);
        case 'nextfinding':
        case 'prevfinding':
        case 'backfindings':
            return walkState(spec.id, context);
        default:
            return 'enabled';
    }
};

/**
 * Whether an action on the framework is offered: on the root alone (nothing selected), for whoever manages
 * competencies in the framework's context, while a press selects; Hide while it is visible, Show while it is not; the export
 * for the one shown alone.
 *
 * @param {object} spec The action.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
const frameworkState = (spec: ActionSpec, context: ActionContext): ActionState => {
    if (context.node || !context.frameworkcanmanage || isTaken(context)) {
        return 'hidden';
    }
    const visible = context.frameworkvisible !== false;
    if (spec.id === 'fwhide') {
        return visible ? 'enabled' : 'hidden';
    }
    if (spec.id === 'fwshow') {
        return visible ? 'hidden' : 'enabled';
    }
    if (spec.id === 'fwexport' && context.elsewhere) {
        return 'hidden';
    }
    return 'enabled';
};

/**
 * Whether an action is offered, and whether now: the one decision the toolbar, the menu, the palette
 * and the keys read.
 *
 * @param {string} id The action.
 * @param {object} context What the decision reads.
 * @returns {string} The state.
 */
export const actionState = (id: ActionId, context: ActionContext): ActionState => {
    const spec = specOf(id);
    if (spec.scope === 'node') {
        return nodeState(spec, context);
    }
    if (spec.scope === 'framework') {
        return frameworkState(spec, context);
    }
    if (spec.scope === 'structures') {
        return context.cancreate ? 'enabled' : 'hidden';
    }
    if (spec.scope === 'bulk') {
        // The selection variant exists for a manager only (Design System D129), and the dock while something is picked.
        if (!context.frameworkcanmanage || (context.picked ?? 0) === 0 || isTaken(context)) {
            return 'hidden';
        }
        // One run at a time: the next would act on what the one before is still changing.
        return context.running ? 'disabled' : 'enabled';
    }
    if (spec.scope === 'link') {
        return linkState(spec.id, context);
    }
    return workspaceState(spec, context);
};

/**
 * Whether an action waits for a move that is still being written: one that opens something or writes would act on an order or
 * a parent about to change. What only looks goes on, and a step up or down stands in the same line as the moves (lane.ts).
 *
 * @param {string} id The action.
 * @returns {boolean} Whether it waits.
 */
export const waitsForMoves = (id: ActionId): boolean => {
    const {scope, looks} = specOf(id);
    return id === 'addtop' || (!looks && !['workspace', 'link'].includes(scope) && id !== 'moveup' && id !== 'movedown');
};

/** The actions on a structure that open nothing: they write, or hand over a file, and tell it. */
const OPENS_NOTHING: ActionId[] = ['fwhide', 'fwshow', 'fwduplicate', 'fwexport'];

/**
 * Whether an action that waited for a move opens something for the person: of those asked for meanwhile only one can (usemoves.ts).
 *
 * @param {string} id The action.
 * @returns {boolean} Whether it does.
 */
export const opensSomething = (id: ActionId): boolean => !OPENS_NOTHING.includes(id);

/** An action as a place draws it. */
export type ActionView<A extends string = ActionId> = {spec: ActionSpec<A>, state: ActionState};

/**
 * The actions of some scopes that are offered, in the menu's order.
 *
 * @param {Array} scopes The scopes.
 * @param {object} context What the decision reads.
 * @returns {Array} The actions, each with its state; none hidden.
 */
export const actionsFor = (scopes: Scope[], context: ActionContext): ActionView[] =>
    ACTIONS.filter((spec) => scopes.includes(spec.scope))
        .map((spec) => ({spec, state: actionState(spec.id, context)}))
        .filter((view) => view.state !== 'hidden');

/**
 * The actions of an item's menu, in its order: a competency's, or a framework's, on the root, in the bar or in the structures'
 * list, with adding at the top level after what its form holds, and the key that edits, which is the same in all three. Whoever
 * manages nothing has none.
 *
 * @param {object} context What the decision reads; no node is the framework.
 * @returns {Array} The actions, each with its state; none hidden.
 */
export const menuActionsFor = (context: ActionContext): ActionView[] => {
    if (context.node) {
        // A press marks in a simulation: what is offered then is in the list of what follows, and in the palette.
        return !context.node.canmanage || context.simulating ? []
            : actionsFor(['node'], context).filter((view) => !view.spec.offmenu);
    }
    return actionsFor(['framework'], context).flatMap((view) => {
        if (view.spec.id === 'fwedit') {
            return [{...view, spec: {...view.spec, shortcut: specOf('edit').shortcut}}];
        }
        const add = {spec: {...specOf('addtop'), group: view.spec.group}, state: actionState('addtop', context)};
        return view.spec.id === 'fwscale' && add.state !== 'hidden' ? [view, add] : [view];
    });
};

/** What a key asks of the workspace, besides walking the tree. */
export type KeyCommand = ActionId | 'menu' | 'palette';

/**
 * Whether a key is pressed with Ctrl, or Cmd on a Mac (the command key of that platform).
 *
 * @param {object} key The key.
 * @returns {boolean} Whether it is.
 */
const withMod = (key: KeyPress): boolean => !!(key.ctrlKey || key.metaKey);

/**
 * Whether a key is pressed with no modifier at all.
 *
 * @param {object} key The key.
 * @returns {boolean} Whether it is.
 */
const bare = (key: KeyPress): boolean => !key.altKey && !key.ctrlKey && !key.metaKey && !key.shiftKey;

/**
 * The checker's walk, F8 to the next finding and Shift+F8 to the previous one, and "?" for the list of the keys, whose Shift the
 * keyboard's language decides; with Ctrl, Cmd or Alt the key is the browser's.
 *
 * @param {object} key The key and its modifiers.
 * @returns {string|null} The command.
 */
const lookingCommand = (key: KeyPress): KeyCommand | null => {
    if (key.altKey || withMod(key)) {
        return null;
    }
    if (key.key === 'F8') {
        return key.shiftKey ? 'prevfinding' : 'nextfinding';
    }
    return key.key === '?' ? 'shortcuts' : null;
};

/**
 * The commands both panes share: the menu (Shift+F10, the context-menu key), the palette (Ctrl+K,
 * Cmd+K), reordering (Alt+Up, Alt+Down, as core's reorder lists do), editing (Alt+Enter, the double click's
 * key: Enter alone selects), Delete, which still confirms, undoing the last thing done (Ctrl+Z, Cmd+Z, heard on the page: the
 * focus may be on nothing), the checker's walk (F8 and Shift+F8, the workspace root's, wherever the focus is in it) and the
 * list of the keys ("?", with Shift or without, as the keyboard's language has it).
 *
 * @param {object} key The key and its modifiers.
 * @returns {string|null} The command.
 */
const sharedCommand = (key: KeyPress): KeyCommand | null => {
    if ((key.key === 'F10' && key.shiftKey && !key.altKey && !withMod(key)) || (key.key === 'ContextMenu' && bare(key))) {
        return 'menu';
    }
    const letters: Record<string, KeyCommand> = {k: 'palette', z: 'undomove'};
    const letter = letters[key.key.toLowerCase()];
    if (letter && withMod(key) && !key.altKey && !key.shiftKey) {
        return letter;
    }
    const looking = lookingCommand(key);
    if (looking) {
        return looking;
    }
    const alted: Record<string, ActionId> = {ArrowUp: 'moveup', ArrowDown: 'movedown', Enter: 'edit'};
    if (key.altKey && !withMod(key) && !key.shiftKey && alted[key.key]) {
        return alted[key.key];
    }
    return key.key === 'Delete' && bare(key) ? 'delete' : null;
};

/**
 * The inline editor's keys, the outline's alone: F2 renames, Ctrl+Enter (Cmd+Enter) adds a sibling
 * below, with Shift a first child, and Insert is the sibling's alias.
 *
 * @param {object} key The key and its modifiers.
 * @returns {string|null} The command.
 */
const authoringCommand = (key: KeyPress): KeyCommand | null => {
    if (bare(key)) {
        const plain: Record<string, ActionId> = {F2: 'rename', Insert: 'quicksibling'};
        return plain[key.key] ?? null;
    }
    if (key.key === 'Enter' && withMod(key) && !key.altKey) {
        return key.shiftKey ? 'quickchild' : 'quicksibling';
    }
    return null;
};

/**
 * The command a key names on an item of a pane, or null for a key that is not a command.
 *
 * Enter alone selects and Tab leaves the tree, so neither is an authoring key, whatever a mind map
 * editor would make of them.
 *
 * @param {object} key The key and its modifiers.
 * @param {string} pane The pane the item is in.
 * @returns {string|null} The command.
 */
export const shortcutAction = (key: KeyPress, pane: 'outline' | 'map'): KeyCommand | null =>
    sharedCommand(key) ?? (pane === 'outline' ? authoringCommand(key) : null);

/** The key caps of the arrows, which read better as arrows, and of what a keyboard has printed on others. */
const KEY_CAPS: Record<string, string> = {
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Delete: 'Del', Escape: 'Esc', ContextMenu: '☰',
};

/** What a sign on a cap is called. */
const SPOKEN: Record<string, string> = {'⌘': 'Command', '⌥': 'Option', '⇧': 'Shift', '⌦': 'Forward Delete', '☰': 'Menu'};

/**
 * The caps a shortcut is drawn with: the modifiers in the platform's order and words, then the key. A Mac has them as its menus do:
 * Option, Shift, Command.
 *
 * @param {object} shortcut The shortcut.
 * @param {boolean} mac Whether the viewer is on a Mac.
 * @returns {Array} The caps.
 */
export const shortcutCaps = (shortcut: Shortcut, mac: boolean): string[] => {
    const held: [boolean | undefined, string][] = mac
        ? [[shortcut.alt, '⌥'], [shortcut.shift, '⇧'], [shortcut.mod, '⌘']]
        : [[shortcut.mod, 'Ctrl'], [shortcut.alt, 'Alt'], [shortcut.shift, 'Shift']];
    const cap = mac && shortcut.key === 'Delete' ? '⌦' : KEY_CAPS[shortcut.key] ?? shortcut.key;
    return [...held.filter(([on]) => on).map(([, sign]) => sign), cap];
};

/**
 * A shortcut as it is said: its caps by their names.
 *
 * @param {object} shortcut The shortcut.
 * @param {boolean} mac Whether the viewer is on a Mac.
 * @returns {string} The words.
 */
export const spokenShortcut = (shortcut: Shortcut, mac: boolean): string =>
    shortcutCaps(shortcut, mac).map((cap) => SPOKEN[cap] ?? cap).join('+');

/**
 * A shortcut as aria-keyshortcuts spells it.
 *
 * @param {object} shortcut The shortcut.
 * @param {boolean} mac Whether the viewer is on a Mac.
 * @returns {string} The value.
 */
export const ariaShortcut = (shortcut: Shortcut, mac: boolean): string => {
    const parts: string[] = [];
    if (shortcut.mod) {
        parts.push(mac ? 'Meta' : 'Control');
    }
    if (shortcut.alt) {
        parts.push('Alt');
    }
    if (shortcut.shift) {
        parts.push('Shift');
    }
    parts.push(shortcut.key);
    return parts.join('+');
};

/** The palette's own shortcut, shown on its button. */
export const PALETTE_SHORTCUT: Shortcut = {key: 'K', mod: true};

/**
 * Whether the viewer is on a Mac, where Cmd stands for Ctrl.
 *
 * @returns {boolean} Whether it is.
 */
export const isMac = (): boolean => /Mac|iPhone|iPad/.test(window.navigator.platform || window.navigator.userAgent);
