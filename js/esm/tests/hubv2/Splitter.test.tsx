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
 * Tests for the divider: what it says of its pane, its keys, and that it hides a pane that can be hidden.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import Splitter from '../../src/hubv2/Splitter';
import type {SplitterProps} from '../../src/hubv2/Splitter';

const BOUNDS = {initial: 360, minimum: 280, maximum: 640, step: 24, room: 500, soft: 400};

/**
 * Draw the panel's divider.
 *
 * @param {object} props What differs.
 * @returns {object} What it calls.
 */
const draw = (props: Partial<SplitterProps> = {}): {onWidth: jest.Mock, onReset: jest.Mock} => {
    const calls = {onWidth: jest.fn(), onReset: jest.fn()};
    render(<Splitter label="Resize the panel" controls="panel" side="end" region="panel-divider" width={360}
        bounds={() => BOUNDS} rtl={false} {...calls} {...props} />);
    return calls;
};

describe('the divider', () => {
    it('says what it sizes, how wide it is and between which widths', () => {
        draw();
        const divider = screen.getByRole('separator', {name: 'Resize the panel'});
        const said = {controls: 'panel', orientation: 'vertical', valuenow: '360', valuemin: '280', valuemax: '500'};
        Object.entries(said).forEach(([name, value]) => expect(divider).toHaveAttribute(`aria-${name}`, value));
        expect(divider).toHaveAttribute('tabindex', '0');
    });

    it('widens a pane at the end with the left arrow, and keeps each step', () => {
        const {onWidth, onReset} = draw();
        const divider = screen.getByRole('separator');
        ['ArrowLeft', 'ArrowRight', 'Home', 'End'].forEach((key) => fireEvent.keyDown(divider, {key}));
        expect(onWidth.mock.calls).toEqual([[384, true], [336, true], [280, true], [500, true]]);
        fireEvent.keyDown(divider, {key: 'ArrowLeft', ctrlKey: true});
        expect(onWidth).toHaveBeenCalledTimes(4);
        fireEvent.doubleClick(divider);
        expect(onReset).toHaveBeenCalledTimes(1);
    });

    it('hides its pane with Enter, once however long the key is held, and leaves Enter alone where it cannot', () => {
        const onToggle = jest.fn();
        draw({onToggle});
        const divider = screen.getByRole('separator');
        expect(fireEvent.keyDown(divider, {key: 'Enter'})).toBe(false);
        fireEvent.keyDown(divider, {key: 'Enter', repeat: true});
        expect(onToggle).toHaveBeenCalledTimes(1);
        draw({label: 'Other'});
        expect(fireEvent.keyDown(screen.getByRole('separator', {name: 'Other'}), {key: 'Enter'})).toBe(true);
    });

    // A touch the browser turns into a pan fires pointercancel and never pointerup: a drag left open would go on resizing
    // under any later pointer.
    it.each([
        ['the browser cancels', 'pointercancel'],
        ['something else takes', 'lostpointercapture'],
    ])('ends a drag that %s the pointer of, at the width it last showed', (_, type) => {
        const {onWidth} = draw();
        const divider = screen.getByRole('separator');
        divider.setPointerCapture = jest.fn();
        const pointer = (name: string, clientX: number): boolean =>
            fireEvent(divider, new MouseEvent(name, {bubbles: true, clientX}));
        pointer('pointerdown', 100);
        pointer('pointermove', 80);
        expect(onWidth.mock.calls).toEqual([[380, false]]);
        // Its own coordinates are no drop point.
        pointer(type, 0);
        pointer('pointermove', 40);
        expect(onWidth.mock.calls).toEqual([[380, false], [380, true]]);
    });
});
