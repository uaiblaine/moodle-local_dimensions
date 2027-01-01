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
/**
 * Tests for the list of the keys: that every row works, that nothing that works is missing, who is told of what, and where "?" asks
 * for it.
 *
 * The list is compared with what hears the keys, both ways, and never with itself. The mouse's gestures are heard by what gives the
 * browser's own events their meaning.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {startsArea} from '../../src/hubv2/areapick';
import {ACTIONS, actionState, shortcutAction} from '../../src/hubv2/commands';
import type {ActionId, Shortcut} from '../../src/hubv2/commands';
import {escapeUse} from '../../src/hubv2/escape';
import {isSecondPress, isTextField, withinReach} from '../../src/hubv2/gestures';
import {isTypeAheadKey, keyAction} from '../../src/hubv2/keynav';
import type {KeyPress, NavItem} from '../../src/hubv2/keynav';
import {clickGesture, pickGesture} from '../../src/hubv2/multiselect';
import {keyWidth} from '../../src/hubv2/panewidth';
import {ZOOM_KEYS, asksForKeys, keyRows} from '../../src/hubv2/shortcuts';
import type {Chord, Gesture, KeyRow, Viewer} from '../../src/hubv2/shortcuts';
import Splitter from '../../src/hubv2/Splitter';

const MANAGER: Viewer = {canmanage: true, mac: false, rtl: false, pointer: true};
const VIEWERS: [string, Viewer][] = [
    ['a manager', MANAGER], ['a manager on a Mac', {...MANAGER, mac: true}], ['a manager, right to left', {...MANAGER, rtl: true}],
    ['a manager with a finger', {...MANAGER, pointer: false}], ['a reader', {...MANAGER, canmanage: false}],
    ['a reader on a Mac, right to left', {canmanage: false, mac: true, rtl: true, pointer: true}],
];

/** A walk in which every key has somewhere to go: the framework, a competency, an open one with a child, and one after it. */
const ORDER: NavItem[] = [
    {key: 'f', parent: null, kind: 'framework', id: 0, expandable: true, expanded: true},
    {key: 'c0', parent: 'f', kind: 'competency', id: 9, expandable: false, expanded: false, block: true},
    {key: 'c1', parent: 'f', kind: 'competency', id: 1, expandable: true, expanded: true},
    {key: 'c2', parent: 'c1', kind: 'competency', id: 2, expandable: false, expanded: false},
    {key: 'c3', parent: 'f', kind: 'competency', id: 3, expandable: false, expanded: false, block: true},
];
const BOUNDS = {initial: 360, minimum: 280, maximum: 640, step: 24, room: 600};

/**
 * A chord as the browser tells it.
 *
 * @param {object} chord The chord.
 * @param {boolean} mac Whether on a Mac.
 * @returns {object} The key and its modifiers.
 */
const pressOf = (chord: Shortcut, mac: boolean): Required<KeyPress> => ({
    key: chord.key.length === 1 ? chord.key.toLowerCase() : chord.key, altKey: !!chord.alt, shiftKey: !!chord.shift,
    ctrlKey: !!chord.mod && !mac, metaKey: !!chord.mod && mac,
});

/** What takes each gesture. */
const GESTURES: Record<Gesture, (held: {mod?: boolean, shift?: boolean}) => boolean> = {
    letters: () => ['a', 'É', '7'].every((key) => isTypeAheadKey({key})),
    click: ({mod = false, shift = false}) =>
        clickGesture({ctrlKey: mod, metaKey: false, shiftKey: shift, altKey: false}) === (shift ? 'extend' : 'toggle'),
    doubleclick: () => isSecondPress({id: 1, x: 5, y: 5, at: 0, linking: false}, {id: 1, x: 6, y: 5, at: 200, linking: false}),
    rightclick: () => !isTextField(document.createElement('li')),
    drag: ({shift = false}) => (shift
        ? startsArea({pointer: 'mouse', button: 0, shift, other: false, tool: false, may: true, onmap: true})
        : !withinReach({x: 0, y: 0}, {x: 0, y: 12})),
    wheel: ({mod}) => mod === true && ZOOM_KEYS.includes('Control') && ZOOM_KEYS.includes('Meta'),
};

