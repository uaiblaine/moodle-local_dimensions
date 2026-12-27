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
 * Tests for every move of a competency, whole, against a copy of core: what is refused before anything is written, what is
 * sent, and what is said when a call fails, an answer is lost or somebody else was there.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    SETTLE_READINGS, SETTLE_WAIT, decide, isGone, isRefusal, moveAsk, offerEvent, readAgain, reasonOf, resolvePlace, runMove,
    undoAsk,
} from '../../src/hubv2/moves';
import type {Flight, MoveAsk, MoveOutcome, MoveProgress} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {Place} from '../../src/hubv2/movesteps';
import {ROOT, createTree, insertChildren, isExpanded, isWithin, setExpanded, settleMove} from '../../src/hubv2/tree';
import type {Placed, Tree} from '../../src/hubv2/tree';
import {offerAfter} from '../../src/hubv2/undo';
import {fakeCore, refusal} from './fakecore';
import type {FakeCore, Seed} from './fakecore';

/** Two branches with a rule on neither: 1 holds 11 to 14 (12 holds 121 and 122), 2 holds 21 and 22, 3 holds nothing. */
const SEEDS: Seed[] = [
    {id: 1}, {id: 2}, {id: 3},
    {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 13, parent: 1}, {id: 14, parent: 1},
    {id: 21, parent: 2}, {id: 22, parent: 2}, {id: 121, parent: 12}, {id: 122, parent: 12},
];

/**
 * The tree a person has on screen: some branches open, a page each.
 *
 * @param {object} core The copy of core.
 * @param {Array} open The open competencies, each after its parent.
 * @param {number} page How many children a page holds.
 * @returns {object} The tree.
 */
const treeOf = (core: FakeCore, open: number[] = [1, 2, 12], page: number = 25): Tree => open.reduce((tree, id) =>
    (tree.nodes[id]?.haschildren ? setExpanded(insertChildren(tree, id, core.browse(id, 0, page)), id, true) : tree),
createTree(core.browse(ROOT, 0, page)));

/**
 * A place in the middle of a parent's children, as the tree shows it.
 *
 * @param {object} tree The tree.
 * @param {number} parent The parent.
 * @param {number} position The place, counted without the competency.
 * @param {number} id The competency that moves.
 * @returns {object} The place, with its neighbours.
 */
const at = (tree: Tree, parent: number, position: number, id: number): Place => {
    const others = (tree.branches[parent]?.ids ?? []).filter((other) => other !== id);
    return {parent, position, after: others[position - 1] ?? null, before: others[position] ?? null};
};

/**
 * Whether a tree shows nothing core does not have: each branch it holds is the first part of core's.
 *
 * @param {object} tree The tree.
 * @param {object} core The copy of core.
 * @returns {void}
 */
const expectTrue = (tree: Tree, core: FakeCore): void => Object.entries(tree.branches).forEach(([parent, branch]) => {
    const order = core.order(Number(parent));
    expect(branch).toEqual({ids: order.slice(0, branch.ids.length), total: order.length});
    branch.ids.forEach((id) => {
        expect(tree.nodes[id]).toMatchObject({parentid: Number(parent), haschildren: core.order(id).length > 0});
        expect(tree.nodes[id].ruletype !== null).toBe(core.ruleOf(id));
    });
});

/**
 * Run a move and put its end in the tree.
 *
 * @param {object} core The copy of core.
 * @param {object} tree The tree before.
 * @param {object} ask The move.
 * @returns {Promise} Resolves with the outcome and the tree after.
 */
const move = async(core: FakeCore, tree: Tree, ask: MoveAsk): Promise<{outcome: MoveOutcome, tree: Tree}> => {
    const outcome = await runMove(ask, core.deps);
    return {outcome, tree: 'placed' in outcome && outcome.placed ? settleMove(tree, outcome.placed) : tree};
};

/**
 * Run a move that must write nothing.
 *
 * @param {object} core The copy of core.
 * @param {object} ask The move.
 * @returns {Promise} Resolves with the outcome.
 */
const refused = async(core: FakeCore, ask: MoveAsk): Promise<MoveOutcome> => {
    const before = core.stored();
    const outcome = await runMove(ask, core.deps);
    expect(core.log.calls).toEqual([]);
    expect(core.stored()).toEqual(before);
    return outcome;
};

