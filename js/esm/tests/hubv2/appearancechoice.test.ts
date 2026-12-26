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
 * Tests for what the appearance window decides: what is sent, what is written over, what is measured and in which order.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {KEEP_ALL, changesOf, inOrder, measuredOf, nowOf, optionsOfOne, orderOf, writesOver} from '../../src/hubv2/appearancechoice';
import type {Choices} from '../../src/hubv2/appearancechoice';
import type {AppearanceOptions, StructureNode} from '../../src/hubv2/types';

const OPTIONS: AppearanceOptions = {tag1: ['Core', 'Extra'], tag2: ['A', 'A'], type: ['Unit']};

/**
 * A competency's appearance.
 *
 * @param {number} id The competency.
 * @param {object} look What it has.
 * @returns {object} The node.
 */
const node = (id: number, look: Partial<StructureNode> = {}): StructureNode =>
    ({id, shortname: `C${id}`, bgcolor: '', textcolor: '', tag1: '', tag2: '', type: '', ...look} as StructureNode);

/**
 * Some choices, the others left as they are.
 *
 * @param {object} some The choices.
 * @returns {object} All of them.
 */
const choices = (some: Partial<Choices>): Choices => ({...KEEP_ALL, ...some});

describe('what is sent', () => {
    it('of several is every field that was not left as it is, whatever each has', () => {
        expect(changesOf(KEEP_ALL, null, OPTIONS)).toEqual([]);
        expect(changesOf(choices({bgcolor: {mode: 'set', value: 'ABC'}, tag2: {mode: 'clear'}}), null, OPTIONS)).toEqual([
            {name: 'bgcolor', action: 'set', value: '#ABC'}, {name: 'tag2', action: 'clear', value: ''},
        ]);
    });

    it('of one leaves out a field that says again what it has', () => {
        const one = node(1, {bgcolor: '#0F6CBF', tag1: 'Core'});
        const again = choices({bgcolor: {mode: 'set', value: '0f6cbf'}, textcolor: {mode: 'clear'},
            tag1: {mode: 'set', value: '1'}});
        expect(changesOf(again, one, OPTIONS)).toEqual([]);
        // The control: each with another value.
        expect(changesOf(choices({bgcolor: {mode: 'clear'}, tag1: {mode: 'set', value: '2'}}), one, OPTIONS)).toEqual([
            {name: 'bgcolor', action: 'clear', value: ''}, {name: 'tag1', action: 'set', value: '2'},
        ]);
    });

    it('is nothing at all while a colour is no colour', () => {
        expect(changesOf(choices({textcolor: {mode: 'set', value: 'red'}, tag1: {mode: 'clear'}}), node(1), OPTIONS)).toBeNull();
    });
});

describe('what several have', () => {
    const nodes = [node(1, {tag1: 'Core', bgcolor: '#111'}), node(2, {tag1: 'Extra'}), node(3, {tag1: 'Extra'}), node(4)];

    it('is each value with how many have it, the most common first, and how many have none', () => {
        expect(nowOf(nodes, 'tag1')).toEqual({values: [{value: 'Extra', count: 2}, {value: 'Core', count: 1}], none: 1});
        expect(nowOf(nodes, 'type')).toEqual({values: [], none: 4});
    });

    it('is written over where it is another value, and nowhere by a field left as it is', () => {
        expect(writesOver(nodes, 'tag1', 'Extra')).toBe(1);
        expect(writesOver(nodes, 'tag1', '')).toBe(3);
        expect(writesOver(nodes, 'bgcolor', '#222')).toBe(1);
        expect(writesOver(nodes, 'tag1', null)).toBe(0);
    });
});

describe('what is measured', () => {
    const nodes = [
        node(1, {bgcolor: '#000', textcolor: '#fff'}), node(2, {bgcolor: '#777', textcolor: '#fff'}), node(3, {bgcolor: '#fff'}),
        node(4),
    ];

    it('is each as it would be saved, those without both colours apart', () => {
        const now = measuredOf(nodes, {background: null, text: null});
        expect([now.measured.map((item) => item.node.id), now.unmeasured.map(({id}) => id)]).toEqual([[1, 2], [3, 4]]);
        const set = measuredOf(nodes, {background: null, text: '#000'});
        expect(set.measured.map(({node: {id}, pair}) => [id, pair.background, pair.text]))
            .toEqual([[1, '#000', '#000'], [2, '#777', '#000'], [3, '#fff', '#000']]);
        expect(measuredOf(nodes, {background: '', text: null}).measured).toEqual([]);
    });

    it('is in order of how hard it is to read when that is asked, and keeps that order while the colours change', () => {
        const {measured} = measuredOf(nodes, {background: null, text: null});
        const order = orderOf(measured);
        expect(order).toEqual([2, 1]);
        const later = measuredOf(nodes, {background: null, text: '#111'}).measured;
        // Black on black is now the hardest, and one that had no colour is measured: the names stay where they were.
        expect(orderOf(later)[0]).toBe(1);
        expect(inOrder(later, order).map((item) => item.node.id)).toEqual([2, 1, 3]);
    });
});

describe('the select of one', () => {
    it('begins with what it has, offers none when it has something, and leaves out what reads the same', () => {
        expect(optionsOfOne(OPTIONS.tag1, 'Extra', 'None')).toEqual([
            {key: 'keep', label: 'Extra'}, {key: 'clear', label: 'None'}, {key: 'o1', label: 'Core'},
        ]);
        // Two that read alike are told apart by their position alone.
        expect(optionsOfOne(OPTIONS.tag2, '', 'None')).toEqual([
            {key: 'keep', label: 'None'}, {key: 'o1', label: 'A'}, {key: 'o2', label: 'A'},
        ]);
    });
});
