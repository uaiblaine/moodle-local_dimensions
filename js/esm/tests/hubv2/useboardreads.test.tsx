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
 * Tests for the board's own reading: a level at a time and seen whole, in as few requests as it takes, with an end whatever the
 * server says; and what becomes of what is lost, which the tree is not opened for.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render} from '@testing-library/react';
import {useRef, useState} from 'react';
import type {ReactNode} from 'react';
import type {Page} from '../../src/hubv2/boardreads';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT, hasBranch, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {NodePage} from '../../src/hubv2/types';
import {useBoardReads} from '../../src/hubv2/useboardreads';
import type {BoardReads} from '../../src/hubv2/useboardreads';
import {useBranches} from '../../src/hubv2/usebranches';
import type {Branches} from '../../src/hubv2/usebranches';
import {levelsOf, nodeOf, pageOf, treeOf} from './trees';
import type {Structure} from './trees';

// As the page's own: whoever asked hears of the end later than who waited for it.
jest.mock('../../src/hubv2/pending', () => ({
    track: (name: string, promise: Promise<unknown>) => promise.finally(() => undefined),
}));

const labels = {'hubv2_branch_opening': 'Opening {$a}', 'hubv2_branch_failed': '{$a} failed', 'hubv2_more_failed': 'rest failed',
    'hubv2_branches_failed': '{$a} branches failed', 'core:loading': 'Loading'} as unknown as Labels;
const LOST = new Error('HTTP 504: Gateway Timeout');
const REFUSED = {errorcode: 'nopermissions', message: 'no'};

// The structure as the server has it, what it does to a page it is asked for, and what was asked.
let all: Structure;
let answer: (page: Page, asked: number) => NodePage | Error | typeof REFUSED;
let requests: Page[][];
let singles: [number, boolean][];
// What one branch asked for alone ends in, null for its page.
let single: Error | null;
let reloads: number[];
let hold: (() => void)[] | null;
let tree: Tree;
let reads: BoardReads;
let branches: Branches;
let commit: (update: (current: Tree) => Tree) => void;
// How many competencies the tree had after each change: what somebody sees on the way.
let seen: number[];

const wait = (): Promise<void> => (hold === null ? Promise.resolve() : new Promise((resolve) => {
    hold?.push(resolve);
}));
const pageFor = (page: Page): NodePage => pageOf(all, page.parent, page.from);

/**
 * A workspace whose map is a board or not.
 *
 * @param {object} props Whether it is.
 * @returns {ReactNode} What was lost, in words.
 */
const Holder = ({active}: {active: boolean}): ReactNode => {
    const [current, setTree] = useState(() => treeOf(all, []));
    const treeRef = useRef(current);
    commit = (update) => {
        treeRef.current = update(treeRef.current);
        setTree(treeRef.current);
        seen.push(Object.keys(treeRef.current.nodes).length);
    };
    tree = current;
    branches = useBranches({labels, rootname: 'Teaching', tree: current, treeRef, commit, onboard: () => active,
        read: (parent, append) => {
            singles.push([parent, append]);
            return wait().then(() => {
                if (single) {
                    throw single;
                }
                return pageFor({parent, from: append ? treeRef.current.branches[parent]?.ids.length ?? 0 : 0});
            });
        }});
    reads = useBoardReads({
        active, tree: current, treeRef, commit, pagesize: 25, ledger: branches.ledger, lost: branches.adrift,
        lostNow: branches.adriftNow, strand: branches.strand,
        browse: async(pages) => {
            requests.push(pages);
            if (requests.length > 50) {
                throw new Error('It asks for ever.');
            }
            await wait();
            // As core does: it stops at the first call it refuses, and what comes after ends as that did.
            let refused: unknown = null;
            return pages.map((page) => {
                const came = refused ?? answer(page, requests.length);
                refused = came === refused || came instanceof Error || 'errorcode' in (came as object) ? came : null;
                return refused ? {status: 'rejected', reason: refused} : {status: 'fulfilled', value: came as NodePage};
            });
        },
        reload: async(parent) => {
            reloads.push(parent);
            if (single) {
                throw single;
            }
            commit((now) => insertChildren(now, parent, pageOf(all, parent, 0, 1000)));
        },
    });
    return <p role="alert">{branches.lost}</p>;
};
const settle = async(): Promise<void> => {
    await act(async() => {
        for (let turn = 0; turn < 200; turn++) {
            await Promise.resolve();
        }
    });
};
const change = async(update: (current: Tree) => Tree): Promise<void> => {
    await act(async() => commit(update));
    await settle();
};
const show = async(active: boolean = true): Promise<{turn: (on: boolean) => Promise<void>, gone: () => void}> => {
    const {rerender, unmount} = render(<Holder active={active} />);
    await settle();
    return {gone: unmount, turn: async(on) => {
        rerender(<Holder active={on} />);
        await settle();
    }};
};
const release = async(): Promise<void> => {
    act(() => hold?.splice(0).forEach((come) => come()));
    await settle();
};
const told = (): string | null => document.querySelector('[role="alert"]')?.textContent ?? null;