describe('a move that is refused writes nothing', () => {
    it('inside itself, told by the fresh path while the tree still allows it', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.others.setParent(3, 121);
        expect(isWithin(tree, 3, 12)).toBe(false);
        expect(await refused(core, moveAsk(tree, 12, atTheEnd(3)))).toEqual({kind: 'inside'});
        expect(core.order(12)).toEqual([121, 122]);

        // Core would have taken it, and broken the branch up.
        const alone = fakeCore(SEEDS);
        const control = await move(alone, treeOf(alone), moveAsk(treeOf(alone), 12, atTheEnd(3)));
        expect(control.outcome.kind).toBe('moved');
        expect(alone.order(3)).toEqual([12]);
        expect(alone.order(12)).toEqual([121, 122]);
    });

    it('under itself', async() => {
        const core = fakeCore(SEEDS);
        expect(await refused(core, moveAsk(treeOf(core), 12, atTheEnd(12)))).toEqual({kind: 'inside'});
    });

    it('when the competency is gone, and its row may go', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        core.others.remove(12);
        expect(await refused(core, ask)).toEqual({kind: 'gone', what: 'competency', remove: [12]});
    });

    it('when it went with its parent', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        core.others.remove(1);
        expect(await refused(core, ask)).toEqual({kind: 'gone', what: 'competency', remove: [12, 1]});
    });

    it('when the new parent is gone', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        core.others.remove(3);
        expect(await refused(core, ask)).toEqual({kind: 'gone', what: 'parent', remove: [3]});
    });

    it('when nothing can be read any more, and then no row goes', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        core.plan.readable = false;
        expect(await refused(core, ask)).toEqual({kind: 'gone', what: 'competency', remove: []});
    });

    it('when somebody moved it to another parent, and the tree is given where', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.others.setParent(12, 2);
        const outcome = await refused(core, moveAsk(tree, 12, atTheEnd(3)));
        expect(outcome.kind).toBe('elsewhere');
        const after = settleMove(tree, (outcome as {placed: NonNullable<unknown>}).placed as never);
        expect(after.branches[2].ids).toEqual([21, 22, 12]);
        expectTrue(after, core);
    });

    it('when it is not among the children of the parent it names', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        const {read} = core.deps;
        const torn = {...core.deps, read: async(asked: Parameters<typeof read>[0]) => {
            const {nodes, pages} = await read(asked);
            return {nodes, pages: pages.map(({items, total}) => ({items: items.filter((item) => item.id !== 12), total}))};
        }};
        const before = core.stored();
        expect(await runMove(ask, torn)).toEqual({kind: 'lost', placed: null});
        expect(core.log.calls).toEqual([]);
        expect(core.stored()).toEqual(before);

        expect((await runMove(ask, core.deps)).kind).toBe('moved');
        expect(core.log.calls).toEqual(['parent 12 to 3']);
    });

    it.each([
        ['the old parent', [1], [{id: 1, shortname: 'C1', side: 'old'}]],
        ['the new parent', [2], [{id: 2, shortname: 'C2', side: 'new'}]],
        ['both', [1, 2], [{id: 1, shortname: 'C1', side: 'old'}, {id: 2, shortname: 'C2', side: 'new'}]],
    ])('when it would erase the rule of %s and nobody was told', async(whose, ruled, rules) => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        // Set after the page was drawn: the tree knows nothing of it.
        ruled.forEach((id) => core.others.setRule(id, true));
        expect(tree.nodes[1].ruletype).toBeNull();
        expect(await refused(core, moveAsk(tree, 12, atTheEnd(2)))).toEqual({kind: 'ask', rules});
        // Told of one that is not among them is not told.
        expect(await refused(core, moveAsk(tree, 12, atTheEnd(2), [3]))).toEqual({kind: 'ask', rules});

        const {outcome} = await move(core, tree, moveAsk(tree, 12, atTheEnd(2), ruled));
        expect(outcome).toMatchObject({kind: 'moved', rules, undo: null});
        expect(core.parentOf(12)).toBe(2);
        expect([1, 2].map(core.ruleOf)).toEqual([false, false]);
    });

    it('when a second rule appeared since the person was told of the first', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.others.setRule(1, true);
        core.others.setRule(2, true);
        expect(await refused(core, moveAsk(tree, 12, atTheEnd(2), [1]))).toMatchObject({kind: 'ask', rules: [{id: 1}, {id: 2}]});
    });

    it('when it is there already', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        expect((await refused(core, moveAsk(tree, 12, at(tree, 1, 1, 12)))).kind).toBe('same');
        expect((await refused(core, moveAsk(tree, 14, atTheEnd(1)))).kind).toBe('same');
        await runMove(moveAsk(tree, 12, at(tree, 1, 2, 12)), core.deps);
        expect(core.order(1)).toEqual([11, 13, 12, 14]);
    });

    it('when the readings before it fail', async() => {
        const core = fakeCore(SEEDS);
        core.plan.lostReads = [1];
        expect(await refused(core, moveAsk(treeOf(core), 12, atTheEnd(3)))).toEqual(
            {kind: 'not', reason: 'Failed to fetch', placed: null});
    });

    it('when the lane was emptied while it was read', async() => {
        const core = fakeCore(SEEDS);
        const ask = moveAsk(treeOf(core), 12, atTheEnd(3));
        let live = true;
        core.plan.beforeRead[1] = () => {
            live = false;
        };
        expect(await runMove(ask, {...core.deps, live: () => live})).toEqual({kind: 'cancelled', flight: null});
        expect(core.log.calls).toEqual([]);
    });

    it('for a reader, whom core refuses', async() => {
        const core = fakeCore(SEEDS, {canmanage: false});
        const tree = treeOf(core);
        const before = core.stored();
        const {outcome} = await move(core, tree, moveAsk(tree, 12, atTheEnd(3)));
        expect(outcome).toMatchObject({kind: 'not', reason: 'core says nopermissions'});
        expect(core.stored()).toEqual(before);
    });
});

