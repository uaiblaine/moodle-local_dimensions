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
 * Tests for the tests' copy of core: it moves competencies as core does, case by case of the table that
 * tests/local/core_move_facts_test.php runs against core itself, and that its relations are those of core_relation_facts_test.php.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {MoveCall} from '../../src/hubv2/movesteps';
import {GONE, fakeCore} from './fakecore';

/** A competency of a case, by letter. */
type CaseRow = {parent?: string, number: number, rule?: boolean};

/** One case: what is stored before and after, and each call with its answer. */
type Case = {
    name: string,
    start: Record<string, CaseRow>,
    calls: ['parent' | 'up' | 'down', string, string | null, boolean | 'refused'][],
    end: Record<string, CaseRow>,
};

const cases = JSON.parse(readFileSync(join(__dirname, '../../../../tests/fixtures/core_move_cases.json'), 'utf8')) as Case[];

/** One case of the relations: the competencies by letter, the rows before and after, and each call with its answer. */
type RelationCase = {
    name: string,
    competencies: Record<string, {parent?: string, elsewhere?: boolean}>,
    relations: [string, string][],
    calls: ['add' | 'remove' | 'move' | 'list', string, string | null, boolean | string | string[]][],
    end: [string, string][],
};

const relationcases = JSON.parse(readFileSync(join(__dirname, '../../../../tests/fixtures/core_relation_cases.json'), 'utf8')) as
    RelationCase[];

/** The service of each call about a relation. */
const SERVICES = {
    add: 'core_competency_add_related_competency', remove: 'core_competency_remove_related_competency',
    list: 'local_dimensions_list_related_competencies',
};

/** An id no competency of a case has. */
const NONE = 999;

/**
 * A case's rows with every member.
 *
 * @param {object} rows The rows by letter.
 * @returns {object} The same, filled.
 */
const filled = (rows: Record<string, CaseRow>) => Object.fromEntries(Object.entries(rows).map(([letter, row]) =>
    [letter, {parent: row.parent ?? null, number: row.number, rule: row.rule ?? false}]));

describe('the copy of core', () => {
    it.each(cases.map((one) => [one.name, one] as const))('%s', async(name, {start, calls, end}) => {
        const letters = Object.keys(start);
        /**
         * The id of a letter: its place in the case, from 1, as the site numbers them.
         *
         * @param {string|null} letter The letter, null for the top level.
         * @returns {number} The id.
         */
        const idOf = (letter: string | null): number => {
            const index = letters.indexOf(letter ?? '');
            return letter === null ? 0 : (index < 0 && NONE) || index + 1;
        };
        const core = fakeCore(letters.map((letter) => {
            const {parent = null, number, rule} = start[letter];
            return {id: idOf(letter), parent: idOf(parent), number, rule};
        }));
        /**
         * What the copy holds, in the case's shape.
         *
         * @returns {object} The rows by letter.
         */
        const stored = () => Object.fromEntries(core.stored().map((row) => [letters[row.id - 1],
            {parent: row.parent === 0 ? null : letters[row.parent - 1], number: row.number, rule: row.rule}]));
        expect(stored()).toEqual(filled(start));

        for (const [kind, moved, target, expected] of calls) {
            const call: MoveCall = kind === 'parent' ? {kind, parent: idOf(target)} : {kind};
            const answer = await core.deps.send(idOf(moved), [call]).then(([value]: boolean[]) => value, () => 'refused');
            expect(answer).toBe(expected);
        }
        expect(stored()).toEqual(filled(end));
    });

    it('refuses a reader every call and changes nothing, where a manager\'s changes the order', async() => {
        const seeds = [{id: 1}, {id: 2}, {id: 3}];
        for (const call of [{kind: 'up'}, {kind: 'down'}, {kind: 'parent', parent: 3}] as MoveCall[]) {
            const reader = fakeCore(seeds, {canmanage: false});
            const manager = fakeCore(seeds);
            const before = manager.stored();
            await expect(reader.deps.send(2, [call])).rejects.toMatchObject({errorcode: 'nopermissions'});
            expect(reader.stored()).toEqual(before);
            await manager.deps.send(2, [call]);
            expect(manager.stored()).not.toEqual(before);
        }
    });

    it('stops a request at the first refusal, and what ran before it stays done', async() => {
        const core = fakeCore([{id: 1}, {id: 2}, {id: 3}, {id: 4}]);
        core.plan.faults[2] = 'refuse';
        await expect(core.deps.send(4, [{kind: 'up'}, {kind: 'up'}, {kind: 'up'}])).rejects.toMatchObject({errorcode: 'refused'});
        expect(core.order(0)).toEqual([1, 2, 4, 3]);
        expect(core.log.calls).toEqual(['up 4']);
    });
});

