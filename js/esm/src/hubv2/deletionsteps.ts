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
 * Where a deletion is, from the press to the end.
 *
 * What it involves is checked as the window opens and once more on the press, since the number in the button is what the person
 * agrees to and nothing brings back what goes. When that is another by then nothing is deleted, and the window asks again. A moment
 * is left between that reading and core's own, and core decides of use, never of how many.
 *
 * Pure: Jest pins it without a DOM. usedeletion.ts drives it, DeletionQuestion.tsx draws it.
 *
 * @module     local_dimensions/hubv2/deletionsteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isSameDeletion} from './deletion';
import type {Involved} from './deletion';

/**
 * The step: what it involves is being checked, or could not be; the person is asked; it is being deleted, for so long that the
 * answer may never come (formphase.PATIENCE); or it is refused.
 */
export type Step = 'checking' | 'unread' | 'asks' | 'deleting' | 'unanswered' | 'refused';

/** A deletion. */
export type Deletion = {
    step: Step,
    // What it involves, as last read; null before that.
    involved: Involved | null,
    // Whether it involves something else than when the person agreed.
    changed: boolean,
    // The server's own words for refusing it, '' for none.
    words: string,
};

/** What happens to it. */
export type Happening =
    // What it involves was read, as the window opened, or on the press.
    | {type: 'checked', involved: Involved}
    // That could not be read: nobody answered.
    | {type: 'lost'}
    // The person asks for it to be read again.
    | {type: 'again'}
    // The person agreed.
    | {type: 'agreed'}
    // It has waited long enough.
    | {type: 'waited'}
    // Core, or the check, refused it: with what it involves by now, or in the server's words.
    | {type: 'refused', involved: Involved | null, words: string};

/** A deletion as its window opens. */
export const OPENING: Deletion = {step: 'checking', involved: null, changed: false, words: ''};

/**
 * Whether it is out of the person's hands: what they agreed to is being checked or deleted.
 *
 * @param {string} step The step.
 * @returns {boolean} Whether it is.
 */
export const isOut = (step: Step): boolean => step === 'deleting' || step === 'unanswered';

/**
 * Whether the window can be closed. Closed as soon as the deletion went out, it could not show core's refusal.
 *
 * @param {string} step The step.
 * @returns {boolean} Whether it can.
 */
export const mayLeave = (step: Step): boolean => step !== 'deleting';

/**
 * The deletion after what it involves was read.
 *
 * @param {object} deletion The deletion.
 * @param {object} involved What it involves.
 * @returns {object} The next one; the same when the person agreed to that already.
 */
const checked = (deletion: Deletion, involved: Involved): Deletion => {
    const out = isOut(deletion.step);
    if (out && deletion.involved && isSameDeletion(deletion.involved, involved)) {
        return deletion;
    }
    return {step: involved.candelete ? 'asks' : 'refused', involved, changed: out, words: ''};
};

/**
 * The deletion after something happened. What means nothing at the step it is at changes nothing.
 *
 * @param {object} deletion The deletion.
 * @param {object} happening What happened.
 * @returns {object} The next one.
 */
export const nextDeletion = (deletion: Deletion, happening: Happening): Deletion => {
    const {step} = deletion;
    const waits = step === 'checking' || isOut(step);
    switch (happening.type) {
        case 'checked':
            return waits ? checked(deletion, happening.involved) : deletion;
        case 'lost':
            return waits ? {...OPENING, step: 'unread'} : deletion;
        case 'again':
            return step === 'unread' ? OPENING : deletion;
        case 'agreed':
            return step === 'asks' ? {...deletion, step: 'deleting', changed: false} : deletion;
        case 'waited':
            return step === 'deleting' ? {...deletion, step: 'unanswered'} : deletion;
        default:
            return waits
                ? {step: 'refused', involved: happening.involved, changed: false, words: happening.words} : deletion;
    }
};
