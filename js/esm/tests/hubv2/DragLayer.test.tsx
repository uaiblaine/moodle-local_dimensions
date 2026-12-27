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
 * Tests for what follows the pointer in a drag: the copy, the children that go along, and the words of each target.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import {createRef} from 'react';
import DragLayer, {dropWords} from '../../src/hubv2/DragLayer';
import type {DragLayerProps} from '../../src/hubv2/DragLayer';
import type {Target} from '../../src/hubv2/droptarget';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT} from '../../src/hubv2/tree';

const labels = {
    'hubv2_drag_in': 'In {$a->parent}, position {$a->position} of {$a->total}', 'hubv2_drag_into': 'Child of {$a}, last',
    'hubv2_drag_first': 'Child of {$a}, first',
    'hubv2_drag_intop': 'At the top level, position {$a->position} of {$a->total}', 'hubv2_drag_intotop': 'At the top level, last',
    'hubv2_drag_self': 'It cannot go inside itself', 'hubv2_drag_with': '+ {$a} children', 'hubv2_drag_with_one': '+ 1 child',
    'hubv2_drag_withsome': '+ its children',
} as Labels;

/**
 * A place target.
 *
 * @param {number} parent The parent.
 * @param {number|string} position The position, from 0.
 * @param {number|null} total How many children the parent would have.
 * @returns {object} The target.
 */
const place = (parent: number, position: number | 'last', total: number | null): Target =>
    ({kind: 'place', place: {parent, position, after: null, before: null}, line: null, inside: null, total});

/**
 * Draw the layer.
 *
 * @param {object} props Props to override.
 * @returns {object} The layer, and the place asked for.
 */
const draw = (props: Partial<DragLayerProps> = {}) => {
    const put = jest.fn();
    const given: DragLayerProps = {
        labels, copy: {name: 'Teaching', band: {className: 'band', style: {backgroundColor: 'rgb(1, 2, 3)'}}, children: 0},
        words: '', refused: false, layerRef: createRef(), place: put,
    };
    const {container, rerender} = render(<DragLayer {...given} {...props} />);
    return {
        layer: container.firstElementChild as HTMLElement, put,
        again: (next: Partial<DragLayerProps>) => rerender(<DragLayer {...given} {...props} {...next} />),
    };
};

describe('the words of a target', () => {
    it.each<[string, Target]>([
        ['In C3, position 2 of 5', place(3, 1, 5)],
        ['At the top level, position 1 of 4', place(ROOT, 0, 4)],
        ['Child of C3, last', place(3, 'last', null)],
        ['Child of C3, first', place(3, 0, null)],
        ['At the top level, last', place(ROOT, 'last', 4)],
        ['It cannot go inside itself', {kind: 'refused'}],
        ['', {kind: 'same'}],
        ['', {kind: 'none'}],
    ])('are "%s"', (words, target) => {
        expect(dropWords(labels, target, (id) => `C${id}`)).toBe(words);
    });
});

describe('what follows the pointer', () => {
    it('is the row\'s band and name with its children, for the eye alone', () => {
        const {layer, again} = draw({copy: {name: 'Teaching', band: {className: 'band', style: undefined}, children: 3}});
        expect(layer.getAttribute('aria-hidden')).toBe('true');
        expect(layer.textContent).toBe('Teaching+ 3 children');
        again({copy: {name: 'Teaching', band: {className: 'band', style: undefined}, children: 1}});
        expect(layer.textContent).toBe('Teaching+ 1 child');
        again({copy: {name: 'Teaching', band: {className: 'band', style: undefined}, children: null}});
        expect(layer.textContent).toBe('Teaching+ its children');
        again({copy: {name: 'Teaching', band: {className: 'band', style: undefined}, children: 0}});
        expect(layer.textContent).toBe('Teaching');
    });

    it('has the row\'s own colour', () => {
        expect((draw().layer.querySelector('.band') as HTMLElement).style.backgroundColor).toBe('rgb(1, 2, 3)');
    });

    it('is put in its place again when its words change its size', () => {
        const {layer, put, again} = draw();
        const before = put.mock.calls.length;
        expect(before).toBeGreaterThan(0);
        again({words: 'It cannot go inside itself', refused: true});
        expect(put.mock.calls.length).toBeGreaterThan(before);
        expect(layer.querySelector('.local-dimensions-hubv2-dragwords--refused')?.textContent).toBe('It cannot go inside itself');
    });

    it('is the words alone where no row can be dragged', () => {
        const {layer} = draw({copy: null, words: 'Moving…'});
        expect(layer.children).toHaveLength(1);
        expect(layer.textContent).toBe('Moving…');
        expect(layer.querySelector('.local-dimensions-hubv2-dragwords--refused')).toBeNull();
    });
});
