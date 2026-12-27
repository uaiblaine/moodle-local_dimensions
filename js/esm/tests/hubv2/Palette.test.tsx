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
 * Tests for the commands' list: what it draws of an action beside its name.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, screen} from '@testing-library/react';
import Palette from '../../src/hubv2/Palette';
import type {PaletteEntry} from '../../src/hubv2/paletteitems';

const labels: Record<string, string> = {'hubv2_palette_goto': 'Go to', 'hubv2_palette_commands': 'Structure and view',
    'hubv2_palette_keys_move': 'move', 'hubv2_palette_keys_run': 'run', 'hubv2_palette_keys_close': 'close'};
const commands: PaletteEntry[] = [
    {id: 'backfindings', label: 'Back to the findings', icon: 'fa-arrow-left', turns: true},
    {id: 'edit', label: 'Edit', icon: 'fa-pen', shortcut: {key: 'Enter', alt: true}},
];

beforeEach(() => {
    render(<Palette labels={labels} mac={false} frameworkid={1} actionstitle="On it" actions={[]} commands={commands}
        onRun={jest.fn()} onClose={jest.fn()} onLostFocus={jest.fn()} />);
});

describe('an entry of the commands', () => {
    it('has an icon that turns with the page when its action says so', () => {
        expect(screen.getAllByRole('option').map((entry) => entry.querySelector('.local-dimensions-hubv2-chevron') !== null))
            .toEqual([true, false]);
    });

    it('has its caps read left to right, as those at the foot are', () => {
        const caps = [...document.querySelectorAll('kbd')].map((cap) => [cap.textContent, cap.parentElement?.getAttribute('dir')]);
        expect(caps).toEqual([['Alt', 'ltr'], ['Enter', 'ltr'], ['↑', 'ltr'], ['↓', 'ltr'], ['Enter', 'ltr'], ['Esc', 'ltr']]);
    });
});