describe('an Undo', () => {
    /**
     * Move a competency and take the record of it.
     *
     * @param {object} core The copy of core.
     * @param {number} id The competency.
     * @param {number} parent The new parent.
     * @param {number} position The place.
     * @returns {Promise} Resolves with the tree after, and the record.
     */
    const moved = async(core: FakeCore, id: number, parent: number, position: number) => {
        const tree = treeOf(core);
        const ask = moveAsk(tree, id, at(tree, parent, position, id));
        const done = await move(core, tree, ask);
        const record = offerAfter(null, offerEvent(ask, done.outcome));
        expect(record).not.toBeNull();
        return {tree: done.tree, record: record as NonNullable<typeof record>};
    };

    it('puts back the parent and the place, and offers nothing after', async() => {
        const core = fakeCore(SEEDS);
        const before = core.stored();
        const {tree, record} = await moved(core, 12, 2, 0);
        expect(core.order(2)).toEqual([12, 21, 22]);
        const ask = undoAsk(tree, record);
        const {outcome, tree: after} = await move(core, tree, ask);
        expect(outcome).toMatchObject({kind: 'moved', undo: null, at: {parent: 1, index: 1, after: 11, before: 13, total: 4}});
        expect(core.stored()).toEqual(before);
        expectTrue(after, core);
        expect(offerAfter(record, offerEvent(ask, outcome))).toBeNull();
    });

    it('is not sent when somebody moved it since inside the same branch', async() => {
        const core = fakeCore(SEEDS);
        const {tree, record} = await moved(core, 13, 1, 0);
        expect(core.order(1)).toEqual([13, 11, 12, 14]);
        core.others.step(13, 1);
        core.others.step(13, 1);
        const calls = core.log.calls.length;
        const {outcome} = await move(core, tree, undoAsk(tree, record));
        expect(outcome.kind).toBe('elsewhere');
        expect(core.log.calls).toHaveLength(calls);
        expect(core.order(1)).toEqual([11, 12, 13, 14]);
    });

    it('is sent when the branch changed around it and one neighbour is still there', async() => {
        const core = fakeCore(SEEDS);
        const {tree, record} = await moved(core, 14, 1, 1);
        expect(core.order(1)).toEqual([11, 14, 12, 13]);
        core.others.remove(12);
        const {outcome} = await move(core, tree, undoAsk(tree, record));
        expect(outcome.kind).toBe('moved');
        expect(core.order(1)).toEqual([11, 13, 14]);
    });

    it('is not sent when it is under another parent now', async() => {
        const core = fakeCore(SEEDS);
        const {tree, record} = await moved(core, 12, 2, 0);
        core.others.setParent(12, 3);
        const calls = core.log.calls.length;
        const {outcome} = await move(core, tree, undoAsk(tree, record));
        expect(outcome.kind).toBe('elsewhere');
        expect(core.log.calls).toHaveLength(calls);
        expect(core.parentOf(12)).toBe(3);
    });

    it('asks when a parent gained a rule since, and not without one', async() => {
        const core = fakeCore(SEEDS);
        const {tree, record} = await moved(core, 12, 2, 0);
        core.others.setRule(1, true);
        const calls = core.log.calls.length;
        const ask = undoAsk(tree, record);
        expect((await move(core, tree, ask)).outcome).toEqual({kind: 'ask', rules: [{id: 1, shortname: 'C1', side: 'new'}]});
        expect(core.log.calls).toHaveLength(calls);
        expect(core.ruleOf(1)).toBe(true);
        expect(offerAfter(record, offerEvent(ask, {kind: 'ask', rules: []}))).toBe(record);
        core.others.setRule(1, false);
        expect((await move(core, tree, ask)).outcome.kind).toBe('moved');
        expect(core.order(1)).toEqual([11, 12, 13, 14]);
    });

    it('goes back to where the server had it, not to where the tree showed it', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        // A colleague reorders the old branch after the page was drawn.
        core.others.step(12, 1);
        core.others.step(12, 1);
        expect(core.order(1)).toEqual([11, 13, 14, 12]);
        const ask = moveAsk(tree, 12, atTheEnd(3));
        const done = await move(core, tree, ask);
        expect(done.outcome).toMatchObject({kind: 'moved', was: {parent: 1, index: 3, after: 14, before: null, total: 4}});
        await move(core, done.tree, undoAsk(done.tree, (done.outcome as {undo: never}).undo));
        expect(core.order(1)).toEqual([11, 13, 14, 12]);
    });

    it('does not follow an old neighbour that was itself moved away', async() => {
        const core = fakeCore(SEEDS);
        const {tree, record} = await moved(core, 12, 2, 0);
        // 11, 13, 14 becomes 13, 14, 11: right after 11 would be the far end.
        core.others.step(11, 1);
        core.others.step(11, 1);
        await move(core, tree, undoAsk(tree, record));
        expect(core.order(1)).toEqual([13, 12, 14, 11]);
    });
});