beforeEach(() => {
    [all, requests, singles, reloads, hold, seen] = [levelsOf([5, 3, 1]), [], [], [], null, []];
    single = null;
    answer = pageFor;
});

describe('a board', () => {
    it('reads nothing for a map in Columns, and all of a small structure as it comes, a request a level', async() => {
        const {turn} = await show(false);
        expect([requests, reads]).toEqual([[], {reading: false, held: false}]);
        await turn(true);
        expect(requests.map((pages) => pages.length)).toEqual([5, 15]);
        expect([Object.keys(tree.nodes).length, reads]).toEqual([35, {reading: false, held: false}]);
        // The tree opens nothing for it.
        expect(tree.expanded).toEqual([]);
    });

    it('asks for twenty-five pages at a time, and has a level seen once all of it is there', async() => {
        all = levelsOf([10, 5]);
        Object.keys(all).filter((id) => Number(id) > 0).forEach((id) => {
            all[Number(id)] = Array.from({length: 40}, (nothing, index) => Number(id) * 1000 + index);
        });
        await show();
        // Ten domains of forty: twenty pages; then one more level would be none.
        expect(requests.map((pages) => pages.length)).toEqual([20]);
        all = {...levelsOf([4])};
        [1, 2, 3, 4].forEach((id) => {
            all[id] = Array.from({length: 100}, (nothing, index) => id * 1000 + index);
        });
        [1000, 1001, 1002].forEach((id) => {
            all[id] = [id * 100];
        });
        Array.from({length: 27}, (nothing, index) => 2000 + index).forEach((id) => {
            all[id] = [id * 100];
        });
        [requests, seen] = [[], []];
        document.body.replaceChildren();
        await show();
        expect(requests.map((pages) => pages.length)).toEqual([16, 25, 5]);
        expect([...new Set(seen)]).toEqual([404, 434]);
    });

    it('holds what does not fit, and says so', async() => {
        all = levelsOf([8, 12, 20]);
        await show();
        expect([Object.keys(tree.nodes).length, reads, requests.length]).toEqual([104, {reading: false, held: true}, 1]);
        // One branch somebody asks for has a request of its own, and the tree stays closed.
        await act(async() => branches.read(9));
        await settle();
        expect([Object.keys(tree.nodes).length, singles, tree.expanded, requests.length]).toEqual([124, [[9, false]], [], 1]);
    });

    it('goes on by itself where the tree has something new to read', async() => {
        await show();
        requests = [];
        all = {...all, '36': [37], '1': [...all[1], 36]};
        await act(async() => commit((now) => insertChildren(now, 1, pageOf(all, 1))));
        await settle();
        expect([requests, hasBranch(tree, 36)]).toEqual([[[{parent: 36, from: 0}]], true]);
    });

    it('stops between two requests once nobody looks, and keeps what came', async() => {
        all = levelsOf([30, 1, 1]);
        hold = [];
        const {turn} = await show();
        // The first 25 of the second level's 30 are on their way; then Columns.
        expect(requests.map((pages) => pages.length)).toEqual([25]);
        await turn(false);
        await release();
        expect([requests.length, Object.keys(tree.branches).length]).toEqual([1, 1 + 25]);
        await turn(true);
        await release();
        await release();
        await release();
        // The control: what was left is asked for once somebody looks again.
        expect([requests[1].length, Object.keys(tree.branches).length, reads.reading]).toEqual([5, 1 + 60, false]);
    });

    it('stops there too once the workspace is gone', async() => {
        all = levelsOf([30, 1, 1]);
        hold = [];
        const {gone} = await show();
        gone();
        await release();
        await release();
        // Five of the level were still to be asked for.
        expect(requests.map((pages) => pages.length)).toEqual([25]);
    });

    it('stops between two levels too', async() => {
        all = levelsOf([3, 1, 1]);
        hold = [];
        const {turn} = await show();
        await turn(false);
        await release();
        expect([requests.length, Object.keys(tree.branches).length]).toEqual([1, 1 + 3]);
    });
});

