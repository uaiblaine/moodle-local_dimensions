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
 * Tests for the frames of a board: drawing alone, each where its domain is, in a colour that is one or in none.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render} from '@testing-library/react';
import type {ReactNode} from 'react';
import BoardFrames from '../../src/hubv2/BoardFrames';
import type {ColouredFrame} from '../../src/hubv2/graph';
import {LAYERS} from '../../src/hubv2/maplayers';

jest.mock('../../vendor/xyflow/xyflow.js', () => ({EdgeLabelRenderer: ({children}: {children: ReactNode}) => children}));

const frame = (key: string, colour: string): ColouredFrame => ({key, x: -14, y: 20, width: 260, height: 300, colour});

it('stand where the board has them, under all that is drawn, and say nothing', () => {
    const {container} = render(<BoardFrames frames={[frame('c1', '#0b5cad'), frame('c2', '')]} />);
    const all = [...container.querySelectorAll<HTMLElement>('.local-dimensions-hubv2-boardframe')];
    expect(all.map(({style: {left, top, width, height, zIndex}}) => [left, top, width, height, zIndex]))
        .toEqual(Array(2).fill(['-14px', '20px', '260px', '300px', String(LAYERS.frames)]));
    expect(all.map((one) => [one.getAttribute('aria-hidden'), one.textContent])).toEqual(Array(2).fill(['true', '']));
});

it('have the colour somebody chose, and nothing of what is none', () => {
    const {container} = render(<BoardFrames frames={['#0b5cad', '', 'red', '#fff;background:url(x)', 'var(--x)'].map((colour,
        index) =>
        frame(`c${index}`, colour))} />);
    expect([...container.querySelectorAll<HTMLElement>('[data-frame]')].map((one) =>
        one.style.getPropertyValue('--local-dimensions-hubv2-frame'))).toEqual(['#0b5cad', '', '', '', '']);
});
