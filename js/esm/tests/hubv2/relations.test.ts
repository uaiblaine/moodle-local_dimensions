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
 * What is told of a relation that was asked for, or undone, and whether it is this workspace's to undo (relations.ts), over the
 * copy of core and the real request (repository.ts): one that was there already, one somebody else undid, two rows of one pair, a
 * refusal at each of the three calls, silence, and which of the two is gone.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {load} from '../../src/hubv2/amd';
import {readRelation, relationWords, runRelation} from '../../src/hubv2/relations';
import type {RelationAsk, RelationDeps, RelationEnd} from '../../src/hubv2/relations';
import {relatedTo, writeRelation} from '../../src/hubv2/repository';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {GONE, fakeCore, refusal} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn()}));

let core: FakeCore;
const deps: RelationDeps = {
    write: writeRelation, list: relatedTo,
    nodes: async(ids) => (await core.deps.read({nodes: ids, pages: []})).nodes,
};
const RELATE: RelationAsk = {a: 1, b: 2, on: true};
const UNDO: RelationAsk = {...RELATE, on: false};

beforeEach(() => {
    core = fakeCore([{id: 1}, {id: 2}, {id: 3}]);
    (load as jest.Mock).mockImplementation(async() => ({call: core.relate}));
});

/**
 * How it ended, less the list.
 *
 * @param {object} end The end.
 * @returns {Array} The kind, whether it can be undone, and what the list has.
 */
const told = (end: RelationEnd): unknown[] =>
    [end.kind, 'undo' in end ? end.undo : null, 'after' in end ? end.after.map(({id}) => id) : null];

describe('a relation written', () => {
    it('is asked for between two readings, in one request, in that order', async() => {
        await runRelation(RELATE, deps);
        expect(core.relations.requests).toEqual([3]);
        expect(core.relations.calls).toEqual(['list 1', 'add 1 2', 'list 1']);
        await runRelation({a: 2, b: 1, on: false}, deps);
        expect(core.relations.calls.slice(3)).toEqual(['list 2', 'remove 2 1', 'list 2']);
        expect(core.related()).toEqual([]);
    });

    it('is offered back when the two readings show that this write did it', async() => {
        expect(told(await runRelation(RELATE, deps))).toEqual(['made', true, [2]]);
        expect(told(await runRelation(UNDO, deps))).toEqual(['undone', true, []]);
    });

    it('is not offered back when it was so before, though core answers both alike', async() => {
        core.others.relate([1, 2]);
        expect(told(await runRelation(RELATE, deps))).toEqual(['already', false, [2]]);
        core.others.part(1, 2);
        expect(told(await runRelation(UNDO, deps))).toEqual(['notthere', false, []]);
    });

    it('is told as still there when a second row of the pair is left', async() => {
        core.others.relate([1, 2], [1, 2]);
        expect(told(await runRelation(UNDO, deps))).toEqual(['still', false, [2]]);
        expect(told(await runRelation(UNDO, deps))).toEqual(['undone', true, []]);
    });

    it('is told as not made when somebody undid it within the request', async() => {
        core.relations.before[3] = () => core.others.part(1, 2);
        expect(told(await runRelation(RELATE, deps))).toEqual(['unmade', false, []]);
    });
});

describe('a refusal', () => {
    it.each([1, 2])('at call %i is told with core\'s reason, and nothing was stored', async(at) => {
        core.relations.refuses[at] = refusal('nopermissions', 'NO RIGHT');
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'refused', reason: 'NO RIGHT'});
        expect(core.related()).toEqual([]);
        // Nothing is written after a reading that is refused, and nothing read after a write that is.
        expect(core.relations.calls).toHaveLength(at);
    });

    it('of core\'s validation has no reason, since its words give none', async() => {
        expect(await runRelation({a: 1, b: 1, on: true}, deps)).toEqual({kind: 'refused', reason: ''});
    });

    it('of the last reading alone is no refusal of what was written: it is read once more, and not offered back', async() => {
        core.relations.refuses[3] = refusal('nopermissions', 'NO RIGHT');
        expect(told(await runRelation(RELATE, deps))).toEqual(['made', false, [2]]);
        expect(core.related()).toEqual([[1, 2]]);
        expect(core.relations.calls.slice(3)).toEqual(['list 1']);
    });

    it('of the last reading, twice, is not known', async() => {
        [3, 4].forEach((call) => {
            core.relations.refuses[call] = refusal('nopermissions', 'NO RIGHT');
        });
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'unknown'});
    });
});

