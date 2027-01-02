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
 * What can be done to a template and to a competency of it: who is offered it, when it is off, and its key. The row's toolbar, the
 * menus, the title's buttons and the keys all ask here, so the toolbar and the keys offer nothing that the menu refuses.
 *
 * Every right is the server's answer about that very template or competency, and it asks for it again as the thing is done.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/plans/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ActionSpec, ActionState, ActionView} from '../hubv2/commands';
import {isTextField} from '../hubv2/gestures';
import type {ItemTools} from '../hubv2/itemtools';
import type {KeyPress} from '../hubv2/keynav';
import type {MenuItem} from '../hubv2/Menu';
import type {Labels} from '../hubv2/strings';
import type {AccessWord} from '../hubv2/types';
import type {RowsBy, Sort, TemplateCompetency, TemplateDetail, TemplateRow} from './types';

/** What is done to a template. */
export type TemplateAction = 'edit' | 'addcompetencies' | 'people' | 'courses' | 'hide' | 'show' | 'duplicate' | 'export'
    | 'delete';

/** What is done to a competency of a template. */
export type CompetencyAction = 'moveup' | 'movedown' | 'moveto' | 'links' | 'editcompetency' | 'using' | 'remove';

/** Any of them. */
export type PlanAction = TemplateAction | CompetencyAction;

/** What something is done to, with the rights over it. */
export type PlanItem = {
    kind: 'template',
    visible: boolean,
    canmanage: boolean,
    // Whether the viewer holds the right its export asks for; undefined while the template was not opened, which alone tells it.
    canread?: boolean,
} | {
    kind: 'competency',
    // Whether the viewer manages the template, and the competency where its structure lives.
    canmanage: boolean,
    canedit: boolean,
    // Its place, from 0, among how many.
    at: number,
    count: number,
    // Whether the list is in the plan's order: nowhere else are two that touch neighbours in the plan.
    inplan: boolean,
    // Whether it could be added again once it was removed: what removes it asks first where it could not.
    putback: boolean,
    // What the viewer is told of courses.
    courses: AccessWord,
};

/** The actions of a template, in its menu's order. */
export const TEMPLATE_ACTIONS: ActionSpec<TemplateAction>[] = [
    {id: 'edit', scope: 'node', group: 1, label: 'hubplans_edit', icon: 'fa-pen', shortcut: {key: 'Enter', alt: true}},
    {id: 'addcompetencies', scope: 'node', group: 1, label: 'hubplans_addcompetencies', icon: 'fa-plus'},
    {id: 'people', scope: 'node', group: 1, label: 'hubplans_people', icon: 'fa-users'},
    {id: 'courses', scope: 'node', group: 1, label: 'hubplans_courses', icon: 'fa-graduation-cap'},
    {id: 'hide', scope: 'node', group: 2, label: 'hubplans_hide', icon: 'fa-eye-slash'},
    {id: 'show', scope: 'node', group: 2, label: 'hubplans_show', icon: 'fa-eye'},
    {id: 'duplicate', scope: 'node', group: 2, label: 'hubplans_duplicate', icon: 'fa-copy'},
    {id: 'export', scope: 'node', group: 2, label: 'hubplans_exportone', icon: 'fa-download'},
    {id: 'delete', scope: 'node', group: 3, label: 'hubplans_delete', icon: 'fa-trash', shortcut: {key: 'Delete'}, danger: true},
];

/** The actions of a competency, in its menu's order. */
export const COMPETENCY_ACTIONS: ActionSpec<CompetencyAction>[] = [
    {id: 'moveup', scope: 'node', group: 1, label: 'hubv2_moveup', icon: 'fa-arrow-up', shortcut: {key: 'ArrowUp', alt: true}},
    {id: 'movedown', scope: 'node', group: 1, label: 'hubv2_movedown', icon: 'fa-arrow-down',
        shortcut: {key: 'ArrowDown', alt: true}},
    {id: 'moveto', scope: 'node', group: 1, label: 'hubplans_movetoposition', icon: 'fa-arrow-down-1-9'},
    {id: 'links', scope: 'node', group: 2, label: 'hubplans_links', icon: 'fa-link'},
    {id: 'editcompetency', scope: 'node', group: 2, label: 'hubplans_editcompetency', icon: 'fa-pen',
        shortcut: {key: 'Enter', alt: true}},
    {id: 'using', scope: 'node', group: 2, label: 'hubplans_using', icon: 'fa-filter'},
    {id: 'remove', scope: 'node', group: 3, label: 'hubplans_removenow', icon: 'fa-xmark', shortcut: {key: 'Delete'}},
];

/** What a removal is that cannot be taken back: its words say that it asks. */
const FOR_GOOD: Pick<ActionSpec, 'label' | 'danger'> = {label: 'hubplans_remove', danger: true};

/** What moves a competency by one place of the plan. */
export const STEPS: PlanKey[] = ['moveup', 'movedown'];