describe('a move that goes', () => {
    it.each<[string, number, number, number | 'last', string[], number[]]>([
        ['to the end of another parent, one call', 12, 2, 'last', ['parent 12 to 2'], [21, 22, 12]],
        ['to its start', 12, 2, 0, ['parent 12 to 2', 'up 12', 'up 12'], [12, 21, 22]],
        ['to its middle', 12, 2, 1, ['parent 12 to 2', 'up 12'], [21, 12, 22]],
        ['under an empty parent', 12, 3, 0, ['parent 12 to 3'], [12]],
        ['to the top level', 12, ROOT, 1, ['parent 12 to 0', 'up 12', 'up 12'], [1, 12, 2, 3]],
        ['up in its own branch', 14, 1, 1, ['up 14', 'up 14'], [11, 14, 12, 13]],
        ['down in its own branch', 11, 1, 2, ['down 11', 'down 11'], [12, 13, 11, 14]],
        ['to the end of its own branch', 11, 1, 'last', ['down 11', 'down 11', 'down 11'], [12, 13, 14, 11]],
    ])('%s', async(name, id, parent, position, calls, order) => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        const ask = moveAsk(tree, id, position === 'last' ? atTheEnd(parent) : at(tree, parent, position, id));
        const {outcome, tree: after} = await move(core, tree, ask);
        expect(core.log.calls).toEqual(calls);
        expect(core.order(parent)).toEqual(order);
        const index = order.indexOf(id);
        expect(outcome).toMatchObject({kind: 'moved', rules: [], at: {
            parent, index, after: order[index - 1] ?? null, before: order[index + 1] ?? null, total: order.length,
        }});
        expect((outcome as {undo: unknown}).undo).toMatchObject({id, was: {parent: ask.from}, at: {parent, index}});
        expectTrue(after, core);
        expect(after.branches[parent].ids).toEqual(order);
        expect(isExpanded(after, parent)).toBe(true);
        // One reading before, one after.
        expect(core.log.reads).toHaveLength(2);
    });

    it('closes its own branch under another parent, and keeps it open in a reorder', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        expect(isExpanded(tree, 12)).toBe(true);
        const reordered = await move(core, tree, moveAsk(tree, 12, at(tree, 1, 0, 12)));
        expect(isExpanded(reordered.tree, 12)).toBe(true);
        expect(reordered.tree.branches[12].ids).toEqual([121, 122]);
        const away = await move(core, reordered.tree, moveAsk(reordered.tree, 12, atTheEnd(2)));
        expect(isExpanded(away.tree, 12)).toBe(false);
        expect(away.tree.branches[12]).toBeUndefined();
        expect(away.tree.nodes[121]).toBeUndefined();
    });

    it('stands beside the neighbour the person saw, whatever its number is by now', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        const ask = moveAsk(tree, 21, at(tree, 1, 3, 21));
        expect(ask.place).toMatchObject({after: 13, before: 14});
        core.others.step(14, -1);
        core.others.step(14, -1);
        core.others.step(14, -1);
        await move(core, tree, ask);
        expect(core.order(1)).toEqual([14, 11, 12, 13, 21]);
    });

    it('takes the other neighbour when the first is gone, then the number', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        const ask = moveAsk(tree, 21, at(tree, 1, 2, 21));
        core.others.remove(12);
        await move(core, tree, ask);
        expect(core.order(1)).toEqual([11, 21, 13, 14]);

        const both = fakeCore(SEEDS);
        both.others.remove(12);
        both.others.remove(13);
        await move(both, tree, ask);
        expect(both.order(1)).toEqual([11, 14, 21]);
    });
});

