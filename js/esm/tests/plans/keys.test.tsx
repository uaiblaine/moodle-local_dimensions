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
 * Tests of the plans tab's list of the keys: every row is pressed and heard, and every key that is heard is in a row.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {isTypeAheadKey} from '../../src/hubv2/keynav';
import type {KeyPress} from '../../src/hubv2/keynav';
import type {Chord} from '../../src/hubv2/shortcuts';
import ShortcutsWindow from '../../src/hubv2/ShortcutsWindow';
import Splitter from '../../src/hubv2/Splitter';
import {COMPETENCY_ACTIONS, EDITS, TEMPLATE_ACTIONS, actionState, keyCommand} from '../../src/plans/commands';
import type {PlanPane} from '../../src/plans/commands';
import {WHERE, keyGroups} from '../../src/plans/keys';
import type {PlanKeyRow, PlanViewer} from '../../src/plans/keys';
import {LABELS} from './parts';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const MANAGER: PlanViewer = {canmanage: true, canedit: true, courses: 'all', mac: false, rtl: false, pointer: true};
const READER: PlanViewer = {...MANAGER, canmanage: false, canedit: false};
const VIEWERS: [string, PlanViewer][] = [
    ['a manager', MANAGER], ['a manager on a Mac', {...MANAGER, mac: true}], ['a manager, right to left', {...MANAGER, rtl: true}],
    ['a manager with a finger', {...MANAGER, pointer: false}], ['a reader', READER],
    ['who is told of no course', {...MANAGER, courses: 'none'}],
];
const PANES: PlanPane[] = ['list', 'competencies', 'courses'];
const WALKS = ['ArrowUp', 'ArrowDown', 'Home', 'End'];

/** What each row that is no action's asks for. */
const ASKS: Record<string, string> = {show: 'select', into: 'into', out: 'out', menu: 'menu', undo: 'undo', keys: 'keys'};

/** What a key asks for that two rows tell: on a competency with nothing open under it "back" leads out. */
const BOTH: Record<string, string> = {out: 'back'};

const rowsFor = (viewer: PlanViewer): PlanKeyRow[] => keyGroups(viewer).flatMap(({rows}) => rows);
const pressOf = (chord: Chord, mac: boolean): KeyPress => ({key: 'key' in chord ? chord.key : '', altKey: !!('key' in chord
    && chord.alt), shiftKey: !!chord.shift, ctrlKey: !!chord.mod && !mac, metaKey: !!chord.mod && mac});

/** Whether a divider takes what is done to it. */
const onDivider = (rtl: boolean, does: (divider: HTMLElement) => void): boolean => {
    const effect = jest.fn();
    const {unmount} = render(<Splitter label="Panel" controls="p" side="end" width={360} rtl={rtl} onWidth={effect} onReset={effect}
        onToggle={effect} bounds={() => ({initial: 360, minimum: 280, maximum: 640, step: 24, room: 600})} />);
    does(screen.getByRole('separator'));
    unmount();
    return effect.mock.calls.length > 0;
};

const works = (row: PlanKeyRow, chord: Chord, viewer: PlanViewer): boolean => {
    const press = pressOf(chord, viewer.mac);
    if (row.heard === 'Splitter' || row.heard === 'keyWidth') {
        return onDivider(viewer.rtl, (divider) => ('gesture' in chord ? fireEvent.doubleClick(divider)
            : fireEvent.keyDown(divider, press)));
    }
    if ('gesture' in chord) {
        // What a drag does is rowdrag.test.tsx's.
        return {letters: isTypeAheadKey({key: 'a'}), drag: row.id === 'drag', rightclick: row.id === 'menu',
            doubleclick: Object.values(EDITS).some((id) => id === row.id)}[chord.gesture as string] ?? false;
    }
    return row.heard === 'walk' ? WALKS.includes(chord.key)
        : PANES.some((pane) => [ASKS[row.id] ?? row.id, BOTH[row.id]].includes(keyCommand(press, pane, viewer.rtl) ?? ''));
};

describe.each(VIEWERS)('the list for %s', (_, viewer) => {
    it('says nothing that does not work', () => {
        const rows = rowsFor(viewer);
        expect(rows.length).toBeGreaterThan(8);
        expect(rows.flatMap((row) => row.chords.filter((chord) => !works(row, chord, viewer)).map((chord) => [row.id, chord])))
            .toEqual([]);
    });

    it('leaves out nothing that works', () => {
        const keys = ['Enter', ' ', 'Escape', 'Delete', 'ContextMenu', 'F10', 'F2', 'ArrowLeft', 'ArrowRight', 'Insert', 'z', '?',
            'k', ...WALKS];
        const rows = rowsFor(viewer);
        const ids = rows.map(({id}) => ASKS[id] ?? id);
        const held = [{}, {altKey: true}, {shiftKey: true}, {ctrlKey: true}, {altKey: true, shiftKey: true}];
        const missing = keys.flatMap((key) => held.map((modifiers) => ({key, ...modifiers})))
            .flatMap((press) => PANES.map((pane) => keyCommand(press, pane, viewer.rtl))
            .filter((command) => command !== null && !ids.includes(command)));
        // Who only reads is told of no key that changes something.
        const WRITES = ['edit', 'delete', 'editcompetency', 'remove', 'undo', 'moveup', 'movedown'];
        // And who is told of no course, of none that walks them.
        const COURSES = ['courses', 'back', 'follow'];
        expect([...new Set(missing)].sort()).toEqual([...(viewer.canmanage ? [] : WRITES),
            ...(viewer.courses === 'none' ? COURSES : [])].sort());
    });
});

describe('who is told of what', () => {
    it('has a row for every action with a key, for whoever has the action', () => {
        const keyed = [...TEMPLATE_ACTIONS, ...COMPETENCY_ACTIONS].filter(({shortcut}) => shortcut);
        expect(keyed.length).toBe(6);
        const ids = rowsFor(MANAGER).map(({id}) => id);
        keyed.forEach(({id}) => expect(ids).toContain(id));
        expect(rowsFor({...READER, canedit: true}).map(({id}) => id)).toContain('editcompetency');
        // The control: that one is theirs by the structure's right alone.
        expect(actionState('editcompetency', {kind: 'competency', canmanage: false, canedit: true, at: 0, count: 1,
            inplan: true, putback: true, courses: 'none'}))
            .toBe('enabled');
    });

    it('tells a finger of no gesture of the mouse\'s, and a Mac of no key it has not', () => {
        expect(rowsFor({...MANAGER, pointer: false}).flatMap(({chords}) => chords).filter((chord) => 'gesture' in chord))
            .toEqual([{gesture: 'letters'}]);
        expect(JSON.stringify(rowsFor({...MANAGER, mac: true}))).not.toContain('ContextMenu');
        expect(JSON.stringify(rowsFor(MANAGER))).toContain('ContextMenu');
    });

    it('is drawn by the window of the keys, every word of it a string there is', () => {
        render(<ShortcutsWindow labels={LABELS} viewer={{...MANAGER, mac: true}} groups={keyGroups({...MANAGER, mac: true})}
            where={WHERE} onClose={jest.fn()} onLostFocus={jest.fn()} />);
        expect(screen.getAllByRole('table')).toHaveLength(3);
        expect(screen.getByRole('dialog')).toHaveTextContent('keys_where');
    });
});
