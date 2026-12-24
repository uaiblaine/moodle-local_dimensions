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
 * What a window that holds one of core's forms may do at each moment, as core_form/modalform would do it, and the
 * question it adds: whether closing would lose what somebody changed.
 *
 * Pure: Jest pins it without a DOM. formhost.ts drives core's form with it, FormWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/formphase
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Where the form is: on its way, open to the person, being saved, or being drawn again by one of its own buttons
 * (a no-submit button, as "Add more fields" is).
 */
export type Phase = 'loading' | 'ready' | 'saving' | 'redrawing';

/**
 * What happens to it: a form is drawn, a save is asked for, a no-submit button is pressed, the values are refused (by
 * the page or by the server), or the request is lost.
 */
export type Happening = 'drawn' | 'submit' | 'nosubmit' | 'refused' | 'failed';

/** What closing does: nothing while a save or a question is out, a question first, or the closing itself. */
export type Closing = 'stay' | 'ask' | 'close';

/** The phase each happening leads to; what is not listed changes nothing. */
const NEXT: Record<Phase, Partial<Record<Happening, Phase>>> = {
    loading: {drawn: 'ready'},
    ready: {submit: 'saving', nosubmit: 'redrawing'},
    saving: {refused: 'ready', failed: 'ready'},
    redrawing: {drawn: 'ready', failed: 'ready'},
};

/**
 * The phase after something happened. A save has no way on from here: the window closes.
 *
 * @param {string} phase The phase.
 * @param {string} happening What happened.
 * @returns {string} The next phase, the same when the happening means nothing in it.
 */
export const nextPhase = (phase: Phase, happening: Happening): Phase => NEXT[phase][happening] ?? phase;

/**
 * Whether the form takes a request now: a second press on Save, or on a button of the form's, sends nothing.
 *
 * @param {string} phase The phase.
 * @param {string} request What is asked for.
 * @returns {boolean} Whether to go on.
 */
export const takes = (phase: Phase, request: 'submit' | 'nosubmit'): boolean => NEXT[phase][request] !== undefined;

/**
 * What closing does. A save on its way is waited for: closed under it, the window could not show the server's refusal.
 *
 * @param {string} phase The phase.
 * @param {boolean} asking Whether the question is open already.
 * @param {boolean} changed Whether somebody changed something.
 * @returns {string} What to do.
 */
export const closing = (phase: Phase, asking: boolean, changed: boolean): Closing => {
    if (phase === 'saving' || asking) {
        return 'stay';
    }
    return changed ? 'ask' : 'close';
};