/**
 * A divider, and whether anything done to it has an effect.
 *
 * @param {Viewer} viewer For whom.
 * @returns {object} What does something to it, and its end.
 */
const divider = (viewer: Viewer): {hears: (act: (element: HTMLElement) => void) => boolean, unmount: () => void} => {
    const effect = jest.fn();
    const {unmount} = render(<Splitter label="Panel" controls="p" side="end" width={360} bounds={() => BOUNDS}
        rtl={viewer.rtl} onWidth={effect} onReset={effect} onToggle={effect} />);
    return {unmount, hears: (act) => {
        effect.mockClear();
        act(screen.getByRole('separator'));
        return effect.mock.calls.length > 0;
    }};
};

/**
 * Whether what a row names hears one of its chords.
 *
 * @param {object} row The row.
 * @param {object} chord The chord.
 * @param {object} viewer For whom.
 * @returns {boolean} Whether it does.
 */
const works = (row: KeyRow, chord: Chord, viewer: Viewer): boolean => {
    if (row.heard === 'Splitter') {
        const {hears, unmount} = divider(viewer);
        const heard = hears((element) => ('gesture' in chord ? chord.gesture === 'doubleclick' && fireEvent.doubleClick(element)
            : fireEvent.keyDown(element, pressOf(chord, viewer.mac))));
        unmount();
        return heard;
    }
    if ('gesture' in chord) {
        return GESTURES[chord.gesture](chord);
    }
    const press = pressOf(chord, viewer.mac);
    switch (row.heard) {
        case 'keyAction':
            return (keyAction(ORDER, 'c1', press, viewer.rtl)?.type ?? 'none') !== 'none';
        case 'pickGesture':
            return pickGesture(press) !== null;
        case 'shortcutAction':
            return shortcutAction(press, 'outline') === ACTIONS.find((spec) => spec.id === row.id)?.id
                || shortcutAction(press, 'map') === row.id;
        case 'keyWidth':
            return keyWidth(BOUNDS, {side: 'start', rtl: viewer.rtl}, chord.key, 360) !== null;
        case 'escapeUse':
            return chord.key === 'Escape'
                && escapeUse({layer: false, field: false, move: false, area: false, picks: true, expanded: true}) === 'picks';
        default:
            return false;
    }
};

/** The keys there are to press: the named ones, and every letter, digit and sign a keyboard prints. */
const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Tab', 'Escape',
    'Backspace', 'Delete', 'Insert', 'ContextMenu', ...Array.from({length: 12}, (_, index) => `F${index + 1}`),
    ...Array.from({length: 95}, (_, index) => String.fromCharCode(32 + index)).filter((key) => key === key.toLowerCase())];

/** Each of them under every set of modifiers. */
const HELD = [false, true];
const UNIVERSE: Required<KeyPress>[] = KEYS.flatMap((key) => HELD.flatMap((altKey) => HELD.flatMap((ctrlKey) =>
    HELD.flatMap((metaKey) => HELD.map((shiftKey) => ({key, altKey, ctrlKey, metaKey, shiftKey}))))));

/** What works and no row says, each for a reason. */
const ALIASES: [string, (press: Required<KeyPress>, mac: boolean) => boolean][] = [
    // Whoever comes from the other platform has its hand there. The row says the key this one is known by.
    ['Ctrl for Cmd on a Mac, Cmd for Ctrl elsewhere, or both', ({ctrlKey, metaKey}, mac) => (mac ? ctrlKey : metaKey)],
    ['the keys a Mac has not', ({key}, mac) => mac && ['Insert', 'ContextMenu'].includes(key)],
    // The keyboard's language decides whether "?" takes Shift.
    ['Shift with "?"', ({key, shiftKey}) => key === '?' && shiftKey],
];

/**
 * Whether some row says a key.
 *
 * @param {Array} rows The rows.
 * @param {object} press The key.
 * @param {boolean} mac Whether on a Mac.
 * @returns {boolean} Whether one does.
 */
