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
 * Tests for "See where it is used": what the lens counts, and what is opened, so that no use stays in a closed branch.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsIndex} from '../../src/hubv2/insights';
import {ROOT, createTree, expandPath, hasBranch, insertChildren, visibleItems} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {Insights, InsightUsage} from '../../src/hubv2/types';
import {OPENED, PLACE_BATCH, measureInUse, openUses} from '../../src/hubv2/whereused';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

let core: FakeCore;
let tree: Tree;
const did = {reads: [] as number[], branches: [] as number[], again: [] as boolean[]};

/**
 * The insights of a structure.
 *
 * @param {Array} usage What is used: the competency and, of its uses, those that are not 0.
 * @returns {object} The index.
 */
const insights = (...usage: Partial<InsightUsage>[]): InsightsIndex => indexInsights({
    usage: usage.map((row) => ({competencyid: 0, courses: 0, modules: 0, templates: 0, plans: 0, ...row})),
    rules: [], relations: [], pairs: [], checks: [], branches: [],
} as unknown as Insights);

/**
 * Show the uses of a part of the structure, over the tree as it is.
 *
 * @param {number} within The branch.
 * @param {Array} answers The insights as they are, and as they are read again.
 * @returns {Promise} Resolves with the first of those opened.
 */
const show = (within: number, ...answers: (InsightsIndex | null)[]): Promise<number | null> => openUses(within, 'courses', {
    tree: () => tree,
    insights: async(again) => {
        did.again.push(again);
        return answers[again ? 1 : 0] ?? null;
    },
    read: async(ids) => {
        did.reads.push(ids.length);
        return (await core.deps.read({nodes: ids, pages: []})).nodes;
    },
    // As the workspace does it: each branch on the way is read once, and those above it are opened.
    open: async(id, pathids) => {
        [ROOT, ...pathids].filter((parent) => !hasBranch(tree, parent)).forEach((parent) => {
            tree = insertChildren(tree, parent, core.browse(parent, 0, 100));
        });
        tree = expandPath(tree, pathids);
    },
    openBranch: (id) => did.branches.push(id),
});

/**
 * The competencies that are drawn.
 *
 * @returns {Array} They.
 */
const drawn = (): number[] => visibleItems(tree).flatMap((item) => (item.kind === 'competency' ? [item.id] : []));

beforeEach(() => {
    core = fakeCore([{id: 1}, {id: 2}, {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 121, parent: 12}, {id: 21, parent: 2}]);
    tree = createTree(core.browse(0, 0, 100));
    Object.assign(did, {reads: [], branches: [], again: []});
});

describe('what the lens counts for a structure', () => {
    it('is what it counts already when that marks one, else the first that does', () => {
        expect(measureInUse(insights({competencyid: 1, courses: 2, plans: 1}), 'plans')).toBe('plans');
        expect(measureInUse(insights({competencyid: 1, plans: 3}), 'courses')).toBe('plans');
        expect(measureInUse(insights({competencyid: 1, templates: 1, plans: 3}), 'courses')).toBe('templates');
    });

    it('is nothing when none is marked by any, or nobody knows', () => {
        expect([measureInUse(insights(), 'courses'), measureInUse(null, 'courses')]).toEqual([null, null]);
    });
});

describe('the uses of a branch', () => {
    it('are shown where they are, a use on a grandchild of a closed branch too', async() => {
        expect(drawn()).toEqual([1, 2]);
        expect(await show(1, insights({competencyid: 121, courses: 1}, {competencyid: 21, courses: 1}))).toBe(121);
        // The other branch stays closed: it was not asked about.
        expect(drawn()).toEqual([1, 11, 12, 121, 2]);
    });

    it('are those of what is counted, and the first of them in the tree is told', async() => {
        await show(1, insights({competencyid: 121, plans: 2}, {competencyid: 11, courses: 1}));
        expect(drawn()).toEqual([1, 11, 12, 2]);
        expect(await show(1, insights({competencyid: 121, courses: 2}, {competencyid: 12, courses: 1}))).toBe(12);
    });

    it('are read again when the insights know of none, and the branch is opened when they still do', async() => {
        expect(await show(1, insights(), insights({competencyid: 12, courses: 1}))).toBe(12);
        expect([did.again, did.branches]).toEqual([[false, true], []]);
        expect(await show(1, null, null)).toBeNull();
        expect(did.branches).toEqual([1]);
    });
});

describe('the uses of a structure', () => {
    it('are shown in every branch', async() => {
        expect(await show(ROOT, insights({competencyid: 21, courses: 1}, {competencyid: 121, courses: 1}))).toBe(121);
        expect([drawn(), did.again]).toEqual([[1, 11, 12, 121, 2, 21], [false]]);
    });

    it('are opened as far as the panes take, a few requests at most', async() => {
        const parents = Array.from({length: 200}, (none, at) => 1000 + at);
        core = fakeCore(parents.flatMap((id) => [{id}, {id: id + 1000, parent: id}]));
        tree = createTree(core.browse(0, 0, 10));
        const uses = insights(...parents.map((id) => ({competencyid: id + 1000, courses: 1})));
        await show(ROOT, uses);
        expect([tree.expanded.length, did.reads]).toEqual([OPENED, [PLACE_BATCH]]);
        // None of them in the branch that was asked about: the requests end.
        const many = insights(...Array.from({length: 3000}, (none, at) => ({competencyid: 5000 + at, courses: 1})));
        did.reads = [];
        await show(1000, many, null);
        expect(did.reads).toHaveLength(10);
    });
});
