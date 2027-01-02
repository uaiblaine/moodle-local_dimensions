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
 * The rows of the list of the keys, as ShortcutsWindow.tsx draws them, for the Learning plans tab: which, and for whom.
 *
 * An action's key comes from commands.ts, under its own name, for whoever has the action. What is no action is OTHER: keys.test.ts
 * presses every row, and every key there is, so a new one joins the list or the test fails.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Chord, Viewer} from '../hubv2/shortcuts';
import type {KeysGroup} from '../hubv2/ShortcutsWindow';
import type {AccessWord} from '../hubv2/types';
import {COMPETENCY_ACTIONS, EDITS, TEMPLATE_ACTIONS, actionState} from './commands';
import type {PlanItem} from './commands';

/**
 * For whom the list is. `canmanage` is whether they manage a template, and `canedit` a competency of one; `courses`
 * is what they are told of courses.
 */
export type PlanViewer = Viewer & {canedit: boolean, courses: AccessWord};

/** What hears a row: keyCommand() or the walk of a list, the whole page, a divider (keyWidth is its keys' too), or the pointer. */
export type PlanHeard = 'keyCommand' | 'walk' | 'Splitter' | 'keyWidth' | 'pointer';

/** One row: what it does, in a string's key, how, and what hears it. */
export type PlanKeyRow = {id: string, words: string, chords: Chord[], heard: PlanHeard};

/** What says where the keys work (ShortcutsWindow.tsx `where`). */
export const WHERE = 'hubplans_keys_where';

/** The keys a Mac's keyboards have not. */
const NOT_ON_A_MAC = ['ContextMenu'];

/** The rows that are no action's, in their groups. */
const OTHER: Record<'walk' | 'item' | 'panes', (PlanKeyRow & {manager?: boolean, told?: boolean, turns?: boolean})[]> = {
    walk: [
        {id: 'step', words: 'hubv2_keys_step', heard: 'walk', chords: [{key: 'ArrowUp'}, {key: 'ArrowDown'}]},
        {id: 'ends', words: 'hubv2_keys_ends', heard: 'walk', chords: [{key: 'Home'}, {key: 'End'}]},
        {id: 'letters', words: 'hubplans_keys_letters', heard: 'walk', chords: [{gesture: 'letters'}]},
        {id: 'show', words: 'hubplans_keys_show', heard: 'keyCommand', chords: [{key: 'Enter'}, {key: ' '}]},
        {id: 'into', words: 'hubplans_keys_into', heard: 'keyCommand', turns: true, chords: [{key: 'ArrowRight'}]},
        {id: 'courses', words: 'hubplans_keys_courses', heard: 'keyCommand', told: true, turns: true,
            chords: [{key: 'ArrowRight'}]},
        {id: 'follow', words: 'hubplans_keys_follow', heard: 'keyCommand', told: true, chords: [{key: 'Enter'}, {key: ' '}]},
        {id: 'back', words: 'hubplans_keys_back', heard: 'keyCommand', told: true, turns: true, chords: [{key: 'ArrowLeft'}]},
        {id: 'out', words: 'hubplans_keys_out', heard: 'keyCommand', turns: true, chords: [{key: 'ArrowLeft'}, {key: 'Escape'}]},
    ],
    item: [
        {id: 'drag', words: 'hubplans_keys_drag', heard: 'pointer', manager: true, chords: [{gesture: 'drag'}]},
        {id: 'menu', words: 'hubv2_keys_menu', heard: 'keyCommand',
            chords: [{key: 'F10', shift: true}, {key: 'ContextMenu'}, {gesture: 'rightclick'}]},
        {id: 'undo', words: 'hubplans_keys_undo', heard: 'keyCommand', manager: true, chords: [{key: 'Z', mod: true}]},
    ],
    panes: [
        {id: 'resize', words: 'hubv2_keys_resize', heard: 'keyWidth', chords: [{key: 'ArrowLeft'}, {key: 'ArrowRight'}]},
        {id: 'widest', words: 'hubv2_keys_widest', heard: 'keyWidth', chords: [{key: 'Home'}, {key: 'End'}]},
        {id: 'firstwidth', words: 'hubv2_keys_firstwidth', heard: 'Splitter', chords: [{gesture: 'doubleclick'}]},
        {id: 'hide', words: 'hubv2_keys_hide', heard: 'Splitter', chords: [{key: 'Enter'}]},
        {id: 'keys', words: 'hubv2_keys', heard: 'keyCommand', chords: [{key: '?'}]},
    ],
};

/** The other arrow, for a page written right to left. */
const TURNED: Record<string, string> = {ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft'};

/**
 * The rows of the actions that have a key, for whoever has them.
 *
 * @param {object} viewer For whom.
 * @returns {Array} The rows.
 */
const actionRows = ({canmanage, canedit, courses}: PlanViewer): PlanKeyRow[] => {
    const items: PlanItem[] = [{kind: 'template', visible: true, canmanage},
        {kind: 'competency', canmanage, canedit, at: 1, count: 3, inplan: true, putback: true, courses}];
    return [TEMPLATE_ACTIONS, COMPETENCY_ACTIONS].flatMap((specs, index) => specs.flatMap((spec): PlanKeyRow[] =>
        (spec.shortcut && actionState(spec.id, items[index]) === 'enabled' ? [{
            id: spec.id, words: spec.label, heard: 'keyCommand',
            chords: [spec.shortcut, ...(Object.values(EDITS).includes(spec.id) ? [{gesture: 'doubleclick' as const}] : [])],
        }] : [])));
};

/**
 * The groups of the list.
 *
 * @param {object} viewer For whom.
 * @returns {Array} The groups, in the order they are read.
 */
export const keyGroups = (viewer: PlanViewer): (KeysGroup & {rows: PlanKeyRow[]})[] => {
    const {canmanage, courses, mac, rtl, pointer} = viewer;
    /**
     * A row with what this person can do of it: a gesture of the mouse's takes one, and a key a keyboard that has it.
     *
     * @param {object} row The row.
     * @param {boolean} turns Whether its arrow turns with the page.
     * @returns {object} The row.
     */
    const theirs = (row: PlanKeyRow, turns: boolean = false): PlanKeyRow => ({
        id: row.id, words: row.words, heard: row.heard,
        chords: row.chords
            .filter((chord) => ('gesture' in chord ? pointer || chord.gesture === 'letters'
                : !mac || !NOT_ON_A_MAC.includes(chord.key)))
            .map((chord) => (turns && rtl && 'key' in chord ? {...chord, key: TURNED[chord.key] ?? chord.key} : chord)),
    });
    const other = Object.entries(OTHER).map(([id, rows]) => ({id,
        rows: rows.filter(({manager, told}) => (!manager || canmanage) && (!told || courses !== 'none'))
            .map((row) => theirs(row, row.turns))}));
    return other.map(({id, rows}) => ({
        id, words: id === 'panes' ? 'hubplans_keys_panes' : `hubv2_keys_group_${id}`,
        rows: [...(id === 'item' ? actionRows(viewer).map((row) => theirs(row)) : []), ...rows]
            .filter(({chords}) => chords.length > 0),
    }));
};