describe('the copy of core, related', () => {
    it.each(relationcases.map((one) => [one.name, one] as const))('%s', async(name, {competencies, relations, calls, end}) => {
        const letters = Object.keys(competencies);
        /**
         * The id of a letter.
         *
         * @param {string} letter The letter.
         * @returns {number} The id.
         */
        const idOf = (letter: string): number => (letters.indexOf(letter) + 1) || NONE;
        const core = fakeCore(letters.map((letter) => {
            const {parent, elsewhere} = competencies[letter];
            return {id: idOf(letter), parent: parent ? idOf(parent) : 0, name: letter, elsewhere};
        }));
        core.others.relate(...relations.map(([a, b]): [number, number] => [idOf(a), idOf(b)]));
        /**
         * The rows, in the case's shape.
         *
         * @returns {Array} The pairs of letters.
         */
        const stored = () => core.related().map((pair) => pair.map((id) => letters[id - 1]));
        expect(stored()).toEqual(relations);

        for (const [what, first, second, expected] of calls) {
            const asked = what === 'move'
                ? core.deps.send(idOf(first), [{kind: 'parent', parent: idOf(second as string)}])
                    .then((value) => (value as [boolean])[0])
                : core.relate([{methodname: SERVICES[what], args: {competencyid: idOf(first),
                    ...(second === null ? {} : {relatedcompetencyid: idOf(second)})}}])[0];
            const answer = await asked.then((value) => (what === 'list'
                ? (value as {items: {shortname: string}[]}).items.map((item) => item.shortname).sort() : value),
            ({errorcode}: {errorcode: string}) => (errorcode === GONE.errorcode ? 'gone' : 'invalid'));
            expect(answer).toEqual(expected);
        }
        expect(stored()).toEqual(end);
    });

    it('refuses a reader both and stores nothing, where a manager\'s changes the rows', async() => {
        const seeds = [{id: 1}, {id: 2}, {id: 3}];
        for (const [what, other] of [['add', 3], ['remove', 2]] as const) {
            const call = [{methodname: SERVICES[what], args: {competencyid: 1, relatedcompetencyid: other}}];
            const [reader, manager] = [fakeCore(seeds, {canmanage: false}), fakeCore(seeds)];
            [reader, manager].forEach((core) => core.others.relate([1, 2]));
            await expect(reader.relate(call)[0]).rejects.toMatchObject({errorcode: 'nopermissions'});
            expect(reader.related()).toEqual([[1, 2]]);
            await expect(manager.relate(call)[0]).resolves.toBe(true);
            expect(manager.related()).not.toEqual([[1, 2]]);
        }
    });

    it('rejects every call from the first refusal on, and answers those before it', async() => {
        const core = fakeCore([{id: 1}, {id: 2}]);
        const answers = await Promise.allSettled(core.relate([
            {methodname: SERVICES.list, args: {competencyid: 1}},
            {methodname: SERVICES.add, args: {competencyid: 1, relatedcompetencyid: 1}},
            {methodname: SERVICES.list, args: {competencyid: 1}},
        ]));
        expect(answers.map(({status}) => status)).toEqual(['fulfilled', 'rejected', 'rejected']);
        expect(core.relations.calls).toEqual(['list 1', 'add 1 1']);
    });
});
