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
 * The board's own reading: whatever of the structure it has to show and nobody read, a level at a time (boardreads.ts), as it
 * comes and whenever the tree has something new to read since.
 *
 * What is read of a level is put in the tree once all of it has come, so that no domain is seen thin for being half read. The
 * tree opens nothing for it. Of a request that was refused, what came before is used, and what never ran is asked for once more;
 * one with no answer at all ends the level, or each of the others would be waited for as long.
 *
 * It ends: each round has more of the tree than the one before, or strikes a branch off. One whose page brought nothing that was
 * not there, as when somebody moves its competencies meanwhile, is read once more from its start, and if it is short still it keeps
 * its "Load more" and is not asked for again while the board is there. Nor is one that was lost, whoever lost it.
 *
 * @module     local_dimensions/hubv2/useboardreads
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from './amd';
import {PAGES_A_REQUEST, boardStep} from './boardreads';
import type {Page} from './boardreads';
import {EXPAND_ALL_BOUND} from './expandall';
import {isRefusal} from './moves';
import {track} from './pending';
import type {ReadLedger} from './readledger';
import type {Labels} from './strings';
import {ROOT, joinPage} from './tree';
import type {Branch, Tree} from './tree';
import type {NodePage} from './types';
import {readOf} from './usebranches';
import type {Asked} from './usebranches';

/** What it needs of the workspace. */
export type BoardReadsHost = {
    // Whether the map is a board.
    active: boolean,
    // The competency whose branch stands alone, null for the whole structure, as when nothing is said.
    only?: number | null,
    tree: Tree,
    treeRef: {current: Tree},
    commit: (update: (current: Tree) => Tree) => void,
    pagesize: number,
    ledger: ReadLedger,
    // The parents a page was lost of, as they were drawn and as of this moment; and what notes those the board lost, and tells
    // them.
    lost: ReadonlySet<number>,
    lostNow: () => ReadonlySet<number>,
    strand: (lost: Asked[]) => void,
    // Ask for several pages in one request, each with what became of it; and read a branch from its start, as far as its total.
    browse: (pages: Page[]) => Promise<PromiseSettledResult<NodePage>[]>,
    reload: (parent: number, total: number) => Promise<void>,
};

/** How the reading is: whether something is still to come by itself, and whether the next level does not fit. */
export type BoardReads = {reading: boolean, held: boolean};

/**
 * What is said of a reading that lasts.
 *
 * @param {object} labels The labels.
 * @param {object} reads How the reading is.
 * @returns {string} The words, '' while there is none.
 */
export const readingWords = (labels: Labels, {reading}: BoardReads): string => (reading ? labels.hubv2_board_reading : '');

/** What came of a level: its pages in order, and the parents one of whose was lost. */
type Level = {came: [Page, NodePage][], lost: Set<number>};

/**
 * Whether a branch was read and there is more of it.
 *
 * @param {object|undefined} branch The branch, undefined for one that was not.
 * @returns {boolean} Whether there is.
 */
const isShort = (branch: Branch | undefined): branch is Branch => branch !== undefined && branch.ids.length < branch.total;

/**
 * Ask for the pages of a level, a request at a time.
 *
 * @param {Array} pages The pages.
 * @param {Function} browse Asks for several.
 * @param {Function} wanted Whether the board is there still, asked between two requests.
 * @returns {Promise} Resolves with what came of them.
 */
export const readLevel = async(pages: Page[], browse: BoardReadsHost['browse'], wanted: () => boolean): Promise<Level> => {
    const came: Level['came'] = [];
    const lost: Level['lost'] = new Set();
    const again = new Set<Page>();
    let queue = pages;
    while (queue.length > 0 && wanted()) {
        const batch = queue.slice(0, PAGES_A_REQUEST);
        const answers = await browse(batch);
        const failed = answers.findIndex(({status}) => status === 'rejected');
        const sofar = failed < 0 ? batch.length : failed;
        batch.slice(0, sofar).forEach((page, index) =>
            came.push([page, (answers[index] as PromiseFulfilledResult<NodePage>).value]));
        const answered = failed < 0 || isRefusal((answers[failed] as PromiseRejectedResult).reason);
        const rest = batch.slice(sofar);
        // The first of them is the one that was refused. Without an answer nothing tells what ran, and the next would have none.
        (answered ? rest.filter((page, index) => index === 0 || again.has(page)) : queue.slice(sofar))
            .forEach(({parent}) => lost.add(parent));
        rest.forEach((page) => again.add(page));
        queue = [...rest, ...queue.slice(batch.length)].filter(({parent}) => !lost.has(parent));
    }
    return {came, lost};
};

