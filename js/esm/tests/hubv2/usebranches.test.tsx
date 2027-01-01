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
 * Tests for the branches as they are opened and read on: one request at a time, what is said, and what becomes of one that is lost.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT, createTree, insertChildren, isExpanded, putFresh, setExpanded, visibleItems} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {NodePage, StructureNode} from '../../src/hubv2/types';
import {useBranches} from '../../src/hubv2/usebranches';
import type {Branches} from '../../src/hubv2/usebranches';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));

const labels = {'hubv2_branch_opening': 'Opening {$a}', 'hubv2_branch_failed': '{$a} failed', 'hubv2_more_failed': 'rest failed',
    'hubv2_branches_failed': '{$a} branches failed',
    'core:loading': 'Loading'} as unknown as Labels;
const node = (id: number, parentid: number, haschildren = false): StructureNode =>
    ({id, parentid, shortname: `C${id}`, haschildren} as StructureNode);
const REFUSED = {errorcode: 'nopermissions', message: 'no'};
const LOST = new Error('Failed to fetch');

let answers: {parent: number, append: boolean, atleast?: number, come: (page: NodePage) => void,
    fail: (reason: unknown) => void}[] = [];
let branches: Branches;
let tree: Tree;
let commit: (update: (current: Tree) => Tree) => void;

/**
 * A workspace with two parents and a leaf, the first level two of four.
 *
 * @returns {ReactNode} What is said, and what was lost.
 */
const Holder = (): ReactNode => {
    const [current, setTree] = useState(() => createTree({items: [node(1, ROOT, true), node(2, ROOT, true)], total: 4}));
    const treeRef = useRef(current);
    commit = (update) => {
        treeRef.current = update(treeRef.current);
        setTree(treeRef.current);
    };
    tree = current;
    branches = useBranches({labels, rootname: 'Teaching', tree: current, treeRef, commit, read: (parent, append) =>
        new Promise((resolve, reject) => {
            answers.push({parent, append, come: resolve, fail: reject});
        }), again: (parent, atleast) => new Promise((resolve, reject) => {
        answers.push({parent, append: false, atleast, come: resolve, fail: reject});
    })});
    return <><p role="status">{branches.said}</p><p role="alert">{branches.lost}</p></>;
};

const said = (): string[] => ['status', 'alert'].map((role) =>
    document.querySelector(`[role="${role}"]`)?.textContent ?? '');
const rows = (): (string | number)[] => visibleItems(tree).map((item) => (item.kind === 'competency' ? item.id
    : `${item.failed ? 'lost' : 'more'} ${item.parent}`));
const run = async<T, >(job: () => T): Promise<Awaited<T>> => {
    let outcome: unknown;
    await act(async() => {
        outcome = await job();
        await Promise.resolve();
    });
    return outcome as Awaited<T>;
};
/**
 * Ask for something and let its request go out, the answer still to come.
 *
 * @param {Function} job What asks.
 * @returns {Promise} What it ends in.
 */
const start = <T, >(job: () => Promise<T>): {end: Promise<T>} => {
    let end: Promise<T> | undefined;
    act(() => {
        end = job();
        end.catch(() => undefined);
    });
    return {end: end as Promise<T>};
};
const pass = (time: number): void => act(() => {
    jest.advanceTimersByTime(time);
});

beforeEach(() => {
    jest.useFakeTimers();
    answers = [];
    render(<Holder />);
});
afterEach(() => jest.useRealTimers());