describe('a branch of 300', () => {
    const MANY: Seed[] = [{id: 1}, {id: 2}, ...Array.from({length: 300}, (none, index) => ({id: 1000 + index, parent: 1})),
        {id: 21, parent: 2}];

    it('is entered at the start in requests of fifty calls, with the progress told before each', async() => {
        const core = fakeCore(MANY);
        const tree = treeOf(core);
        const told: MoveProgress[] = [];
        const ask = moveAsk(tree, 21, at(tree, 1, 0, 21));
        const outcome = await runMove(ask, {...core.deps, onprogress: (progress) => told.push(progress)});
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 0, before: 1000, total: 301}});
        expect(core.log.requests).toEqual([50, 50, 50, 50, 50, 50, 1]);
        expect(told.map(({done}) => done)).toEqual([0, 50, 100, 150, 200, 250, 300]);
        expect(told[0]).toEqual({done: 0, calls: 301, requests: 7});
    });

    it('is searched whole when the competency is 200 places from where the tree has it', async() => {
        const core = fakeCore(MANY);
        const tree = treeOf(core);
        const ask = moveAsk(tree, 1005, at(tree, 1, 7, 1005));
        for (let step = 0; step < 200; step++) {
            core.others.step(1005, 1);
        }
        const outcome = await runMove(ask, core.deps);
        expect(outcome).toMatchObject({kind: 'moved', was: {index: 205, after: 1205, before: 1206}});
        // Right after 1007, which it was to follow.
        expect(core.order(1).slice(5, 9)).toEqual([1006, 1007, 1005, 1008]);
        expect(core.log.reads).toEqual([3, 2, 3]);
    });

    it('shows the row where it landed, past what was drawn', async() => {
        const core = fakeCore(MANY);
        const tree = treeOf(core);
        const {outcome, tree: after} = await move(core, tree, moveAsk(tree, 21, atTheEnd(1)));
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 300, after: 1299, before: null, total: 301}});
        expect(after.branches[1].ids).toHaveLength(301);
        expectTrue(after, core);
    });
});

