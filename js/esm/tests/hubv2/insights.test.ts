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
 * Tests for the insights' store: the index by competency, and the newest-wins guard that drops a stale answer.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {LENSES, indexInsights, insightFacts, isLens, latest, offeredLenses, relatedCount, usageOf,
    withRelations} from '../../src/hubv2/insights';
import type {Insights, PathItem} from '../../src/hubv2/types';

const ANSWER: Insights = {
    frameworkid: 4,
    exact: true,
    usagelevel: 'exact',
    usage: [{competencyid: 7, courses: 2, modules: 1, templates: 0, plans: 3}],
    rules: [{competencyid: 1, type: 'points', label: 'Points', outcome: 'none', required: 3, available: 3, requiredchildren: 1,
        children: [{id: 7, points: 2, required: true}, {id: 8, points: 1, required: false}], canfire: true}],
    relations: [{competencyid: 7, count: 1, pathids: [1]}, {competencyid: 8, count: 1, pathids: [1, 4]}],
    pairs: [{a: 7, b: 8}],
    checks: [{code: 'idnumber_empty', competencyid: 7, params: [], branchid: 1},
        {code: 'unused', competencyid: 7, params: [], branchid: 1},
        {code: 'idnumber_empty', competencyid: 8, params: [], branchid: 1}],
    branches: [{id: 1, name: 'Domain A'}],
    summary: {competencies: 3, maxdepth: 2, withrule: 1, relations: 1, findings: 3},
};

describe('the index', () => {
    it('finds each competency\'s use, rule, place in a parent\'s rule, relations and findings', () => {
        const index = indexInsights(ANSWER);
        expect(usageOf(index, 7, 'plans')).toBe(3);
        expect(usageOf(index, 8, 'courses')).toBe(0);
        expect(index.rules.get(1)?.required).toBe(3);
        expect(index.ruled.get(7)).toEqual({parent: 1, points: 2, required: true});
        expect(index.ruled.get(1)).toBeUndefined();
        expect(index.relations.get(8)).toBe(1);
        expect([index.pairs, index.paths.get(8)]).toEqual([[[7, 8]], [1, 4]]);
        expect(index.checks.get(7)?.map((check) => check.code)).toEqual(['idnumber_empty', 'unused']);
        expect(index.checks.get(8)?.length).toBe(1);
        // The checker's own order and parts, worked out here once.
        expect(index.findings.map(({code, competencyid}) => `${code} ${competencyid}`))
            .toEqual(['unused 7', 'idnumber_empty 7', 'idnumber_empty 8']);
        expect(index.parts.map(({code, start, count}) => [code, start, count]))
            .toEqual([['unused', 0, 1], ['idnumber_empty', 1, 2]]);
        expect(index.branches.get(1)).toBe('Domain A');
    });
});

describe('the index after a relation was written', () => {
    const item = (id: number, pathids: number[] = []): PathItem => ({id, shortname: '', idnumber: '', path: '', pathids});

    it('has the pairs, the counts, the places and the number of what the list says now, and all else as it was', () => {
        const before = indexInsights(ANSWER);
        const index = withRelations(before, 9, [2], [item(7, [1]), item(3)]);
        expect(index.pairs).toEqual([[3, 9], [7, 8], [7, 9]]);
        expect([3, 7, 8, 9].map((id) => index.relations.get(id))).toEqual([1, 2, 1, 2]);
        expect([index.paths.get(9), index.paths.get(3), index.paths.get(8)]).toEqual([[2], [], [1, 4]]);
        expect(index.answer.summary.relations).toBe(3);
        expect(index.answer.pairs).toHaveLength(3);
        // The findings, which may be thousands and where the checker stands among them, are the same objects.
        expect([index.findings, index.usage, index.rules]).toEqual([before.findings, before.usage, before.rules]);
        expect(index.findings).toBe(before.findings);
    });

    it('has no trace of a competency that is left with none', () => {
        const index = withRelations(indexInsights(ANSWER), 7, [1], []);
        expect([index.pairs, index.relations.size, index.answer.relations, index.answer.summary.relations]).toEqual([[], 0, [], 0]);
    });

    it('is the same one when it said so already, so that nothing is drawn again', () => {
        const index = indexInsights(ANSWER);
        expect(withRelations(index, 7, [1], [item(8, [1, 4])])).toBe(index);
        expect(withRelations(index, 5, [], [])).toBe(index);
    });

    it('are counted by the current one\'s own list once that is read, else by the answer, and by nothing before either', () => {
        const index = indexInsights(ANSWER);
        const items = [item(8, [1, 4]), item(3)];
        expect([relatedCount(7, 7, items, index), relatedCount(7, null, [], index), relatedCount(8, 7, items, index)])
            .toEqual([2, 1, 1]);
        expect([relatedCount(5, 7, items, index), relatedCount(7, 7, items, null)]).toEqual([0, 2]);
        expect([relatedCount(7, null, [], null), relatedCount(null, null, [], index)]).toEqual([null, null]);
    });
});