/**
 * Read what the board has to show.
 *
 * @param {object} host What it needs.
 * @returns {object} How the reading is.
 */
export const useBoardReads = (host: BoardReadsHost): BoardReads => {
    const {active, tree, pagesize, lost, only} = host;
    const from = only ?? ROOT;
    const latest = useRef(host);
    latest.current = host;
    const alive = useRef(true);
    const running = useRef(false);
    // The branches that never come whole, and those that were read from their start for it.
    const [short, setShort] = useState<ReadonlySet<number>>(new Set());
    const shortRef = useRef(short);
    const retried = useRef(new Set<number>());

    /**
     * What is read next of a tree.
     *
     * @param {object} of The tree.
     * @returns {object} The step.
     */
    const stepOf = useCallback((of: Tree) => boardStep(of, EXPAND_ALL_BOUND, latest.current.pagesize,
        new Set([...latest.current.lostNow(), ...of.failed, ...shortRef.current]), latest.current.only ?? ROOT), []);

    /**
     * Read a level, and look at what each of its branches has then.
     *
     * @param {Array} pages The pages.
     * @returns {Promise} Resolves once it is in the tree.
     */
    const read = useCallback(async(pages: Page[]): Promise<void> => {
        const {treeRef, commit, browse, reload, strand} = latest.current;
        const parents = [...new Set(pages.map(({parent}) => parent))];
        const had = new Map(parents.map((parent) => [parent, readOf(treeRef.current, parent)]));
        const missed: Asked[] = [];
        await latest.current.ledger.hold(parents, async() => {
            const {came, lost: gone} = await readLevel(pages, browse, () => alive.current && latest.current.active);
            commit((current) => came.reduce((next, [{parent, from}, page]) => joinPage(next, parent, page, from), current));
            // Nothing says so of one that was not asked for in the end.
            const asked = new Set(came.map(([{parent}]) => parent));
            for (const parent of parents) {
                const branch = treeRef.current.branches[parent];
                const stands = asked.has(parent) && isShort(branch) && branch.ids.length <= (had.get(parent) ?? 0);
                if (gone.has(parent)) {
                    missed.push({parent, had: branch?.ids.length ?? null});
                } else if (stands) {
                    if (!retried.current.has(parent)) {
                        retried.current.add(parent);
                        await reload(parent, branch.total).catch(() => missed.push({parent, had: branch.ids.length}));
                    }
                    if (isShort(treeRef.current.branches[parent])) {
                        shortRef.current = new Set([...shortRef.current, parent]);
                        setShort(shortRef.current);
                    }
                }
            }
        });
        if (missed.length > 0) {
            strand(missed);
        }
    }, []);

    const step = useMemo(() => (active
        ? boardStep(tree, EXPAND_ALL_BOUND, pagesize, new Set([...lost, ...tree.failed, ...short]), from)
        : {pages: [], held: false}), [active, tree, pagesize, lost, short, from]);
    const more = step.pages.length > 0;
    useEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
    useEffect(() => {
        if (!more || running.current) {
            return;
        }
        running.current = true;
        track('board', (async() => {
            for (;;) {
                const {pages} = stepOf(latest.current.treeRef.current);
                if (pages.length === 0 || !alive.current || !latest.current.active) {
                    return;
                }
                const {ledger} = latest.current;
                const others = [...new Set(pages.map(({parent}) => parent))].filter(ledger.isOut);
                await (others.length > 0 ? Promise.all(others.map(ledger.over)) : read(pages));
            }
        })().finally(() => {
            running.current = false;
        })).catch(notifyError);
    }, [more, read, stepOf]);
    return {reading: more, held: step.held};
};