describe('a branch whose pages overlap, since somebody orders it meanwhile', () => {
    beforeEach(() => {
        all = {'0': [1, 2], '1': Array.from({length: 30}, (nothing, index) => 100 + index)};
        // The page after the first has one that was in it, and never the one that was moved there.
        answer = (page, asked) => (page.parent === 1 && page.from > 0 && asked < 9
            ? {items: [124, ...all[1].slice(25, 29)].slice(page.from === 25 ? 0 : 4).map((id) => nodeOf(all, id, 1)), total: 30}
            : pageFor(page));
    });

    it('is read once more from its start, and is whole', async() => {
        await show();
        expect([tree.branches[1].ids.length, reloads, reads.reading]).toEqual([30, [1], false]);
        expect(requests.length).toBeLessThanOrEqual(3);
    });

    it('is told as lost, once, where nobody answers that', async() => {
        single = LOST;
        await show();
        expect([reloads, told(), [...branches.adrift], reads.reading]).toEqual([[1], 'rest failed', [1], false]);
    });

    it('is left with its "Load more" where that does not help, and never asked for again', async() => {
        // The server says one more than it has.
        const honest = pageOf;
        const short = (parent: number, from: number): NodePage => ({...honest(all, parent, from), total: parent === 1 ? 31 : 2});
        all[1] = all[1].slice(0, 30);
        answer = ({parent, from}) => short(parent, from);
        const {turn} = await show();
        const asked = [requests.length, reloads.length];
        await act(async() => commit((now) => ({...now, branches: {...now.branches, '1': {...now.branches[1], total: 31}}})));
        await settle();
        await act(async() => commit((now) => setExpanded(now, 1, true)));
        await settle();
        expect(requests.length).toBeLessThanOrEqual(asked[0] + 2);
        const end = requests.length;
        await change((now) => setExpanded(now, 1, false));
        await change((now) => setExpanded(now, 1, true));
        await turn(true);
        expect([requests.length, reads]).toEqual([end, {reading: false, held: false}]);
    });
});

describe('what the board lost', () => {
    it('is the call that was refused alone: what came is used, and what never ran is asked for once more', async() => {
        answer = (page) => (page.parent === 2 ? REFUSED : pageFor(page));
        await show();
        expect(requests.slice(0, 2).map((pages) => pages.map(({parent}) => parent))).toEqual([[1, 2, 3, 4, 5], [3, 4, 5]]);
        expect([[1, 3, 4, 5].every((id) => hasBranch(tree, id)), hasBranch(tree, 2), [...branches.adrift]]).toEqual([true, false,
            [2]]);
        // What is below the others is read on.
        expect(requests.at(-1)?.length).toBe(12);
        expect(told()).toBe('C2 failed');
    });

    it('is all that was still to come where nobody answered, told once, with no branch of the tree opened', async() => {
        answer = () => LOST;
        await show();
        expect([requests.length, told(), [...branches.adrift]]).toEqual([1, '5 branches failed', [1, 2, 3, 4, 5]]);
        expect([tree.expanded, tree.failed, reads.reading]).toEqual([[], [], false]);
    });

    it('is not asked for again as branches are opened and closed in the tree, but once somebody asks', async() => {
        answer = (page, asked) => (page.parent === 2 && asked < 4 ? REFUSED : pageFor(page));
        await show();
        const before = requests.length;
        await change((now) => setExpanded(now, 1, true));
        await change((now) => setExpanded(now, 1, false));
        expect([requests.length, [...branches.adrift]]).toEqual([before, [2]]);
        await act(async() => branches.next(2));
        await settle();
        // It came with that, those below it by themselves, and nothing is lost any more.
        expect([singles, [...branches.adrift], hasBranch(tree, 2), tree.expanded]).toEqual([[[2, true]], [], true, []]);
        expect([requests.length > before, reads.reading]).toEqual([true, false]);
    });

    it('is not asked for again by the board where it was the tree that lost it', async() => {
        const {turn} = await show(false);
        await act(async() => branches.miss([{parent: 1, had: null}]));
        await turn(true);
        expect(requests[0].map(({parent}) => parent)).toEqual([2, 3, 4, 5]);
    });

    it('is a branch somebody asked for as well, which opens nothing in the tree and comes at the next asking', async() => {
        all = levelsOf([8, 12, 20]);
        await show();
        single = LOST;
        await act(async() => branches.read(9));
        await settle();
        expect([[...branches.adrift], told(), tree.expanded, tree.failed]).toEqual([[9], 'C9 failed', [], []]);
        single = null;
        await act(async() => branches.next(9));
        await settle();
        expect([[...branches.adrift], told(), hasBranch(tree, 9), tree.expanded]).toEqual([[], '', true, []]);
    });
});