describe('a branch that could not be read again when it had to be', () => {
    const stale = (total: number): Promise<void> => run(() => commit((current) => putFresh(insertChildren(current, 1,
        {items: [node(11, 1), node(12, 1)], total: 2}), {...node(1, ROOT, true), childcount: total})));
    const is = (): boolean | undefined => tree.branches[1].stale;

    it('is read from its start by what loads more of it, and by opening it', async() => {
        await stale(3);
        expect(is()).toBe(true);
        start(() => branches.next(1));
        expect(answers.map(({append, atleast}) => [append, atleast])).toEqual([[false, 3]]);
        await run(() => answers[0].come({items: [node(12, 1), node(13, 1), node(14, 1)], total: 3}));
        expect([tree.branches[1], tree.nodes[11]]).toEqual([{ids: [12, 13, 14], total: 3}, undefined]);
        await stale(1);
        start(() => branches.open(1));
        expect([answers.length, answers[1]?.atleast, rows()[1]]).toEqual([2, 3, 11]);
        await run(() => answers[1].come({items: [node(12, 1)], total: 1}));
        expect(tree.branches[1]).toEqual({ids: [12], total: 1});
        // The control: one that is not stale is opened, and nothing asked.
        await run(() => commit((current) => setExpanded(current, 1, false)));
        start(() => branches.open(1));
        expect(answers).toHaveLength(2);
    });

    it('has the row of what was lost once more where nobody answers, though none of it seems to be missing', async() => {
        await stale(1);
        start(() => branches.open(1));
        await run(() => answers[0].fail(LOST));
        expect(rows()).toContain('lost 1');
        start(() => branches.next(1));
        await run(() => answers[1].come({items: [node(12, 1)], total: 1}));
        expect([rows().includes('lost 1'), is()]).toEqual([false, undefined]);
    });
});

describe('a branch', () => {
    it('is asked for once however often a key is pressed, and opens with what comes', async() => {
        const {end} = start(() => branches.open(1));
        start(() => branches.open(1));
        start(() => branches.next(1));
        expect(answers.map(({parent, append}) => [parent, append])).toEqual([[1, false]]);
        expect([branches.opening, branches.paging]).toEqual([[1], []]);
        // Whoever would wait for it again is told that somebody does.
        expect([branches.asked(1), branches.asked(2)]).toEqual([true, false]);
        answers[0].come({items: [node(11, 1)], total: 1});
        await run(() => end);
        expect([rows(), branches.opening, branches.asked(1)]).toEqual([[1, 11, 2, 'more 0'], [], false]);
        // Closed and opened again it asks for nothing.
        act(() => commit((current) => setExpanded(current, 1, false)));
        await run(() => branches.open(1));
        expect([answers.length, isExpanded(tree, 1)]).toEqual([1, true]);
    });

    it('says that it is waited for once that has lasted, and nothing of an answer that came at once', async() => {
        const {end} = start(() => branches.open(1));
        pass(499);
        expect(said()).toEqual(['', '']);
        pass(1);
        expect(said()).toEqual(['Opening C1', '']);
        answers[0].come({items: [node(11, 1)], total: 30});
        await run(() => end);
        expect(said()).toEqual(['', '']);
        start(() => branches.next(1));
        pass(500);
        expect(said()).toEqual(['Loading', '']);
    });

    it('that failed is a stop, and asks again', async() => {
        const {end} = start(() => branches.open(1));
        answers[0].fail(LOST);
        await run(() => end);
        expect([rows(), said()]).toEqual([[1, 'lost 1', 2, 'more 0'], ['', 'C1 failed']]);
        const again = start(() => branches.next(1, () => true));
        start(() => branches.next(1, () => true));
        expect([answers.length, branches.paging, said()]).toEqual([2, [1], ['', '']]);
        // The row stays while it waits, and it is the branch that is waited for.
        expect(rows()).toContain('lost 1');
        pass(500);
        expect(said()).toEqual(['Opening C1', '']);
        answers[1].fail(LOST);
        expect(await run(() => again.end)).toBeNull();
        expect(said()).toEqual(['', 'C1 failed']);
        const right = start(() => branches.next(1, () => true));
        answers[2].come({items: [node(11, 1), node(12, 1)], total: 2});
        expect(await run(() => right.end)).toBe(11);
        expect([rows(), said()]).toEqual([[1, 11, 12, 2, 'more 0'], ['', '']]);
    });

    it('that is refused is no branch that was lost: it stays closed, and whoever asked reports it', async() => {
        const {end} = start(() => branches.open(1));
        answers[0].fail(REFUSED);
        await run(() => expect(end).rejects.toBe(REFUSED));
        expect([rows(), said(), branches.opening]).toEqual([[1, 2, 'more 0'], ['', ''], []]);
    });
});

