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
 * Tests for what is written of one link: one request at a time, and what is said of each end.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {IDLE, ask, ended, isUnsettled, judge, shownOutcome} from '../../src/hubv2/rowwrites';
import type {Command, End, Found, Writes} from '../../src/hubv2/rowwrites';

/** An outcome. */
const set = (value: number): Command => ({kind: 'outcome', value});

const LINK: Command = {kind: 'link'};
const REMOVE: Command = {kind: 'remove'};
const LOST: End = {kind: 'lost', read: true};

/** Ask several things in a row. */
const all = (...commands: Command[]): Writes => commands.reduce(ask, IDLE);

describe('what is asked of a link', () => {
    it('sends one at a time and only the last', () => {
        const writes = all(set(1), set(2), set(3));
        expect(writes).toMatchObject({out: set(1), next: set(3)});
        const second = ended(writes, {kind: 'stored'});
        expect(second).toMatchObject({out: set(3), next: null, told: null});
        expect(ended(second, {kind: 'stored'})).toMatchObject({out: null, told: {kind: 'saved'}});
    });

    it('sends nothing more when the choice goes back to what is on its way', () => {
        expect(all(set(1), set(2), set(1))).toMatchObject({out: set(1), next: null});
        // The control: another one waits.
        expect(all(set(1), set(2), set(3))).toMatchObject({next: set(3)});
    });

    it('has a removal take the place of the outcome that waited, and takes nothing after it', () => {
        const writes = all(set(1), set(2), REMOVE);
        expect(writes).toMatchObject({out: set(1), next: REMOVE});
        expect(ask(writes, set(3))).toBe(writes);
        const removing = all(REMOVE);
        expect(ask(removing, set(3))).toBe(removing);
    });

    it.each<[string, Command, End]>([
        ['it was removed', REMOVE, {kind: 'stored'}], ['it is gone', set(1), {kind: 'gone'}],
        ['it was never made', LINK, {kind: 'refused', words: 'no'}],
    ])('sends nothing after it when there is no link: %s', (name, out, end) => {
        expect(ended({...IDLE, out, next: set(2)}, end)).toMatchObject({out: null, next: null});
        // The control: a refused outcome leaves the link, and what waited goes.
        expect(ended({...IDLE, out: set(1), next: set(2)}, {kind: 'refused', words: 'no'})).toMatchObject({out: set(2)});
    });
});

describe('what a row shows', () => {
    it('goes back to what is stored when refused', () => {
        expect(shownOutcome(all(set(3)), 1)).toBe(3);
        const refused = ended(all(set(3)), {kind: 'refused', words: 'You may not.'});
        expect(refused.told).toEqual({kind: 'refused', words: 'You may not.'});
        expect(shownOutcome(refused, 1)).toBe(1);
    });

    it('keeps the choice when nobody answered and nothing could be read', () => {
        expect(shownOutcome(ended(all(set(3)), {kind: 'lost', read: false}), 1)).toBe(3);
        // Once what is stored was read, the row shows that.
        expect(shownOutcome(ended(all(set(3)), LOST), 1)).toBe(1);
    });

    it('shows the last choice while another is on its way', () => {
        expect(shownOutcome(all(set(3), set(2)), 1)).toBe(2);
        expect(shownOutcome(all(set(3), REMOVE), 1)).toBe(3);
        expect(shownOutcome(all(LINK), 1)).toBe(1);
    });

    it('says nothing more of a link that was made or removed: that is seen', () => {
        expect(ended(all(LINK), {kind: 'stored'}).told).toBeNull();
        expect(ended(all(REMOVE), {kind: 'stored'}).told).toBeNull();
        expect(ended(all(set(1)), {kind: 'stored'}).told).toEqual({kind: 'saved'});
    });
});

describe('what an end means once what is stored was read', () => {
    it.each<[string, Command, End, Found | null, End]>([
        ['an outcome that arrived', set(3), LOST, {linked: true, outcome: 3}, {kind: 'stored'}],
        ['one that did not', set(3), LOST, {linked: true, outcome: 1}, LOST],
        ['one of a link somebody removed', set(3), LOST, {linked: false, outcome: 0}, {kind: 'gone'}],
        ['one nothing is known of', set(3), LOST, null, {kind: 'lost', read: false}],
        ['one that an earlier one wrote over', set(3), {kind: 'stored'}, {linked: true, outcome: 1}, LOST],
        ['one that was stored, and could not be read', set(3), {kind: 'stored'}, null, {kind: 'stored'}],
        ['a link that was made', LINK, LOST, {linked: true, outcome: 1}, {kind: 'stored'}],
        ['a link that was not', LINK, LOST, {linked: false, outcome: 0}, LOST],
        ['a removal that arrived', REMOVE, LOST, {linked: false, outcome: 0}, {kind: 'stored'}],
        ['one that did not arrive', REMOVE, LOST, {linked: true, outcome: 1}, LOST],
        ['one that finds the lost one before it done', REMOVE, {kind: 'gone'}, {linked: false, outcome: 0}, {kind: 'stored'}],
        ['a refusal', set(3), {kind: 'refused', words: 'no'}, {linked: true, outcome: 3}, {kind: 'refused', words: 'no'}],
    ])('%s', (name, command, end, found, expected) => {
        expect(judge(command, end, found)).toEqual(expected);
    });

    it('is asked again after every write that follows one nobody answered', () => {
        const lost = ended(all(set(3)), LOST);
        expect(lost.doubt).toBe(true);
        expect(ended(ask(lost, set(2)), {kind: 'stored'}).doubt).toBe(true);
        expect(ended(all(set(3)), {kind: 'stored'}).doubt).toBe(false);
    });
});

describe('what a window is not closed over without a question', () => {
    it('is what waits, and what nobody knows the end of', () => {
        expect(isUnsettled(all(set(1), set(2)))).toBe(true);
        expect(isUnsettled(ended(all(set(1)), LOST))).toBe(true);
        expect(isUnsettled(all(set(1)))).toBe(false);
        expect(isUnsettled(ended(all(set(1)), {kind: 'refused', words: 'no'}))).toBe(false);
    });
});