describe('a press on what the board shows as lost, or has not read', () => {
    let heard: (string | null)[];
    const listen = (): void => {
        heard = [];
        const region = document.querySelector('[role="alert"]') as Element;
        new MutationObserver(() => heard.push(told())).observe(region, {childList: true, characterData: true, subtree: true});
    };
    const asked = (): number => requests.length + singles.length;

    it('asks once and is told once where nobody answers, however often it is pressed', async() => {
        answer = () => LOST;
        single = LOST;
        await show();
        listen();
        hold = [];
        const press = (): Promise<void> => act(async() => {
            branches.next(3).catch(() => null);
        });
        for (const count of [1, 2]) {
            const before = asked();
            await press();
            await release();
            expect([asked() - before, heard.filter((words) => words !== ''), branches.adrift.has(3)])
                .toEqual([1, Array(count).fill('C3 failed'), true]);
        }
        // Its card, which was pressed, is there while it is asked for.
        [single, answer] = [null, pageFor];
        await press();
        expect([branches.adrift.has(3), told()]).toEqual([true, '']);
        await release();
        expect([branches.adrift.has(3), hasBranch(tree, 3)]).toEqual([false, true]);
    });

    it('asks once where it is refused, which is whoever pressed\'s to report', async() => {
        answer = () => REFUSED;
        single = REFUSED as unknown as Error;
        await show();
        listen();
        const before = asked();
        let reported: unknown = null;
        await act(async() => branches.next(3).catch((error: unknown) => {
            reported = error;
            return null;
        }));
        await settle();
        expect([asked() - before, heard.filter((words) => words !== ''), reported, branches.adrift.has(3)])
            .toEqual([1, [], REFUSED, true]);
    });

    it('is the only one to ask for a branch it was out for as the board came, and lost', async() => {
        hold = [];
        single = LOST;
        const {turn} = await show(false);
        listen();
        await act(async() => {
            branches.read(1).catch(() => null);
        });
        await turn(true);
        expect([singles.length, requests.length]).toEqual([1, 0]);
        await release();
        expect([singles.length, requests.map((pages) => pages.map(({parent}) => parent))]).toEqual([1, [[2, 3, 4, 5]]]);
        expect(heard.filter((words) => words !== '')).toEqual(['C1 failed']);
    });

    it('is the only one to ask for the rest of one as well', async() => {
        all = {'0': [1, 2], '1': Array.from({length: 30}, (nothing, index) => 100 + index), '2': [200]};
        const {turn} = await show(false);
        await act(async() => branches.open(1));
        await change((now) => setExpanded(now, 1, false));
        listen();
        [hold, single] = [[], LOST];
        await act(async() => {
            branches.next(1).catch(() => null);
        });
        await turn(true);
        await release();
        await release();
        expect([singles, requests]).toEqual([[[1, false], [1, true]], [[{parent: 2, from: 0}]]]);
        expect(heard.filter((words) => words !== '')).toEqual(['rest failed']);
    });
});

describe('one ledger with whoever else reads', () => {
    it('has a press on a branch the board is reading wait for that answer, and open it', async() => {
        hold = [];
        await show();
        let done = false;
        await act(async() => {
            branches.open(1).then(() => {
                done = true;
                return null;
            }).catch(() => null);
        });
        await settle();
        expect([singles, done]).toEqual([[], false]);
        await release();
        expect([singles, done, tree.expanded]).toEqual([[], true, [1]]);
    });

    it('has the board wait for one somebody else is reading, whose later pages stay', async() => {
        all = {'0': [1, 2], '1': Array.from({length: 60}, (nothing, index) => 100 + index), '2': [200]};
        hold = [];
        const {turn} = await show(false);
        await act(async() => {
            branches.open(1).catch(() => null);
        });
        await turn(true);
        expect([singles, requests]).toEqual([[[1, false]], []]);
        await release();
        await release();
        await release();
        // The first page is the press's, and the board asks for what is after it.
        expect(requests[0]).toEqual([{parent: 1, from: 25}, {parent: 1, from: 50}, {parent: 2, from: 0}]);
        expect(tree.branches[1].ids).toEqual(all[1]);
    });

    it('takes out no child as the way to a competency reads a first page that is there by then', async() => {
        all = {'0': [1], '1': Array.from({length: 60}, (nothing, index) => 100 + index)};
        await show();
        expect(tree.branches[1].ids).toHaveLength(60);
        await act(async() => branches.load(1, false));
        await settle();
        expect(tree.branches[1].ids).toHaveLength(60);
    });
});