describe('a call that fails', () => {
    const asks: [string, number, Place][] = [
        ['a change of parent', 12, {parent: 2, position: 0, after: null, before: 21}],
        ['a reorder', 14, {parent: 1, position: 0, after: null, before: 11}],
    ];

    it.each(asks)('%s: what is said is where it is, whichever call core refuses', async(name, id, place) => {
        for (let failing = 1; failing <= 3; failing++) {
            const core = fakeCore(SEEDS);
            const tree = treeOf(core);
            const before = core.order(tree.nodes[id].parentid);
            core.plan.faults[failing] = 'refuse';
            const {outcome, tree: after} = await move(core, tree, moveAsk(tree, id, place));
            expectTrue(after, core);
            expect(core.log.calls).toHaveLength(failing - 1);
            // A refusal is an answer: core is done, and one reading tells the end.
            expect(core.log.waits).toEqual([]);
            if (failing === 1) {
                expect(outcome).toMatchObject({kind: 'not', reason: 'core says refused'});
                expect(core.order(tree.nodes[id].parentid)).toEqual(before);
            } else {
                const index = core.order(place.parent).indexOf(id);
                expect(outcome).toMatchObject({kind: 'partly', reason: 'core says refused', at: {parent: place.parent, index}});
                expect((outcome as {undo: unknown}).undo).toMatchObject({id, at: {index}});
            }
        }
    });

    it('half way after a rule was erased offers no Undo', async() => {
        const core = fakeCore(SEEDS.map((seed) => (seed.id === 1 ? {...seed, rule: true} : seed)));
        const tree = treeOf(core);
        core.plan.faults[2] = 'refuse';
        const {outcome} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 0, 12), [1]));
        expect(outcome).toMatchObject({kind: 'partly', undo: null, rules: [{id: 1}]});

        const spared = fakeCore(SEEDS.map((seed) => (seed.id === 1 ? {...seed, rule: true} : seed)));
        spared.plan.faults[1] = 'refuse';
        expect((await move(spared, tree, moveAsk(tree, 12, at(tree, 2, 0, 12), [1]))).outcome.kind).toBe('not');
        expect(spared.ruleOf(1)).toBe(true);
    });

    it('is not read as "nobody knows" when only the answer was lost: two readings agree', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.faults[1] = 'lose after';
        const {outcome} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 0, 12)));
        expect(outcome).toMatchObject({kind: 'moved', at: {parent: 2, index: 0}});
        expect(core.log.waits).toEqual([SETTLE_WAIT]);
        expect(core.log.calls).toEqual(['parent 12 to 2', 'up 12', 'up 12']);
    });

    it('waits while the server still moves it, and offers an Undo of where it came to rest', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.faults[2] = 'lose after';
        core.plan.pace = 2;
        const {outcome} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 0, 12)));
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 0}, undo: {at: {index: 0}}});
        expect(core.log.waits).toHaveLength(2);
    });

    it('is not known when no two readings agree, and is when it is read again', async() => {
        const seeds: Seed[] = [{id: 1}, {id: 2}, ...Array.from({length: 9}, (none, index) => ({id: 21 + index, parent: 2}))];
        const core = fakeCore(seeds);
        const tree = treeOf(core);
        core.plan.faults[2] = 'lose after';
        core.plan.pace = 3;
        const ask = moveAsk(tree, 1, at(tree, 2, 0, 1));
        const outcome = await runMove(ask, core.deps);
        expect(outcome).toMatchObject({kind: 'unknown', reason: 'HTTP 504: Gateway Timeout'});
        expect(core.log.waits).toHaveLength(SETTLE_READINGS - 1);
        expect(offerAfter(null, offerEvent(ask, outcome))).toBeNull();
        const again = await readAgain((outcome as {flight: Flight}).flight, core.deps);
        expect(again).toMatchObject({kind: 'moved', at: {index: 0}, undo: null});
        expect(core.log.requests).toHaveLength(1);
    });

    it('read again tells the place and offers no Undo of what somebody else did meanwhile', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        // Lost before core ran it, and nothing could be read after it.
        core.plan.faults[1] = 'lose';
        core.plan.lostReads = [2, 3, 4];
        const ask = moveAsk(tree, 12, atTheEnd(2));
        const outcome = await runMove(ask, core.deps);
        expect(outcome).toMatchObject({kind: 'unknown', flight: {reason: 'HTTP 504: Gateway Timeout'}});
        core.others.setParent(12, 2);
        core.others.step(12, -1);
        const again = await readAgain((outcome as {flight: Flight}).flight, core.deps);
        expect(again).toMatchObject({kind: 'partly', at: {parent: 2}, undo: null, reason: 'HTTP 504: Gateway Timeout'});
        expect(offerAfter(null, offerEvent(ask, again))).toBeNull();
        expect(core.log.calls).toEqual([]);
        // The control: the same place, read right after its own writes, can be given back.
        const own = await runMove(moveAsk(settleMove(tree, (again as {placed: Placed}).placed), 12, atTheEnd(1)), core.deps);
        expect(own).toMatchObject({kind: 'moved', undo: {id: 12}});
    });

    it('read again where nothing had been written keeps the reason it stopped for', async() => {
        const core = fakeCore(SEEDS);
        core.plan.faults[1] = 'lose';
        core.plan.lostReads = [2, 3, 4];
        const outcome = await runMove(moveAsk(treeOf(core), 12, atTheEnd(2)), core.deps);
        expect(await readAgain((outcome as {flight: Flight}).flight, core.deps))
            .toMatchObject({kind: 'not', reason: 'HTTP 504: Gateway Timeout'});
    });

    it('is where it was when the request was lost before it ran', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.faults[1] = 'lose';
        const {outcome} = await move(core, tree, moveAsk(tree, 12, atTheEnd(2)));
        expect(outcome).toMatchObject({kind: 'not', reason: 'HTTP 504: Gateway Timeout'});
        expect(core.log.waits).toEqual([SETTLE_WAIT]);
    });

    it('is not known when the reading after it is lost', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.lostReads = [2];
        const outcome = await runMove(moveAsk(tree, 12, atTheEnd(2)), core.deps);
        expect(outcome.kind).toBe('unknown');
        expect((await readAgain((outcome as {flight: Flight}).flight, core.deps)).kind).toBe('moved');
    });
});

