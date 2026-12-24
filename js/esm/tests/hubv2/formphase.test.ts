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
 * Tests for what a form's window may do at each moment: one save at a time, and a question before a loss.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {closing, nextPhase, takes} from '../../src/hubv2/formphase';
import type {Phase} from '../../src/hubv2/formphase';

const phases: Phase[] = ['loading', 'ready', 'saving', 'unanswered', 'redrawing'];

describe('nextPhase', () => {
    it('goes from the loading to the save, and back to the form when the values are refused or the request is lost', () => {
        expect(nextPhase('loading', 'drawn')).toBe('ready');
        expect(nextPhase('ready', 'submit')).toBe('saving');
        expect(nextPhase('saving', 'refused')).toBe('ready');
        expect(nextPhase('saving', 'failed')).toBe('ready');
    });

    it('waits for the form a no-submit button asked for', () => {
        expect(nextPhase('ready', 'nosubmit')).toBe('redrawing');
        expect(nextPhase('redrawing', 'drawn')).toBe('ready');
        expect(nextPhase('redrawing', 'failed')).toBe('ready');
    });

    it('lets go of a save nobody answers, and still takes the answer when it comes', () => {
        expect(nextPhase('saving', 'waited')).toBe('unanswered');
        expect(nextPhase('unanswered', 'refused')).toBe('ready');
        expect(nextPhase('unanswered', 'failed')).toBe('ready');
        expect(nextPhase('ready', 'waited')).toBe('ready');
    });

    it('stays where a happening means nothing: the refused form is drawn before the refusal is told', () => {
        expect(nextPhase('saving', 'drawn')).toBe('saving');
        expect(nextPhase('loading', 'submit')).toBe('loading');
        expect(nextPhase('ready', 'drawn')).toBe('ready');
    });
});

describe('takes', () => {
    it('takes a save and a no-submit button only from a form that is open to the person', () => {
        expect(phases.filter((phase) => takes(phase, 'submit'))).toEqual(['ready']);
        expect(phases.filter((phase) => takes(phase, 'nosubmit'))).toEqual(['ready']);
    });
});

describe('closing', () => {
    it('asks only when something was changed', () => {
        expect(closing('ready', false, false)).toBe('close');
        expect(closing('ready', false, true)).toBe('ask');
        expect(closing('loading', false, false)).toBe('close');
        expect(closing('redrawing', false, true)).toBe('ask');
    });

    it('waits for a save on its way, and asks once', () => {
        expect(closing('saving', false, true)).toBe('stay');
        expect(closing('saving', false, false)).toBe('stay');
        expect(closing('ready', true, true)).toBe('stay');
    });

    it('asks in other words about a save nobody answered, whatever was changed', () => {
        expect(closing('unanswered', false, true)).toBe('askunanswered');
        expect(closing('unanswered', false, false)).toBe('askunanswered');
        expect(closing('unanswered', true, true)).toBe('stay');
    });
});
