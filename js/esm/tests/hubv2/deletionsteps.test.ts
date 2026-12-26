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
 * Tests for the steps of a deletion: what each happening leads to, at every step, and that the person is asked again when what goes
 * is no longer what they agreed to.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Involved} from '../../src/hubv2/deletion';
import {OPENING, isOut, mayLeave, nextDeletion} from '../../src/hubv2/deletionsteps';
import type {Deletion, Happening, Step} from '../../src/hubv2/deletionsteps';

const FOUR: Involved = {candelete: true, below: 3, parentrule: false, uses: null};
const FIVE: Involved = {...FOUR, below: 4};
const KEPT: Involved = {...FOUR, candelete: false};
const STEPS: Step[] = ['checking', 'unread', 'asks', 'deleting', 'unanswered', 'refused'];

/**
 * A deletion of four at a step.
 *
 * @param {string} step The step.
 * @returns {object} It.
 */
const at = (step: Step): Deletion => ({...OPENING, step, involved: step === 'checking' || step === 'unread' ? null : FOUR});

/** Each happening, with the step it leads to from each; '' where it means nothing. */
const TABLE: [string, Happening, (Step | '')[]][] = [
    ['core would delete it', {type: 'checked', involved: FOUR}, ['asks', '', '', '', '', '']],
    ['core would delete others too', {type: 'checked', involved: FIVE}, ['asks', '', '', 'asks', 'asks', '']],
    ['it is in use', {type: 'checked', involved: KEPT}, ['refused', '', '', 'refused', 'refused', '']],
    ['the check was lost', {type: 'lost'}, ['unread', '', '', 'unread', 'unread', '']],
    ['it is checked again', {type: 'again'}, ['', 'checking', '', '', '', '']],
    ['the person agreed', {type: 'agreed'}, ['', '', 'deleting', '', '', '']],
    ['it took long', {type: 'waited'}, ['', '', '', 'unanswered', '', '']],
    ['it was refused', {type: 'refused', involved: KEPT, words: ''}, ['refused', '', '', 'refused', 'refused', '']],
];

describe('the steps', () => {
    it.each(TABLE)('when %s', (name, happening, leads) => {
        const after = STEPS.map((step) => {
            const before = at(step);
            const next = nextDeletion(before, happening);
            return next === before ? '' : next.step;
        });
        expect(after).toEqual(leads);
    });

    it('ask again with the new number, and say so until the person agrees again', () => {
        const agreed = nextDeletion(at('asks'), {type: 'agreed'});
        const again = nextDeletion(agreed, {type: 'checked', involved: FIVE});
        expect([agreed.changed, again.changed, again.involved?.below]).toEqual([false, true, 4]);
        expect(nextDeletion(again, {type: 'agreed'}).changed).toBe(false);
        // The first reading is no change.
        expect(nextDeletion(OPENING, {type: 'checked', involved: FIVE}).changed).toBe(false);
    });

    it('let the window be left at any but while it is deleted, and it is out of the person\'s hands while it is', () => {
        expect(STEPS.filter((step) => !mayLeave(step))).toEqual(['deleting']);
        expect(STEPS.filter(isOut)).toEqual(['deleting', 'unanswered']);
    });
});