/** What a row's toolbar holds before "More", which is its menu. */
const TOOLS: PlanAction[] = ['edit', 'people', 'moveto', 'remove'];

/**
 * What a command reads of a template.
 *
 * @param {object} row Its row, or the template itself.
 * @param {object|null} detail The open template, which alone tells who may export it.
 * @returns {object} It.
 */
export const templateItem = (row: Pick<TemplateRow, 'id' | 'visible' | 'canmanage'>, detail: TemplateDetail | null): PlanItem => ({
    kind: 'template', visible: row.visible, canmanage: row.canmanage,
    canread: detail?.template.id === row.id ? detail.template.canread : undefined,
});

/**
 * What a command reads of a competency of the open template.
 *
 * @param {object} detail The template.
 * @param {number} id The competency.
 * @param {string} by How the list is drawn. Only what changes the order by a place asks.
 * @returns {object} It.
 */
export const competencyItem = ({template, competencies, courseaccess}: TemplateDetail, id: number, by: RowsBy = 'plan'):
PlanItem => {
    const at = competencies.findIndex((competency: TemplateCompetency) => competency.id === id);
    return {kind: 'competency', canmanage: template.canmanage, canedit: competencies[at]?.canedit ?? false, at,
        count: competencies.length, inplan: by === 'plan', putback: competencies[at]?.canputback ?? true,
        courses: courseaccess};
};

/**
 * Whether an action on a template is offered.
 *
 * @param {string} id The action.
 * @param {object} item The template.
 * @returns {boolean} Whether it is.
 */
const offersTemplate = (id: PlanAction, {visible, canmanage, canread}: PlanItem & {kind: 'template'}): boolean => {
    if (id === 'export') {
        // A reader lists it by that right; whoever manages it and lacks the right is told by the server until it is open.
        return canread !== false;
    }
    return canmanage && (id !== 'hide' || visible) && (id !== 'show' || !visible);
};

/**
 * Whether an action is offered, and whether it can be done now.
 *
 * @param {string} id The action.
 * @param {object} item What it is done to.
 * @returns {string} 'hidden', 'disabled' or 'enabled'.
 */
export const actionState = (id: PlanAction, item: PlanItem): ActionState => {
    if (!specsOf(item).some((spec) => spec.id === id)) {
        return 'hidden';
    }
    if (item.kind === 'template') {
        return offersTemplate(id, item) ? 'enabled' : 'hidden';
    }
    if (id === 'using') {
        return 'enabled';
    }
    if (id === 'links') {
        // Whoever manages a course links it, whether or not the template is theirs. To others the window would only say no.
        return item.courses === 'none' ? 'hidden' : 'enabled';
    }
    if (!(id === 'editcompetency' ? item.canedit : item.canmanage)) {
        return 'hidden';
    }
    const off = (!item.inplan && STEPS.includes(id))
        || (id === 'moveup' && item.at <= 0) || (id === 'movedown' && item.at >= item.count - 1)
        || (id === 'moveto' && item.count < 2);
    return off ? 'disabled' : 'enabled';
};

/**
 * The actions there are for something.
 *
 * @param {object} item It.
 * @returns {Array} They.
 */
const specsOf = (item: PlanItem): ActionSpec<PlanAction>[] => {
    if (item.kind === 'template') {
        return TEMPLATE_ACTIONS;
    }
    return item.putback ? COMPETENCY_ACTIONS
        : COMPETENCY_ACTIONS.map((spec) => (spec.id === 'remove' ? {...spec, ...FOR_GOOD} : spec));
};

/**
 * The actions offered for something, in the menu's order.
 *
 * @param {object} item It.
 * @returns {Array} Each with its state.
 */
const offered = (item: PlanItem): ActionView<PlanAction>[] =>
    specsOf(item).map((spec) => ({spec, state: actionState(spec.id, item)})).filter(({state}) => state !== 'hidden');

/**
 * The menu of something.
 *
 * @param {object} labels The labels.
 * @param {object} item It.
 * @returns {Array} The items of Menu.tsx, whose ids are the actions'.
 */
export const menuItems = (labels: Labels, item: PlanItem): MenuItem[] => offered(item).map(({spec, state}, index, all) => ({
    id: spec.id,
    label: labels[spec.label],
    icon: spec.icon,
    shortcut: spec.shortcut,
    danger: spec.danger,
    disabled: state === 'disabled',
    separator: index > 0 && all[index - 1].spec.group !== spec.group,
}));

/**
 * The toolbar of a row: a few of its menu's actions, and "More" after them, which everybody has.
 *
 * @param {object} item What the row is of.
 * @returns {object} What Toolbar.tsx draws.
 */
export const rowTools = (item: PlanItem): ItemTools<PlanAction> =>
    ({actions: offered(item).filter(({spec}) => TOOLS.includes(spec.id)), primary: null, replaces: true});

/** What the list's options read. */
export type OptionFacts = {sort: Sort, withhidden: boolean, hidden: number, cancreate: boolean, total: number};

