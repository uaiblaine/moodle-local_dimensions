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
 * Tests for the room the bulk dock takes at the window's foot, which the message about a move and the rows stay clear of.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {render, screen} from '@testing-library/react';
import type {ActionView} from '../../src/hubv2/commands';
import Dock from '../../src/hubv2/Dock';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = Object.fromEntries(KEYS.map((key) => [key, key])) as unknown as Labels;
const actions = [
    {spec: {id: 'bulkmove', label: 'hubv2_bulk_move', icon: 'fa-sitemap'}, state: 'enabled'},
] as unknown as ActionView[];

describe('the bulk dock', () => {
    it('tells how tall it is once it is there, and nothing once it is gone', () => {
        const height = jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(88);
        const onRoom = jest.fn();
        const given = {labels, count: 2, hidden: 0, onRun: jest.fn(), onClear: jest.fn(), onRoom};
        // It is mounted with the workspace, long before anything is picked.
        const {rerender} = render(<Dock {...given} actions={[]} />);
        expect(onRoom).not.toHaveBeenCalled();
        rerender(<Dock {...given} actions={actions} />);
        expect(screen.getByRole('region', {name: 'hubv2_bulk_dock'})).not.toBeNull();
        expect(onRoom.mock.calls).toEqual([[88]]);
        rerender(<Dock {...given} actions={[]} />);
        expect(onRoom).toHaveBeenLastCalledWith(0);
        height.mockRestore();
    });
});