const said = (rows: KeyRow[], press: Required<KeyPress>, mac: boolean): boolean => rows.some((row) => row.chords.some((chord) =>
    !('gesture' in chord) && JSON.stringify(Object.entries(pressOf(chord, mac)).sort())
        === JSON.stringify(Object.entries(press).sort())));

/**
 * What a key is, for a failure to name it.
 *
 * @param {object} press The key.
 * @returns {string} It.
 */
const nameOf = (press: Required<KeyPress>): string => [press.ctrlKey && 'Ctrl', press.metaKey && 'Meta', press.altKey && 'Alt',
    press.shiftKey && 'Shift', press.key].filter(Boolean).join('+');

describe.each(VIEWERS)('the list for %s', (_, viewer) => {
    const rows = keyRows(viewer);

    it('says nothing that does not work', () => {
        const dead = rows.flatMap((row) => row.chords.filter((chord) => !works(row, chord, viewer))
            .map((chord) => [row.id, chord]));
        expect(rows.length).toBeGreaterThan(10);
        expect(dead).toEqual([]);
    });

    it('leaves nothing out that works', () => {
        const actions = viewer.canmanage ? null : new Set(rows.map((row) => row.id));
        /**
         * Whether the panes take a key, for this viewer.
         *
         * @param {object} press The key.
         * @returns {boolean} Whether they do.
         */
        const heard = (press: Required<KeyPress>): boolean => {
            const commands = (['outline', 'map'] as const).map((pane) => shortcutAction(press, pane))
                .filter((command) => command !== null && (actions === null || actions.has(command)));
            return commands.length > 0 || keyAction(ORDER, 'c1', press, viewer.rtl) !== null
                || (viewer.canmanage && pickGesture(press) !== null);
        };
        const missing = UNIVERSE.filter((press) => heard(press) && !said(rows, press, viewer.mac)
            && !ALIASES.some(([, is]) => is(press, viewer.mac)));
        expect(missing.map(nameOf)).toEqual([]);
        // The control: the panes do hear keys here.
        expect(UNIVERSE.filter(heard).length).toBeGreaterThan(viewer.canmanage ? 25 : 12);
    });

    it('leaves nothing out that works on a divider, and does not take a row of the panes for one of its own', () => {
        const own = rows.filter((row) => ['keyWidth', 'Splitter'].includes(row.heard));
        const {hears, unmount} = divider(viewer);
        const heard = UNIVERSE.filter((press) => hears((element) => fireEvent.keyDown(element, press)));
        expect(heard.length).toBeGreaterThan(4);
        expect(heard.filter((press) => !said(own, press, viewer.mac)).map(nameOf)).toEqual([]);
        // Its one gesture that is no drag. A finger has none.
        const doubled = hears((element) => fireEvent.doubleClick(element));
        expect([doubled, own.some((row) => row.chords.some((chord) => 'gesture' in chord && chord.gesture === 'doubleclick'))])
            .toEqual([true, viewer.pointer]);
        unmount();
    });
});

