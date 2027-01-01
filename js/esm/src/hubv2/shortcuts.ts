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
 * The list of the workspace's keys, and of what the mouse does beside them: which rows, for whom, on which platform.
 *
 * It says nothing of its own of an action's key: every action of commands.ts with a shortcut has a row, under its own name, for
 * whoever has the action. What is no action, the tree's walk, the picks and the panes, is OTHER_KEYS, where each row names what
 * hears it. shortcuts.test.tsx presses every row and finds something that takes it, and presses every key there is and finds it in
 * a row: a new key joins the list, or the test fails.
 *
 * Pure but for Element.closest(): Jest pins it. ShortcutsWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/shortcuts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ACTIONS, PALETTE_SHORTCUT, actionState, shortcutAction, shortcutCaps, spokenShortcut} from './commands';
import type {ActionContext, ActionId, ActionSpec, Shortcut} from './commands';
import {isTextField} from './gestures';
import type {KeyPress} from './keynav';
import type {Labels} from './strings';
import type {StructureNode} from './types';

/** The keys that turn the mouse's wheel into zoom: the wheel alone scrolls the page. */
export const ZOOM_KEYS = ['Control', 'Meta'];

/** Where "?" asks for the list: an item of the outline or of the map, whatever it stands for, and the bar. */
const ASKED_FROM = '[role="treeitem"], .react-flow__node, [data-region="hub-bar"]';

/**
 * Whether a key asks for the list. "?" is a character somebody may be typing, so no text field hears it; and one that acts wherever
 * the focus is would have to be one that can be turned off (WCAG 2.1.4), so nothing but what is in ASKED_FROM does.
 *
 * @param {object} key The key and its modifiers.
 * @param {Element} target What had the focus.
 * @returns {boolean} Whether it does.
 */
export const asksForKeys = (key: KeyPress, target: Element): boolean =>
    shortcutAction(key, 'map') === 'shortcuts' && !isTextField(target) && target.closest(ASKED_FROM) !== null;

/** What is done with no key of its own: any letter, or something of the mouse. */
export type Gesture = 'letters' | 'click' | 'doubleclick' | 'rightclick' | 'drag' | 'wheel';

/** A key with its modifiers, or a gesture with them. */
export type Chord = Shortcut | {gesture: Gesture, mod?: boolean, shift?: boolean};

/** What hears a row: a function of the workspace's, by its name, a divider (keyWidth is its keys' too), or the pointer. */
export type Heard = 'keyAction' | 'isTypeAheadKey' | 'pickGesture' | 'shortcutAction' | 'keyWidth' | 'Splitter' | 'escapeUse'
    | 'pointer';

/** The groups, in the order they are read. */
export const GROUPS = ['walk', 'item', 'pick', 'find', 'panes', 'link'] as const;

/** One of them. */
type KeyGroup = typeof GROUPS[number];

/** One row: what it does, in a string's key and, where that string names something, the key of its name; and how. */
export type KeyRow = {id: string, group: KeyGroup, words: string, of?: string, chords: Chord[], heard: Heard};

/** For whom the list is. */
export type Viewer = {
    // Whether the person manages the structure's competencies.
    canmanage: boolean,
    mac: boolean,
    rtl: boolean,
    // Whether a mouse or a pen is there. A finger has no gesture of these.
    pointer: boolean,
};

/** A row that is no action, with who has it when not everybody does, and whether its arrow turns with the page. */
type OtherRow = KeyRow & {who?: 'manager' | 'reader', turns?: boolean};

