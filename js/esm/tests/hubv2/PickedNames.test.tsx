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
 * Tests for the names a window for several acts on: every one can be read, those no pane shows first in the box.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen, within} from '@testing-library/react';
import PickedNames from '../../src/hubv2/PickedNames';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_bulk_more': 'and {$a} more',
    'hubv2_bulk_outofsight': 'OUT'} as unknown as Labels;

/**
 * Some competencies, of which some no pane shows.
 *
 * @param {number} count How many.
 * @param {Array} out Those out of sight.
 * @returns {Array} The rows.
 */
const some = (count: number, out: number[] = []) =>
    Array.from({length: count}, (none, index) => ({id: index + 1, name: `C${index + 1}`, shown: !out.includes(index + 1)}));

describe('the names', () => {
    it('are all there up to five', () => {
        render(<PickedNames labels={labels} rows={some(5, [2])} />);
        expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['C1', 'C2 · OUT', 'C3', 'C4', 'C5']);
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('are the first five over that, and a button opens the rest, those out of sight first, in a box the keyboard scrolls', () => {
        render(<PickedNames labels={labels} rows={some(9, [7, 9])} />);
        expect(screen.getAllByRole('listitem')).toHaveLength(5);
        const button = screen.getByRole('button', {name: 'and 4 more'});
        expect(button).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(button);
        const box = screen.getByRole('group', {name: 'and 4 more'});
        expect(within(box).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['C7 · OUT', 'C9 · OUT', 'C6', 'C8']);
        expect([box.tabIndex, button.getAttribute('aria-expanded'), button.getAttribute('aria-controls')])
            .toEqual([0, 'true', box.id]);
        fireEvent.click(button);
        expect(screen.queryByRole('group')).toBeNull();
    });
});