/** What the list's options do. */
export type OptionAction = 'sortname' | 'sortdue' | 'showhidden' | 'import' | 'exportlist';

/**
 * The menu of the list's options. The group of the two orders is 'sort' (Menu.tsx `groups`).
 *
 * @param {object} labels The labels.
 * @param {object} facts What there is.
 * @returns {Array} The items, whose ids are an OptionAction each.
 */
export const optionItems = (labels: Labels, {sort, withhidden, hidden, cancreate, total}: OptionFacts): MenuItem[] => [
    {id: 'sortname', label: labels.hubplans_sort_name, radio: 'sort', checked: sort === 'name'},
    {id: 'sortdue', label: labels.hubplans_sort_due, radio: 'sort', checked: sort === 'due'},
    // A reader is told of no hidden one, by their number least of all.
    ...(cancreate || hidden > 0 || withhidden ? [{id: 'showhidden', label: labels.central_plans_showdisabled, checkbox: true,
        checked: withhidden, hint: String(hidden), separator: true}] : []),
    ...(cancreate ? [{id: 'import', label: labels.hubplans_import, icon: 'fa-upload', separator: true}] : []),
    ...(total > 0 ? [{id: 'exportlist', label: labels.hubplans_exportlist, icon: 'fa-download', separator: !cancreate}] : []),
];

/** The two lists, and what is open under a competency. */
export type PlanPane = 'list' | 'competencies' | 'courses';

/**
 * What a key asks for on a row: an action; 'select' for choosing it, the focus staying; 'into' for choosing it and going to its
 * first competency; 'out' for going back to the template's row; 'courses' for opening those of a competency, and 'back' for closing
 * them, or going from one of them to its competency; 'follow' for what one of them leads to; the menu; to undo the last thing done;
 * the list of the keys.
 * 'held' is a key that is held down: it did its work once, and is taken from the page. What moves a competency by one place goes
 * on for as long as its key is held: walking one down the list is what it is held for.
 */
export type PlanKey = PlanAction | 'select' | 'into' | 'out' | 'courses' | 'back' | 'follow' | 'menu' | 'undo' | 'keys' | 'held';

/** What a double click does, as Alt+Enter: whoever may not is given nothing. */
export const EDITS: Record<Exclude<PlanPane, 'courses'>, PlanAction> = {list: 'edit', competencies: 'editcompetency'};

/**
 * The key with its modifiers, as one word. "?" has the Shift its keyboard needs.
 *
 * @param {object} key The key.
 * @returns {string} The word.
 */
const chordOf = ({key, altKey, ctrlKey, metaKey, shiftKey}: KeyPress): string => [
    ctrlKey || metaKey ? 'mod' : '', altKey ? 'alt' : '', shiftKey && key !== '?' ? 'shift' : '', key === 'Z' ? 'z' : key,
].filter((part) => part !== '').join('+');

/** The keys that choose a row, and those of its menu. */
const CHOOSES: Record<string, PlanKey> = {'Enter': 'select', ' ': 'select'};
const MENU: Record<string, PlanKey> = {'shift+F10': 'menu', 'ContextMenu': 'menu'};

/**
 * What a key asks for on a row. The keys that walk (usestop.ts walk()) ask for nothing here: null.
 *
 * @param {object} key The key and its modifiers, and whether it is held down.
 * @param {string} pane The list it was pressed in.
 * @param {boolean} rtl Whether the page is written right to left, where the two side arrows change places.
 * @returns {string|null} What.
 */
export const keyCommand = (key: KeyPress & {repeat?: boolean}, pane: PlanPane, rtl: boolean): PlanKey | null => {
    const [onward, back] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    const heard: Record<PlanPane, Record<string, PlanKey>> = {
        list: {...CHOOSES, ...MENU, 'alt+Enter': EDITS.list, 'Delete': 'delete', [onward]: 'into'},
        competencies: {...CHOOSES, ...MENU, 'alt+Enter': EDITS.competencies, 'Delete': 'remove', 'Escape': 'out',
            'alt+ArrowUp': 'moveup', 'alt+ArrowDown': 'movedown', [onward]: 'courses', [back]: 'back'},
        // A menu of a link is the browser's own.
        courses: {'Enter': 'follow', ' ': 'follow', 'Escape': 'out', [back]: 'back'},
    };
    const commands: Record<string, PlanKey> = {...heard[pane], 'mod+z': 'undo', '?': 'keys'};
    const command = commands[chordOf(key)] ?? null;
    return command !== null && key.repeat && !STEPS.includes(command) ? 'held' : command;
};

/**
 * Whether the key that undoes is the tab's where it was pressed: a text field keeps its own, and so does what lies over the page.
 *
 * @param {Element|null} target What had the focus.
 * @param {boolean} layeropen Whether a window, a menu or a question is open.
 * @returns {boolean} Whether it is.
 */
export const takesUndo = (target: Element | null, layeropen: boolean): boolean =>
    !layeropen && (target === null || !isTextField(target));