describe('somebody else at the same time', () => {
    it('one round more puts it right when a sibling came or went between two calls', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        // Counted for two siblings; a third arrives after the parent was set.
        core.plan.beforeCall[1] = () => core.others.add(23, 2);
        const {outcome, tree: after} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 0, 12)));
        expect(core.log.calls).toEqual(['parent 12 to 2', 'up 12', 'up 12', 'up 12']);
        expect(core.order(2)).toEqual([12, 21, 22, 23]);
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 0, total: 4}});
        expectTrue(after, core);
    });

    it('beside the neighbour it was to follow is there, though the branch grew: nothing more is sent', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.beforeRead[2] = () => {
            core.others.add(23, 2);
            [1, 2, 3].forEach(() => core.others.step(23, -1));
        };
        const {outcome} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 1, 12)));
        expect(core.order(2)).toEqual([23, 21, 12, 22]);
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 2}});
        expect(core.log.requests).toEqual([2]);
    });

    it('does not run after the neighbour it was to follow when that one is taken away afterwards', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.beforeRead[2] = () => [1, 2].forEach(() => core.others.step(21, 1));
        const {outcome} = await move(core, tree, moveAsk(tree, 12, at(tree, 2, 1, 12)));
        expect(core.order(2)).toEqual([12, 22, 21]);
        expect(outcome).toMatchObject({kind: 'moved', at: {index: 0, before: 22}});
        expect(core.log.requests).toEqual([2]);
    });

    it.each([undefined, 'reversed'] as const)('says it did not get there when the numbers do not let it (ties %s)', async(ties) => {
        const twice: Seed[] = [{id: 1}, {id: 2}, {id: 21, parent: 2, number: 0}, {id: 22, parent: 2, number: 1},
            {id: 23, parent: 2, number: 2}, {id: 24, parent: 2, number: 2}];
        const core = fakeCore(twice, {ties});
        const tree = treeOf(core);
        const {outcome, tree: after} = await move(core, tree, moveAsk(tree, 1, at(tree, 2, 3, 1)));
        // The first step passed nobody, the one of the second round passed both.
        expect(core.log.requests).toEqual([2, 1]);
        expect(outcome).toMatchObject({kind: 'partly', reason: '', at: {parent: 2, index: 2, total: 5}, undo: {id: 1}});
        expectTrue(after, core);
    });

    it('a number missing keeps it from the end, and that is what is said', async() => {
        const holes: Seed[] = [{id: 1}, {id: 2}, {id: 21, parent: 2, number: 0}, {id: 22, parent: 2, number: 1},
            {id: 23, parent: 2, number: 5}];
        const core = fakeCore(holes);
        const tree = treeOf(core);
        const {outcome} = await move(core, tree, moveAsk(tree, 1, atTheEnd(2)));
        expect(outcome).toMatchObject({kind: 'partly', at: {index: 2, total: 4}});
        expect(core.log.calls).toEqual(['parent 1 to 2', 'down 1']);
        // Every other place of the same branch is reached.
        for (const position of [0, 1, 2]) {
            const other = fakeCore(holes);
            await move(other, tree, moveAsk(tree, 1, at(tree, 2, position, 1)));
            expect(other.order(2).indexOf(1)).toBe(position);
        }
    });

    it('a competency taken to a third parent meanwhile is shown there, and is not theirs to undo', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.beforeRead[2] = () => core.others.setParent(12, 3);
        const {outcome, tree: after} = await move(core, tree, moveAsk(tree, 12, atTheEnd(2)));
        expect(outcome).toMatchObject({kind: 'partly', at: {parent: 3, index: 0}, undo: null});
        expect(core.log.requests).toEqual([1]);
        expect(after.branches[3].ids).toEqual([12]);
        expectTrue(after, core);
    });

    it('a competency deleted meanwhile is gone', async() => {
        const core = fakeCore(SEEDS);
        const tree = treeOf(core);
        core.plan.beforeCall[2] = () => core.others.remove(12);
        expect((await move(core, tree, moveAsk(tree, 12, at(tree, 2, 0, 12)))).outcome).toEqual(
            {kind: 'gone', what: 'competency', remove: [12]});
    });
});

