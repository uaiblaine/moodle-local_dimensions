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
 * Tests for the pointer's gestures on an item: the two presses of a double click, how far one goes before it is no click, and whose
 * press it is.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {
    REACH, cameUnder, isSecondPress, isTextField, ownsPress, pressAfter, readLinkPress, withinReach,
} from '../../src/hubv2/gestures';
import type {Press} from '../../src/hubv2/gestures';

const first: Press = {id: 5, x: 100, y: 40, at: 1000, linking: false};

describe('isSecondPress', () => {
    it('is a press on the same item, at the same place, soon after', () => {
        expect(isSecondPress(first, {...first, x: 102, at: 1200})).toBe(true);
        expect(isSecondPress(null, first)).toBe(false);
        expect(isSecondPress(first, {...first, id: 6, at: 1200})).toBe(false);
        expect(isSecondPress(first, {...first, x: 140, at: 1200})).toBe(false);
        expect(isSecondPress(first, {...first, y: 60, at: 1200})).toBe(false);
        expect(isSecondPress(first, {...first, at: 1501})).toBe(false);
    });
});

describe('withinReach', () => {
    it('is five pixels either way, along each side', () => {
        expect(withinReach({x: 100, y: 40}, {x: 105, y: 35})).toBe(true);
        expect(withinReach({x: 100, y: 40}, {x: 106, y: 40})).toBe(false);
        expect(withinReach({x: 100, y: 40}, {x: 100, y: 34})).toBe(false);
    });
});

describe('the map\'s ground', () => {
    it('pans only past the five pixels a hand that means to stay still may go: a press on a card or a line until then', () => {
        // React Flow draws nothing in jsdom. By default it pans from the first pixel, and no click comes after that.
        const hub = readFileSync(join(__dirname, '../../src/hubv2/Hub.tsx'), 'utf8');
        expect(hub).toMatch(/<ReactFlow<[^]*?\bpaneDragThreshold=\{REACH\}[^]*?<Background/);
        expect(hub).toMatch(/import \{[^}]*\bREACH\b[^}]*\} from '\.\/gestures'/);
        expect(withinReach({x: 0, y: 0}, {x: REACH, y: 0})).toBe(true);
        expect(withinReach({x: 0, y: 0}, {x: REACH + 1, y: 0})).toBe(false);
    });
});

describe('a press that linked two', () => {
    const linked = {...first, linking: true};

    it('has the next one at the same point and at once for its second, whatever item lies there by then', () => {
        expect(isSecondPress(linked, {...linked, id: 6, at: 1120})).toBe(true);
        // Controls: later, or elsewhere, it is a press; and of a click that linked nobody only the same item is.
        expect(isSecondPress(linked, {...linked, id: 6, at: 1600})).toBe(false);
        expect(isSecondPress(linked, {...linked, id: 6, at: 1120, x: first.x + 40})).toBe(false);
        expect(isSecondPress(first, {...first, id: 6, at: 1120})).toBe(false);
        // The mode may be over by then, and the double click is no editor's.
        expect(pressAfter(linked, {...first, id: 6, at: 1120}).linking).toBe(true);
    });

    it('has another item that came under a pointer that is still for nobody\'s, however late', () => {
        const next = {...linked, id: 6, at: 9000};
        expect(cameUnder(linked, next, true)).toBe(true);
        // Controls: the person did something meanwhile, went elsewhere, or presses the same one again.
        expect(cameUnder(linked, next, false)).toBe(false);
        expect(cameUnder(linked, {...next, y: first.y + 40}, true)).toBe(false);
        expect(cameUnder(linked, {...next, id: first.id}, true)).toBe(false);
        expect(cameUnder(first, next, true)).toBe(false);
        expect(cameUnder(null, next, true)).toBe(false);
    });

    // The next press at the same point: of which item and how long after; whether the mode is on, somebody is chosen and nothing
    // was done meanwhile.
    it.each<[string, number, number, [boolean, boolean, boolean], ReturnType<typeof readLinkPress>]>([
        ['a double click whose first press moved the rows chooses and no more', 6, 120, [true, true, true], 'echo'],
        ['and one that ended the mode presses nothing after it', 6, 120, [false, false, true], 'echo'],
        ['nor does one on the same item', 5, 120, [false, false, true], 'echo'],
        ['later, with the mode over, it is a press like any other', 5, 900, [false, false, true], null],
        ['one on the same item lets go of it', 5, 900, [true, true, true], 'press'],
        ['one on what came there is not joined to the one chosen', 6, 900, [true, true, true], 'strayed'],
        ['unless the person brought it there', 6, 900, [true, true, false], 'press'],
        ['or nobody is chosen: it is chosen itself', 6, 900, [true, false, true], 'press'],
    ])('%s', (name, id, later, [on, chosen, still], read) => {
        expect(readLinkPress(linked, {...linked, id, at: linked.at + later, linking: on}, {on, chosen, still})).toBe(read);
    });

    it('that came to nothing is followed by one on the item that is there now, which counts', () => {
        const next = {...linked, id: 6, at: 2000};
        const hand = {on: true, chosen: true, still: true};
        expect(readLinkPress(linked, next, hand)).toBe('strayed');
        expect(readLinkPress(pressAfter(linked, next), {...next, at: 3000}, hand)).toBe('press');
    });
});

describe('pressAfter', () => {
    it('keeps the double click whose first press linked two as the mode\'s', () => {
        expect(pressAfter({...first, linking: true}, {...first, at: 1200}).linking).toBe(true);
        // Control: a later press is a new one.
        expect(pressAfter({...first, linking: true}, {...first, at: 3000}).linking).toBe(false);
        expect(pressAfter(null, first)).toEqual(first);
    });
});

describe('an element inside an item', () => {
    document.body.innerHTML = `<ul><li><label><input type="checkbox" id="box"></label>
        <span class="local-dimensions-hubv2-otoggle-on"><i id="chevron"></i></span><span id="name">Name</span>
        <div role="toolbar"><span id="gap"></span><button><i id="glyph"></i></button></div></li>
        <li class="local-dimensions-hubv2-oeditor"><input type="text" id="field"></li></ul>`;
    const at = (id: string): Element => document.getElementById(id) as Element;

    it('keeps its press when it is a control, the chevron, the toolbar or the inline editor', () => {
        ['box', 'chevron', 'gap', 'glyph', 'field'].forEach((id) => expect(ownsPress(at(id))).toBe(true));
        expect(ownsPress(at('name'))).toBe(false);
    });

    it('keeps the browser\'s menu in a text field alone', () => {
        expect(isTextField(at('field'))).toBe(true);
        ['box', 'chevron', 'name', 'glyph'].forEach((id) => expect(isTextField(at(id))).toBe(false));
    });
});