/** The rows that are no action's, in their groups' order. */
const OTHER_KEYS: OtherRow[] = [
    {id: 'step', group: 'walk', words: 'hubv2_keys_step', heard: 'keyAction', chords: [{key: 'ArrowUp'}, {key: 'ArrowDown'}]},
    {id: 'open', group: 'walk', words: 'hubv2_keys_open', heard: 'keyAction', turns: true, chords: [{key: 'ArrowRight'}]},
    {id: 'close', group: 'walk', words: 'hubv2_keys_close', heard: 'keyAction', turns: true, chords: [{key: 'ArrowLeft'}]},
    {id: 'ends', group: 'walk', words: 'hubv2_keys_ends', heard: 'keyAction', chords: [{key: 'Home'}, {key: 'End'}]},
    {id: 'blocks', group: 'walk', words: 'hubv2_keys_blocks', heard: 'keyAction', chords: [{key: 'PageDown'}, {key: 'PageUp'}]},
    {id: 'letters', group: 'walk', words: 'hubv2_keys_typeahead', heard: 'isTypeAheadKey', chords: [{gesture: 'letters'}]},
    {id: 'show', group: 'walk', words: 'hubv2_keys_show', heard: 'keyAction', who: 'manager', chords: [{key: 'Enter'}]},
    {id: 'showspace', group: 'walk', words: 'hubv2_keys_show', heard: 'keyAction', who: 'reader',
        chords: [{key: 'Enter'}, {key: ' '}]},
    {id: 'mark', group: 'walk', words: 'hubv2_keys_mark', heard: 'keyAction', chords: [{key: 'Enter'}, {key: ' '}]},
    {id: 'menu', group: 'item', words: 'hubv2_keys_menu', heard: 'shortcutAction', who: 'manager',
        chords: [{key: 'F10', shift: true}, {key: 'ContextMenu'}, {gesture: 'rightclick'}]},
    {id: 'move', group: 'item', words: 'hubv2_keys_move', of: 'hubv2_cmd_moveto', heard: 'pointer', who: 'manager',
        chords: [{gesture: 'drag'}]},
    {id: 'pick', group: 'pick', words: 'hubv2_keys_pick', heard: 'pickGesture', who: 'manager',
        chords: [{key: ' '}, {gesture: 'click', mod: true}]},
    {id: 'pickon', group: 'pick', words: 'hubv2_keys_pickon', heard: 'pickGesture', who: 'manager',
        chords: [{key: 'ArrowUp', shift: true}, {key: 'ArrowDown', shift: true}]},
    {id: 'pickto', group: 'pick', words: 'hubv2_keys_pickto', heard: 'pointer', who: 'manager',
        chords: [{gesture: 'click', shift: true}]},
    {id: 'picklevel', group: 'pick', words: 'hubv2_keys_picklevel', heard: 'pickGesture', who: 'manager',
        chords: [{key: 'A', mod: true}]},
    {id: 'pickarea', group: 'pick', words: 'hubv2_keys_pickarea', heard: 'pointer', who: 'manager',
        chords: [{gesture: 'drag', shift: true}]},
    {id: 'palette', group: 'find', words: 'hubv2_commands', heard: 'shortcutAction', chords: [PALETTE_SHORTCUT]},
    {id: 'zoom', group: 'panes', words: 'hubv2_keys_zoom', heard: 'pointer', chords: [{gesture: 'wheel', mod: true}]},
    {id: 'resize', group: 'panes', words: 'hubv2_keys_resize', heard: 'keyWidth',
        chords: [{key: 'ArrowLeft'}, {key: 'ArrowRight'}]},
    {id: 'widest', group: 'panes', words: 'hubv2_keys_widest', heard: 'keyWidth', chords: [{key: 'Home'}, {key: 'End'}]},
    {id: 'firstwidth', group: 'panes', words: 'hubv2_keys_firstwidth', heard: 'Splitter', chords: [{gesture: 'doubleclick'}]},
    {id: 'hide', group: 'panes', words: 'hubv2_keys_hide', heard: 'Splitter', chords: [{key: 'Enter'}]},
    {id: 'escape', group: 'panes', words: 'hubv2_keys_escape', heard: 'escapeUse', chords: [{key: 'Escape'}]},
    {id: 'choose', group: 'link', words: 'hubv2_keys_choose', heard: 'keyAction', who: 'manager',
        chords: [{key: 'Enter'}, {key: ' '}]},
    {id: 'connect', group: 'link', words: 'hubv2_keys_connect', heard: 'pointer', who: 'manager', chords: [{gesture: 'drag'}]},
];

/** What else does what an action's key does. */
const ALSO: Partial<Record<ActionId, Chord[]>> = {edit: [{gesture: 'doubleclick'}], quicksibling: [{key: 'Insert'}]};

/** The keys a Mac's keyboards have not. */
const NOT_ON_A_MAC = ['Insert', 'ContextMenu'];