describe('the lenses', () => {
    it('are the four the server allows, and nothing else is one', () => {
        expect([...LENSES]).toEqual(['none', 'usage', 'rules', 'relations']);
        expect(['none', 'usage', 'rules', 'relations'].every(isLens)).toBe(true);
        ['', 'Usage', 'checker', null, 1].forEach((value) => expect(isLens(value)).toBe(false));
    });

    it('are all offered, but usage to who is told none; before the answer, to who manages the framework', () => {
        const usage = (usagelevel: 'exact' | 'presence' | 'none' | null, canmanage: boolean): boolean =>
            offeredLenses({current: 'none', usagelevel, canmanage}).includes('usage');
        [true, false].forEach((manages) => {
            expect([usage('exact', manages), usage('presence', manages), usage('none', manages)]).toEqual([true, true, false]);
            expect(usage(null, manages)).toBe(manages);
        });
        expect(offeredLenses({current: 'none', usagelevel: 'none', canmanage: true})).toEqual(['none', 'rules', 'relations']);
        // The one shown stays, though the answer says it is not told.
        expect(offeredLenses({current: 'usage', usagelevel: 'none', canmanage: false})).toEqual([...LENSES]);
    });

    it('are offered by what the answer tells, once there is one', () => {
        expect([insightFacts(null).usagelevel, insightFacts(indexInsights(ANSWER)).usagelevel]).toEqual([null, 'exact']);
    });
});

describe('the newest-wins guard', () => {
    it('keeps only the newest request\'s answer, whatever order the answers come in', () => {
        const guard = latest();
        const first = guard.begin();
        const second = guard.begin();
        // The second answer arrives first and is kept; the first, arriving later, is stale and dropped.
        expect(guard.current(second)).toBe(true);
        expect(guard.current(first)).toBe(false);
    });

    it('drops every request made so far once dropped', () => {
        const guard = latest();
        const ticket = guard.begin();
        expect(guard.current(ticket)).toBe(true);
        guard.drop();
        expect(guard.current(ticket)).toBe(false);
        expect(guard.current(guard.begin())).toBe(true);
    });

    it('is waited for until nothing is on its way, whoever asked, and whatever took its place', async() => {
        const guard = latest();
        const ends: (() => void)[] = [];
        const ask = (): void => {
            guard.begin();
            guard.keep(new Promise<void>((resolve) => {
                ends.push(resolve);
            }));
        };
        let told = 0;
        const turn = async(): Promise<void> => {
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
        };
        await guard.idle();
        ask();
        guard.idle().then(() => told++).catch(() => undefined);
        await turn();
        expect(told).toBe(0);
        ask();
        ends[0]();
        await turn();
        expect(told).toBe(0);
        ends[1]();
        await turn();
        expect(told).toBe(1);
        // One that failed is over too, and what was dropped keeps nobody waiting for more than itself.
        guard.keep(Promise.reject(new Error('lost')));
        guard.drop();
        await guard.idle();
    });

    it('serves a store that ignores a stale answer: the shape the workspace follows', async() => {
        const guard = latest();
        const kept: number[] = [];
        const resolvers: ((value: number) => void)[] = [];
        const ask = (): Promise<void> => {
            const ticket = guard.begin();
            return new Promise<number>((resolve) => resolvers.push(resolve)).then((value) => {
                if (guard.current(ticket)) {
                    kept.push(value);
                }
                return undefined;
            });
        };
        const slow = ask();
        const fast = ask();
        resolvers[1](2);
        resolvers[0](1);
        await Promise.all([slow, fast]);
        expect(kept).toEqual([2]);
    });
});