describe('the rest of a branch', () => {
    it('that is lost says so in the row that asked, and is the first level\'s too', async() => {
        const {end} = start(() => branches.next(ROOT));
        answers[0].fail(LOST);
        await run(() => end);
        expect([rows(), said()]).toEqual([[1, 2, 'lost 0'], ['', 'rest failed']]);
    });

    it('leads to its first competency whoever is still on the row, as the answer comes', async() => {
        let there = true;
        const stays = start(() => branches.next(ROOT, () => there));
        // One that was moved here meanwhile is not new.
        answers[0].come({items: [node(2, ROOT, true), node(3, ROOT)], total: 4});
        expect(await run(() => stays.end)).toBe(3);
        const leaves = start(() => branches.next(ROOT, () => there));
        there = false;
        answers[1].come({items: [node(4, ROOT)], total: 4});
        expect(await run(() => leaves.end)).toBeNull();
        expect(rows()).toEqual([1, 2, 3, 4]);
    });

    it('is not told, nor opened, once the branch was closed', async() => {
        const {end} = start(() => branches.open(1));
        answers[0].come({items: [node(11, 1)], total: 30});
        await run(() => end);
        const more = start(() => branches.next(1));
        act(() => commit((current) => setExpanded(current, 1, false)));
        answers[1].fail(LOST);
        await run(() => more.end);
        expect([rows(), said()]).toEqual([[1, 2, 'more 0'], ['', '']]);
    });
});

describe('a request that is lost after another one brought the same', () => {
    const PAGE = {items: [node(11, 1)], total: 60};
    const WHOLE = [[1, 11, 'more 1', 2, 'more 0'], ['', '']];
    const elsewhere = (page: NodePage, append = false): void => act(() =>
        commit((current) => insertChildren(current, 1, page, append)));

    it('is nothing when a key asked for it, and the branch is open as was asked', async() => {
        const {end} = start(() => branches.open(1));
        elsewhere(PAGE);
        answers[0].fail(LOST);
        await run(() => end);
        expect([rows(), said()]).toEqual(WHOLE);
    });

    it('is nothing when "Expand all" asked for it', async() => {
        const {end} = start(() => branches.open(1));
        answers[0].come(PAGE);
        await run(() => end);
        await run(() => branches.miss([{parent: 1, had: null}]));
        expect([rows(), said()]).toEqual(WHOLE);
        // Control: the one beside it was read by nobody.
        await run(() => branches.miss([{parent: 2, had: null}]));
        expect([rows(), said()]).toEqual([[1, 11, 'more 1', 2, 'lost 2', 'more 0'], ['', 'C2 failed']]);
    });

    it('is nothing when the row of a lost branch, or of a next page, asked for it', async() => {
        await run(() => branches.miss([{parent: 1, had: null}]));
        const again = start(() => branches.next(1));
        elsewhere(PAGE);
        answers[0].fail(LOST);
        await run(() => again.end);
        expect([rows(), said()]).toEqual(WHOLE);
        const next = start(() => branches.next(1));
        elsewhere({items: [node(12, 1)], total: 60}, true);
        answers[1].fail(LOST);
        await run(() => next.end);
        expect([rows(), said()]).toEqual([[1, 11, 12, 'more 1', 2, 'more 0'], ['', '']]);
        // The others were deleted meanwhile: no more of it is missing.
        const last = start(() => branches.next(1));
        elsewhere({items: [node(12, 1)], total: 1});
        answers[2].fail(LOST);
        await run(() => last.end);
        expect([rows(), said()]).toEqual([[1, 12, 2, 'more 0'], ['', '']]);
        // Control: the next page of the first level is still missing.
        const rest = start(() => branches.next(ROOT));
        answers[3].fail(LOST);
        await run(() => rest.end);
        expect(said()[1]).toBe('rest failed');
    });
});