describe('who is told of what', () => {
    const ids = (viewer: Partial<Viewer>): string[] => keyRows({...MANAGER, ...viewer}).map((row) => row.id);

    it('tells whoever only reads of nothing that changes the structure, and a manager of all of it', () => {
        const WRITES = ['edit', 'rename', 'quicksibling', 'quickchild', 'moveup', 'movedown', 'delete', 'menu', 'move', 'undomove',
            'pick', 'pickon', 'pickto', 'picklevel', 'pickarea'];
        expect(ids({canmanage: false}).filter((id) => WRITES.includes(id))).toEqual([]);
        expect(ids({}).filter((id) => WRITES.includes(id)).sort()).toEqual([...WRITES].sort());
        expect(ids({canmanage: false})).toEqual(['step', 'open', 'close', 'ends', 'blocks', 'letters', 'showspace', 'mark',
            'palette', 'nextfinding', 'prevfinding', 'shortcuts', 'zoom', 'resize', 'widest', 'firstwidth', 'hide', 'escape']);
    });

    it('has a row for every action with a key, under its own name', () => {
        const rows = keyRows(MANAGER);
        const keyed = ACTIONS.filter((spec) => spec.shortcut);
        expect(keyed.length).toBeGreaterThan(8);
        keyed.forEach((spec) => {
            const row = rows.find(({id}) => id === spec.id);
            expect(row?.chords[0]).toEqual(spec.shortcut);
            expect([row?.words, row?.of]).toEqual(spec.outlineonly ? ['hubv2_keys_intree', spec.label] : [spec.label, undefined]);
        });
        expect(actionState('delete' as ActionId, {node: null, frameworkcanmanage: true, linking: null, first: false, last: false,
            layout: 'both', empty: false, expanding: false})).toBe('hidden');
    });

    it('tells of the mouse beside the key that does the same, and of none of it where only a finger points', () => {
        const chords = (viewer: Partial<Viewer>, id: string): Chord[] =>
            keyRows({...MANAGER, ...viewer}).find((row) => row.id === id)?.chords ?? [];
        expect(chords({}, 'edit')).toEqual([{key: 'Enter', alt: true}, {gesture: 'doubleclick'}]);
        expect(chords({}, 'menu')).toEqual([{key: 'F10', shift: true}, {key: 'ContextMenu'}, {gesture: 'rightclick'}]);
        expect(chords({}, 'move')).toEqual([{gesture: 'drag'}]);
        const finger = keyRows({...MANAGER, pointer: false});
        expect(finger.flatMap((row) => row.chords).filter((chord) => 'gesture' in chord)).toEqual([{gesture: 'letters'}]);
        expect(finger.every((row) => row.chords.length > 0)).toBe(true);
        expect(finger.map((row) => row.id)).not.toContain('move');
        expect(finger.find((row) => row.id === 'edit')?.chords).toEqual([{key: 'Enter', alt: true}]);
    });

    it('turns the arrow that opens with the page, and leaves out what a Mac has no key for', () => {
        const opens = (viewer: Partial<Viewer>): Chord[] | undefined =>
            keyRows({...MANAGER, ...viewer}).find((row) => row.id === 'open')?.chords;
        expect([opens({}), opens({rtl: true})]).toEqual([[{key: 'ArrowRight'}], [{key: 'ArrowLeft'}]]);
        const keys = keyRows({...MANAGER, mac: true}).flatMap((row) => row.chords)
            .map((chord) => ('key' in chord ? chord.key : ''));
        expect(keys).not.toContain('Insert');
        expect(keys).not.toContain('ContextMenu');
        expect(keys).toContain('F10');
    });
});

describe('where "?" asks for the list', () => {
    const at = (html: string): Element => {
        document.body.innerHTML = html;
        return document.querySelector('.here') as Element;
    };
    const asks = (html: string, key: KeyPress = {key: '?', shiftKey: true}): boolean => asksForKeys(key, at(html));

    it('is any item of either pane, one that is no competency too, and the buttons of the bar', () => {
        ['<li role="treeitem" class="here">Structure</li>', '<li role="treeitem" class="here">Load more</li>',
            '<div class="react-flow__node here"></div>', '<li role="treeitem"><input type="checkbox" class="here"></li>',
            '<div data-region="hub-bar"><button class="here"></button></div>'].forEach((html) => expect(asks(html)).toBe(true));
    });

    it('is no text field, the bar\'s and the tree\'s own among them', () => {
        ['<div data-region="hub-bar"><input type="text" role="combobox" class="here"></div>',
            '<div data-region="hub-bar"><input type="search" class="here"></div>',
            '<li role="treeitem"><input type="text" class="here"></li>'].forEach((html) => expect(asks(html)).toBe(false));
    });

    it('is nowhere else on the page, and is asked with nothing but that key', () => {
        ['<aside><button class="here"></button></aside>', '<p class="here"></p>',
            '<div role="menu"><button role="menuitem" class="here"></button></div>'].forEach((html) =>
            expect(asks(html)).toBe(false));
        expect(asks('<li role="treeitem" class="here"></li>', {key: '?', ctrlKey: true})).toBe(false);
        expect(asks('<li role="treeitem" class="here"></li>', {key: 'F8'})).toBe(false);
    });
});
