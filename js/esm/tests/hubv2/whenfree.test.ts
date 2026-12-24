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
 * Tests for what waits until the person is done.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {whenFree} from '../../src/hubv2/whenfree';

describe('a task that would throw away what is open', () => {
    let open = false;
    const task = jest.fn();
    const later = jest.fn();

    beforeEach(() => {
        open = false;
        jest.clearAllMocks();
    });

    it('runs at once when nothing is open, and once', () => {
        const free = whenFree(() => open);
        free.run(task);
        expect(task).toHaveBeenCalledTimes(1);
        free.settle();
        expect(task).toHaveBeenCalledTimes(1);
    });

    it('waits for what is open, however often something else closes, and then runs once', () => {
        const free = whenFree(() => open);
        open = true;
        free.run(task);
        free.settle();
        expect(task).not.toHaveBeenCalled();
        open = false;
        expect(task).not.toHaveBeenCalled();
        free.settle();
        free.settle();
        expect(task).toHaveBeenCalledTimes(1);
    });

    it('keeps the last of several', () => {
        const free = whenFree(() => open);
        open = true;
        free.run(task);
        free.run(later);
        open = false;
        free.settle();
        expect(task).not.toHaveBeenCalled();
        expect(later).toHaveBeenCalledTimes(1);
    });
});