describe('a lane emptied while a move is out', () => {
    it('sends no further request, and the flight kept in memory is read again', async() => {
        const seeds: Seed[] = [{id: 1}, {id: 2}, ...Array.from({length: 120}, (none, index) => ({id: 1000 + index, parent: 2}))];
        const core = fakeCore(seeds);
        const tree = treeOf(core);
        let live = true;
        let kept: Flight | null = null;
        core.plan.beforeCall[51] = () => {
            live = false;
        };
        const ask = moveAsk(tree, 1, at(tree, 2, 0, 1));
        const outcome = await runMove(ask, {...core.deps, live: () => live, onsend: (flight) => {
            kept = flight;
        }});
        expect(outcome).toEqual({kind: 'cancelled', flight: kept});
        expect(core.log.requests).toEqual([50, 50]);
        const again = await readAgain(kept as unknown as Flight, core.deps);
        expect(again).toMatchObject({kind: 'partly', reason: '', at: {parent: 2, index: 21, total: 121}, undo: null});
        expect(core.log.requests).toEqual([50, 50]);
    });
});

describe('the parts', () => {
    it('resolvePlace waits for a neighbour that may be among those not read', () => {
        const part = {at: {'0': 11, '1': 12}, total: 5};
        const place: Place = {parent: 1, position: 3, after: 13, before: 14};
        expect(resolvePlace(place, part)).toBeNull();
        expect(resolvePlace({...place, after: 12}, part)).toBe(2);
        expect(resolvePlace(place, {at: {'0': 11, '1': 12}, total: 2})).toBe(2);
        expect(resolvePlace({...place, position: 'last'}, part)).toBe(5);
        expect(resolvePlace({...place, position: 0}, part)).toBe(0);
    });

    it('decide sends nothing while a place is not known', () => {
        const core = fakeCore(SEEDS);
        const node = {...core.browse(1, 1, 1).items[0]};
        const ask = moveAsk(treeOf(core), 12, {parent: 2, position: 1, after: 21, before: 22});
        const from = {at: {'0': 11, '1': 12, '2': 13, '3': 14}, total: 4};
        const fresh = {
            moved: {found: true, node, pathids: [1]}, readable: true, from,
            parents: {
                '1': {found: true, node: core.browse(0, 0, 1).items[0]},
                '2': {found: true, node: core.browse(0, 1, 1).items[0]},
            },
        };
        expect(decide(ask, {...fresh, to: {at: {}, total: 2}})).toEqual({kind: 'lost'});
        expect(decide(ask, {...fresh, to: {at: {'0': 21, '1': 22}, total: 2}}).kind).toBe('send');
    });

    it('tells an answer of core from a request that was lost, and has the words of both', () => {
        expect(isRefusal(refusal('nopermissions'))).toBe(true);
        expect(isRefusal({error: 'Cannot connect', errorcode: 'dbconnectionfailed'})).toBe(true);
        expect(isRefusal({error: true, exception: {message: 'x', errorcode: 'y'}})).toBe(true);
        expect(isRefusal(new Error('missing response'))).toBe(false);
        expect(isRefusal(new TypeError('Failed to fetch'))).toBe(false);
        expect(isRefusal(null)).toBe(false);
        // What is not there any more, by the plugin's code and by each of core's: in production, and with the debugging shown.
        ['framework_gone', 'invalidrecordunknown', 'invalidrecord', 'invalidcoursemodule']
            .forEach((code) => expect([code, isGone(refusal(code))]).toEqual([code, true]));
        expect(isGone(refusal('nopermissions'))).toBe(false);
        expect(isGone(new Error('invalidrecord'))).toBe(false);
        expect(reasonOf({error: 'Cannot connect'})).toBe('Cannot connect');
        expect(reasonOf({error: true, exception: {message: 'Turned off', errorcode: 'y'}})).toBe('Turned off');
        expect(reasonOf(new Error('HTTP 504'))).toBe('HTTP 504');
        expect(reasonOf(undefined)).toBe('');
    });
});
