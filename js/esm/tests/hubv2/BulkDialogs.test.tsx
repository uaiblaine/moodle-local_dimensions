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
 * Tests for the dock's deletion: what is acted on, what goes with it, what is gone, and what is lost over the buttons.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fireEvent, render, screen} from '@testing-library/react';
import {DeleteDialog} from '../../src/hubv2/BulkDialogs';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_bulk_delete_commit': 'Delete {$a}',
    'hubv2_bulk_move_along': '{$a} ALONG', 'hubv2_bulk_gone_one': 'ONE GONE', 'hubv2_bulk_delete_can': '{$a} CAN',
    'hubv2_bulk_delete_with': '{$a} BELOW', 'hubv2_bulk_away': '{$a} AWAY'} as unknown as Labels;
const names = [{id: 1, name: 'A', shown: true}, {id: 2, name: 'B', shown: false}, {id: 3, name: 'C', shown: true}];

/**
 * Draw it.
 *
 * @param {object|null} summary What core says, null while it is asked.
 * @returns {Function} What the commit calls.
 */
const draw = (summary: Parameters<typeof DeleteDialog>[0]['summary']): jest.Mock => {
    const onCommit = jest.fn();
    render(<DeleteDialog labels={labels} names={names} along={4} gone={1} away={2} summary={summary} onCommit={onCommit}
        onClose={jest.fn()} onLostFocus={jest.fn()} />);
    return onCommit;
};

describe('the deletion of several', () => {
    it('says what goes along, how many are gone and, right over the buttons, what is lost, and acts once', () => {
        const onCommit = draw({allowed: [1, 2], descendants: 7, parentrule: true,
            refused: [{id: 3, name: 'C', reasons: ['USED IN A PLAN.', 'LINKED TO 2.']}]});
        const body = document.querySelector('.local-dimensions-hubv2-dialog-body');
        ['4 ALONG', 'ONE GONE', '2 AWAY', 'C: USED IN A PLAN. LINKED TO 2.', 'B · hubv2_bulk_outofsight']
            .forEach((words) => expect(body?.textContent).toContain(words));
        const loss = body?.nextElementSibling;
        expect(loss?.textContent).toBe('2 CAN7 BELOWhubv2_delete_parentrule');
        expect(loss?.nextElementSibling?.textContent).toContain('Delete 2');
        fireEvent.click(screen.getByRole('button', {name: 'Delete 2'}));
        fireEvent.click(screen.getByRole('button', {name: 'Delete 2'}));
        expect(onCommit).toHaveBeenCalledTimes(1);
    });

    it('can delete nothing while core is asked, nor when it allows none', () => {
        const onCommit = draw(null);
        fireEvent.click(screen.getByRole('button', {name: 'Delete 0'}));
        expect([onCommit.mock.calls.length, document.querySelector('.local-dimensions-hubv2-dialog-loss')]).toEqual([0, null]);
    });
});
