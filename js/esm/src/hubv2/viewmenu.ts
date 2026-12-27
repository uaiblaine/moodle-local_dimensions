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
 * What the view options of a narrow workspace hold: the tools of its bar and of the tree's head, which have no room of their own
 * there, in one menu of two storeys. And the lens's and the display options' own items, which a wide workspace has in menus of
 * their own.
 *
 * What is not offered is not listed, but for the context where the hub stays in one: its name is told and leads nowhere.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewmenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {PALETTE_SHORTCUT, lensAction, specOf} from './commands';
import type {ActionId, ActionState} from './commands';
import {MEASURES} from './insights';
import type {Lens, Measure} from './insights';
import {LENS_LABELS, MEASURE_LABELS} from './lenses';
import type {MenuItem} from './Menu';
import {DISPLAY_MEMBERS} from './outlinerows';
import type {DisplayOption, OutlineDisplay} from './outlinerows';
import {fill} from './strings';
import type {Labels} from './strings';

/** The pages of the menu, the first one and those its items open. */
export type ViewPage = 'top' | 'lens' | 'display';

/** What the menu is drawn from. */
export type ViewFacts = {
    labels: Labels,
    lens: Lens,
    measure: Measure,
    // How many findings the checker has, null before they are read.
    findings: number | null,
    // The outline's display options, null where the outline is not drawn.
    display: OutlineDisplay | null,
    // The registry's decision on an action of the workspace, or of the move in progress.
    stateOf: (id: ActionId) => ActionState,
    // Whether a press picks; null for who may not pick, or not now.
    several: boolean | null,
    // Where the hub is, and whether it stays there.
    context: {name: string, icon: string, locked: boolean},
};

/** The outline's display options, in words. */
export const DISPLAY_LABELS: Record<DisplayOption, keyof Labels> = {
    idnumber: 'managecompetencies_showids',
    taxonomy: 'managecompetencies_showtaxonomy',
    rule: 'managecompetencies_showrule',
};

/**
 * An action as the menu has it.
 *
 * @param {object} facts What the menu is drawn from.
 * @param {string} id The action.
 * @returns {Array} The item, or nothing where the action is not offered.
 */
const actionItem = ({labels, stateOf}: Pick<ViewFacts, 'labels' | 'stateOf'>, id: ActionId): MenuItem[] => {
    const [spec, state] = [specOf(id), stateOf(id)];
    return state === 'hidden' ? []
        : [{id, label: labels[spec.label], icon: spec.icon, turns: spec.turns, disabled: state === 'disabled'}];
};

/**
 * The lens's items: the lenses and, with usage among them, what it counts.
 *
 * @param {object} facts The words, the lens in force and what it counts.
 * @param {Array} lenses The lenses offered.
 * @returns {Array} The items.
 */
export const lensItems = ({labels, lens, measure}: Pick<ViewFacts, 'labels' | 'lens' | 'measure'>, lenses: Lens[]): MenuItem[] => [
    ...lenses.map((value) => ({id: value, label: labels[LENS_LABELS[value]], icon: specOf(lensAction(value)).icon,
        radio: 'lens', checked: value === lens})),
    ...(lenses.includes('usage') ? MEASURES : []).map((value, index) => ({id: value, label: labels[MEASURE_LABELS[value]],
        radio: 'measure', checked: lens === 'usage' && value === measure, separator: index === 0})),
];

/**
 * The groups of the lens's items.
 *
 * @param {object} labels The labels.
 * @returns {object} The groups, by key.
 */
export const lensGroups = (labels: Labels): Record<string, {label: string, heading: boolean}> => ({
    lens: {label: labels.hubv2_lens, heading: false}, measure: {label: labels.hubv2_lens_measure, heading: true},
});

/**
 * The outline's display options.
 *
 * @param {object} labels The labels.
 * @param {object} display The ones that are on.
 * @returns {Array} The items.
 */
export const displayItems = (labels: Labels, display: OutlineDisplay): MenuItem[] =>
    (Object.keys(DISPLAY_MEMBERS) as DisplayOption[]).map((option) =>
        ({id: option, label: labels[DISPLAY_LABELS[option]], checkbox: true, checked: display[option]}));

/**
 * Items with a line over the first of them, for a group that follows another.
 *
 * @param {Array} items The items.
 * @returns {Array} The items.
 */
const apart = (items: MenuItem[]): MenuItem[] => items.map((item, index) => (index === 0 ? {...item, separator: true} : item));

/**
 * The menu's items on one of its pages. The first page begins with what somebody may be looking for a way out by.
 *
 * @param {object} facts What the menu is drawn from.
 * @param {string} page The page.
 * @param {Array} lenses The lenses offered as the menu opened: one that comes later would be under a key on its way to another.
 * @returns {Array} The items.
 */
export const viewItems = (facts: ViewFacts, page: ViewPage, lenses: Lens[]): MenuItem[] => {
    const {labels, lens, findings, display, several, context} = facts;
    const back: MenuItem = {id: 'back', label: labels.hubv2_viewmenu_back, icon: 'fa-arrow-left', turns: true};
    if (page === 'lens') {
        return [back, ...apart(lensItems(facts, lenses))];
    }
    const whole = [...actionItem(facts, 'expandall'), ...actionItem(facts, 'collapseall')];
    if (page === 'display') {
        return [back, ...(display ? apart(displayItems(labels, display)) : []), ...apart(whole)];
    }
    const out = [...actionItem(facts, 'restoreview'), ...actionItem(facts, 'moveroot')];
    const picks: MenuItem[] = several === null ? []
        : [{id: 'several', label: labels.hubv2_several, checkbox: true, checked: several}];
    const looks: MenuItem[] = [
        {id: 'lens', label: labels.hubv2_lens, icon: lens === 'none' ? 'fa-table-cells-large' : specOf(lensAction(lens)).icon,
            hint: labels[LENS_LABELS[lens]], opens: 'menu'},
        {id: 'check', label: labels.hubv2_checker, icon: 'fa-list-check', hint: findings ? String(findings) : undefined},
        ...(display !== null || whole.length > 0
            ? [{id: 'display', label: labels.managecompetencies_displayoptions, icon: 'fa-sliders', opens: 'menu' as const}] : []),
    ];
    return [
        ...out,
        ...(out.length > 0 ? apart(picks) : picks),
        ...(out.length + picks.length > 0 ? apart(looks) : looks),
        {id: 'context', label: fill(labels.hubv2_viewmenu_context, context.name), icon: context.icon, separator: true,
            disabled: context.locked, opens: context.locked ? undefined : 'dialog'},
        {id: 'commands', label: labels.hubv2_commands, icon: 'fa-terminal', shortcut: PALETTE_SHORTCUT, separator: true},
        {id: 'shortcuts', label: labels.hubv2_keys, icon: specOf('shortcuts').icon, shortcut: specOf('shortcuts').shortcut},
    ];
};

/** The item of a menu that brings the details up in the sheet; it is no action of the registry, since it only reads. */
export const SEE_DETAILS = 'seedetails';

/**
 * An item's menu on a narrow workspace: the way to its details comes first, for whoever reads a page in its order, to whom the peek
 * is after every row of the tree.
 *
 * @param {object} labels The labels.
 * @param {Array} items What the menu holds; nothing, for a reader.
 * @param {boolean} stacked Whether the workspace is narrow.
 * @returns {Array} The items.
 */
export const withDetails = (labels: Labels, items: MenuItem[], stacked: boolean): MenuItem[] => (stacked
    ? [{id: SEE_DETAILS, label: labels.hubv2_sheet_see, icon: 'fa-circle-info'}, ...apart(items)] : items);