/** The other arrow, for a page written right to left. */
const TURNED: Record<string, string> = {ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft'};

/**
 * A key of the page turned round.
 *
 * @param {object} chord The chord.
 * @returns {object} It, with the other arrow when it is one that points to a side.
 */
const turned = (chord: Chord): Chord => ('key' in chord ? {...chord, key: TURNED[chord.key] ?? chord.key} : chord);

/**
 * What the registry reads to say whether somebody has an action at all: a competency they may manage or not, among siblings, with
 * children, in both panes. What it says of a moment, that nothing was moved yet, is no reason to leave a key out.
 *
 * @param {boolean} canmanage Whether they manage it.
 * @returns {object} What it reads.
 */
const sample = (canmanage: boolean): ActionContext => ({
    node: {id: 2, parentid: 1, canmanage, haschildren: true} as StructureNode,
    frameworkcanmanage: canmanage, linking: null, first: false, last: false, layout: 'both', empty: false, expanding: false,
    undoable: canmanage, findings: null,
});

/**
 * The row of an action. One that acts on a competency stands with what is done to it, as the undoing of its move does.
 *
 * @param {object} spec The action.
 * @returns {object} The row.
 */
const rowOf = (spec: ActionSpec): KeyRow => ({
    id: spec.id,
    group: spec.scope === 'node' || spec.id === 'undomove' ? 'item' : 'find',
    ...(spec.outlineonly ? {words: 'hubv2_keys_intree', of: spec.label} : {words: spec.label}),
    chords: [spec.shortcut as Shortcut, ...(ALSO[spec.id] ?? [])],
    heard: 'shortcutAction',
});

/**
 * Whether somebody can do what a chord says: a gesture of the mouse's takes one, and a key a keyboard that has it.
 *
 * @param {object} chord The chord.
 * @param {object} viewer For whom.
 * @returns {boolean} Whether they can.
 */
const isThere = (chord: Chord, {mac, pointer}: Viewer): boolean =>
    ('gesture' in chord ? pointer || chord.gesture === 'letters' : !mac || !NOT_ON_A_MAC.includes(chord.key));

/**
 * The rows of the list.
 *
 * @param {object} viewer For whom.
 * @returns {Array} The rows, in the order they are read.
 */
export const keyRows = (viewer: Viewer): KeyRow[] => {
    const context = sample(viewer.canmanage);
    const actions = ACTIONS.filter((spec) => spec.shortcut && actionState(spec.id, context) !== 'hidden');
    const other = OTHER_KEYS.filter(({who}) => who === undefined || (who === 'manager') === viewer.canmanage)
        .map((row): KeyRow => ({
            id: row.id, group: row.group, words: row.words, of: row.of, heard: row.heard,
            chords: row.turns && viewer.rtl ? row.chords.map(turned) : row.chords,
        }));
    const rows = [
        ...actions.filter((spec) => spec.scope === 'node').map(rowOf),
        ...other,
        ...actions.filter((spec) => spec.scope !== 'node').map(rowOf),
    ].map((row) => ({...row, chords: row.chords.filter((chord) => isThere(chord, viewer))}));
    return GROUPS.flatMap((group) => rows.filter((row) => row.group === group && row.chords.length > 0));
};

/** The word of a gesture. */
const GESTURES: Record<Gesture, string> = {
    letters: 'hubv2_keys_letters', click: 'hubv2_keys_click', doubleclick: 'hubv2_keys_doubleclick',
    rightclick: 'hubv2_keys_rightclick', drag: 'hubv2_keys_drag', wheel: 'hubv2_keys_wheel',
};

/**
 * A chord as a shortcut, its gesture or its space bar by the word.
 *
 * @param {object} chord The chord.
 * @param {object} labels The labels.
 * @returns {object} The shortcut.
 */
const named = (chord: Chord, labels: Labels): Shortcut => {
    if ('gesture' in chord) {
        return {key: labels[GESTURES[chord.gesture]], mod: chord.mod, shift: chord.shift};
    }
    return chord.key === ' ' ? {...chord, key: labels.hubv2_keys_space} : chord;
};

/**
 * How a chord is drawn, and how it is said.
 *
 * @param {object} chord The chord.
 * @param {boolean} mac Whether on a Mac.
 * @param {object} labels The labels.
 * @returns {object} Its caps, and its words for a screen reader.
 */
export const chordWords = (chord: Chord, mac: boolean, labels: Labels): {caps: string[], said: string} => {
    const shortcut = named(chord, labels);
    return {caps: shortcutCaps(shortcut, mac), said: spokenShortcut(shortcut, mac)};
};