describe('what was lost', () => {
    it('is told in one message with how many they are', async() => {
        const heard: (string | null)[] = [];
        const watch = new MutationObserver(() => heard.push(document.querySelector('[role="alert"]')?.textContent ?? null));
        watch.observe(document.querySelector('[role="alert"]') as Element, {childList: true, characterData: true, subtree: true});
        await run(() => branches.miss([{parent: 1, had: null}, {parent: 9, had: null}, {parent: 2, had: null}]));
        expect(rows()).toEqual([1, 'lost 1', 2, 'lost 2', 'more 0']);
        // One whose competency is gone has no row, and is not counted.
        expect(heard).toEqual(['2 branches failed']);
        watch.disconnect();
    });

    it('is no longer said once it was read or closed by another way', async() => {
        await run(() => branches.miss([{parent: 1, had: null}]));
        expect([rows(), said()[1]]).toEqual([[1, 'lost 1', 2, 'more 0'], 'C1 failed']);
        act(() => commit((current) => setExpanded(current, 1, false)));
        expect(said()[1]).toBe('');
    });

    it('is nothing where the competency is gone', async() => {
        await run(() => branches.miss([{parent: 9, had: null}]));
        expect(said()).toEqual(['', '']);
    });

    it('by the board is nothing either where somebody else has read it by then', async() => {
        const {end} = start(() => branches.open(1));
        answers[0].come({items: [node(11, 1)], total: 1});
        await run(() => end);
        const heard: (string | null)[] = [];
        const watch = new MutationObserver(() => heard.push(said()[1]));
        watch.observe(document.querySelector('[role="alert"]') as Element, {childList: true, characterData: true, subtree: true});
        // The other one is lost still: one is told, by its name.
        await run(() => branches.strand([{parent: 1, had: null}, {parent: 2, had: null}]));
        expect([heard, [...branches.adrift]]).toEqual([['C2 failed'], [2]]);
        watch.disconnect();
    });
});

describe('one ledger', () => {
    it('has who is led somewhere wait for a page a press asked for, and asks no other', async() => {
        const {end} = start(() => branches.open(1));
        const path = start(() => branches.load(1, false));
        expect(answers).toHaveLength(1);
        answers[0].come({items: [node(11, 1)], total: 30});
        await run(() => Promise.all([end, path.end]));
        expect([answers.length, rows()]).toEqual([1, [1, 11, 'more 1', 2, 'more 0']]);
        // The next page is another: two who want it have it once.
        const [one, other] = [start(() => branches.next(1, () => true)), start(() => branches.load(1, true))];
        expect(answers.map(({append}) => append)).toEqual([false, true]);
        answers[1].come({items: [node(12, 1)], total: 30});
        expect(await run(() => one.end)).toBe(12);
        await run(() => other.end);
        expect(answers).toHaveLength(2);
    });

    it('has a press that waited for somebody else\'s page lead to the first of it', async() => {
        const path = start(() => branches.load(ROOT, true));
        const press = start(() => branches.next(ROOT, () => true));
        expect(answers).toHaveLength(1);
        answers[0].come({items: [node(3, ROOT)], total: 4});
        await run(() => path.end);
        expect([await run(() => press.end), answers.length]).toEqual([3, 1]);
    });

    it('asks by itself once the other one was lost, which is told to who asked for that alone', async() => {
        const path = start(() => branches.load(1, false));
        const press = start(() => branches.open(1));
        answers[0].fail(LOST);
        await run(() => expect(path.end).rejects.toBe(LOST));
        expect([answers.length, rows(), said()[1]]).toEqual([2, [1, 2, 'more 0'], '']);
        answers[1].come({items: [node(11, 1)], total: 1});
        await run(() => press.end);
        expect(rows()).toEqual([1, 11, 2, 'more 0']);
    });
});