describe('one that is gone', () => {
    it.each([[1, 2], [2, 1]])('is %i, said because %i came back, by the code of a site that shows no debugging', async(gone) => {
        core.others.remove(gone);
        expect(GONE.errorcode).toBe('invalidrecordunknown');
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'gone', gone: [gone]});
    });

    it('is not said when neither comes back: the structure may be what can no longer be read', async() => {
        core.others.remove(2);
        core.plan.readable = false;
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'refused', reason: ''});
    });

    it('is not said when that cannot be read either', async() => {
        core.others.remove(2);
        core.plan.lostReads = [1];
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'refused', reason: ''});
    });

    it('is said too when it went between the write and the last reading', async() => {
        core.relations.before[3] = () => core.others.remove(1);
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'gone', gone: [1]});
    });
});

describe('silence', () => {
    it.each([
        ['after a relation was stored', RELATE, 'after', ['made', false, [2]]],
        ['before one was', RELATE, 'before', ['lost', false, []]],
        ['after one was undone', UNDO, 'after', ['undone', false, []]],
        ['before one was undone', UNDO, 'before', ['still', false, [2]]],
    ] as const)('%s is told by what is stored, and never offered back', async(name, ask, lost, expected) => {
        if (!ask.on) {
            core.others.relate([1, 2]);
        }
        core.relations.lost[1] = lost;
        expect(told(await runRelation(ask, deps))).toEqual(expected);
        expect(core.relations.requests).toEqual([3, 1]);
    });

    it('to the reading too is not known, until it is read again', async() => {
        Object.assign(core.relations.lost, ['', 'after', 'before']);
        expect(await runRelation(RELATE, deps)).toEqual({kind: 'unknown'});
        expect(told(await readRelation(RELATE, deps))).toEqual(['made', false, [2]]);
    });

    it('of 90 seconds is one, whatever core/ajax does', async() => {
        jest.useFakeTimers();
        core.relations.gate = new Promise(() => undefined);
        const end = runRelation(RELATE, {...deps, list: async() => []});
        await jest.advanceTimersByTimeAsync(90000);
        expect(told(await end)).toEqual(['lost', false, []]);
        jest.useRealTimers();
    });
});

describe('the words', () => {
    const labels = {...Object.fromEntries(KEYS.map((key) => [key, `${key} {$a->a} {$a->b}`])), 'hubv2_move_gone': 'GONE {$a}',
        'hubv2_move_reason': 'WHY {$a}'} as unknown as Labels;
    const words = (ask: RelationAsk, end: RelationEnd) => relationWords(labels, ask, end, (id) => `<b>C${id}</b>`);

    it.each([
        ['made', RELATE, false], ['already', RELATE, false], ['undone', UNDO, false], ['notthere', UNDO, false],
        ['still', UNDO, true], ['lost', RELATE, true],
    ] as const)('of "%s" name the two, and stand only when it went wrong', (kind, ask, failed) => {
        const said = words(ask, {kind, undo: false, after: []});
        expect(said).toMatchObject({text: `hubv2_rel_${kind} <b>C1</b> <b>C2</b>`, said: said.text, failed, whole: true});
        // In its parts too, where it may be cut: what went wrong is not.
        expect(said.parts?.map(({text}) => text).join('')).toBe(failed ? undefined : said.text);
    });

    it('come in parts that know the names in the order the language has them, whatever these are', () => {
        const other = {...labels, 'hubv2_rel_made': '"{$a->b}" with "{$a->a}".'} as unknown as Labels;
        const {parts} = relationWords(other, RELATE, {kind: 'made', undo: true, after: []},
            (id) => ['', '" with "', '{$a->b}'][id]);
        expect(parts?.map(({text, name}) => [text, name])).toEqual([['"', false], ['{$a->b}', true], ['" with "', false],
            ['" with "', true], ['".', false]]);
    });

    it('of a refusal say which way it was and why, when there is a why', () => {
        expect(words(RELATE, {kind: 'refused', reason: 'X'}).text).toBe('hubv2_rel_notmade <b>C1</b> <b>C2</b> WHY X');
        expect(words(UNDO, {kind: 'refused', reason: ''}).text).toBe('hubv2_rel_notundone <b>C1</b> <b>C2</b>');
        expect(words(RELATE, {kind: 'unmade', undo: false, after: []}).text).toBe('hubv2_rel_notmade <b>C1</b> <b>C2</b>');
    });

    it('of one that is gone name that one', () => {
        expect(words(RELATE, {kind: 'gone', gone: [2]})).toEqual({text: 'GONE <b>C2</b>', said: 'GONE <b>C2</b>', failed: true,
            whole: true});
    });
});
