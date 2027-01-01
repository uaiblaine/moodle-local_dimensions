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
 * Tests for the set of picks: who may pick, what a click with a key held asks, what is added and let go of, and which closed
 * branches hold some.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {navOrder} from '../../src/hubv2/keynav';
import {NONE, addTo, clickGesture, extend, heldInside, mayPick, release, toggle} from '../../src/hubv2/multiselect';
import {ROOT, createTree, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

/**
 * A competency.
 *
 * @param {number} id The id.
 * @param {number} parentid Its parent.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT): StructureNode =>
    ({id, parentid, shortname: `C${id}`, haschildren: true, canmanage: true} as StructureNode);

/**
 * 1, 2 and 3; 1 is open with 11, closed, that holds 111, and 12.
 *
 * @returns {object} The tree.
 */
const sample = () => {
    let tree = createTree({items: [node(1), node(2), node(3)], total: 3});
    tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1)], total: 2});
    tree = insertChildren(tree, 11, {items: [node(111, 11)], total: 1});
    return setExpanded(tree, 1, true);
};

describe('who may pick', () => {
    it('is a manager, while a press means nothing else', () => {
        expect([mayPick(true, false), mayPick(false, false), mayPick(true, true)]).toEqual([true, false, false]);
    });
});

describe('a click on an item', () => {
    const KEYS = {ctrlKey: false, metaKey: false, shiftKey: false, altKey: false};

    it.each([
        ['alone selects', {}, null],
        ['with Ctrl picks one', {ctrlKey: true}, 'toggle'],
        ['with Cmd does too', {metaKey: true}, 'toggle'],
        ['with Shift extends', {shiftKey: true}, 'extend'],
        ['with Shift and Ctrl extends, since the picks are added to either way', {shiftKey: true, ctrlKey: true}, 'extend'],
        ['with Alt is the browser\'s', {altKey: true, ctrlKey: true}, null],
    ])('%s', (_, held, gesture) => {
        expect(clickGesture({...KEYS, ...held})).toBe(gesture);
    });

    it('picks with no key while a press picks, and goes on extending with Shift', () => {
        expect([{}, {ctrlKey: true}, {altKey: true}, {shiftKey: true}].map((held) => clickGesture({...KEYS, ...held}, true)))
            .toEqual(['toggle', 'toggle', 'toggle', 'extend']);
        expect(clickGesture(KEYS, false)).toBeNull();
    });
});

describe('what is let go of', () => {
    const order = navOrder(sample());

    it('is what was acted on, and the rest stays', () => {
        const picked = [3, 11, 1].reduce(toggle, NONE);
        expect(release(picked, [11, 99])).toEqual({ids: [3, 1], anchor: 1, base: [3, 1]});
        expect(release(picked, [99])).toBe(picked);
    });

    it('comes back by no range drawn later from the same anchor', () => {
        // 1 and then 2 to 3: 1 was picked before the range, and is what a move acted on.
        const range = extend(toggle(toggle(NONE, 1), 2), order, null, 3);
        expect(range.ids).toEqual([1, 2, 3]);
        const left = release(range, [1]);
        expect(extend(left, order, null, 3).ids).toEqual([2, 3]);
    });

    it('takes the anchor with it, and a range then starts where the person is', () => {
        const left = release(toggle(toggle(NONE, 3), 1), [1]);
        expect(left.anchor).toBeNull();
        expect(extend(left, order, 11, 12).ids).toEqual([3, 11, 12]);
    });
});

describe('what is added', () => {
    it('is what is new of it, the anchor kept', () => {
        const picked = toggle(NONE, 2);
        expect(addTo(picked, [2, 3])).toEqual({ids: [2, 3], anchor: 2, base: [2, 3]});
        expect(addTo(picked, [2])).toBe(picked);
    });
});

describe('a pick that is not drawn', () => {
    it('is counted by the nearest competency drawn above it, whatever stands between', () => {
        const tree = sample();
        const deep = insertChildren(tree, 111, {items: [node(1111, 111)], total: 1});
        expect([...heldInside(deep, [111, 1111, 12, 2], new Set([1, 11, 12, 2, 3]))]).toEqual([[11, 2]]);
        // Closed further up, it is that one's.
        expect([...heldInside(deep, [1111, 12], new Set([1, 2, 3]))]).toEqual([[1, 2]]);
        // Every one drawn: nobody holds any.
        expect(heldInside(tree, [1, 12], new Set([1, 11, 12, 2, 3])).size).toBe(0);
    });
});
