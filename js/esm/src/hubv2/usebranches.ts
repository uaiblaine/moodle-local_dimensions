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
 * The branches as they are opened and read on: one request for each at a time, what is said while it is out, and what becomes of
 * one that was lost.
 *
 * A page nobody answered leaves its row in the tree and its card on the map (tree.failBranch()), which ask for it again; a refusal
 * of the server's is no lost answer, and is thrown for who asked to report. The words are the workspace's to say, once for both
 * panes: a wait once it has lasted (useslowly.ts), a loss at once.
 *
 * What the board lost is noted here and not in the tree, which would open the branch for it, and go on asking for one that
 * somebody closed: `adrift`, until that page has come. Whatever a press lost there is noted so before anybody else may read the
 * branch, or the board, which waits for its turn, would take it for one that nobody asked for yet.
 *
 * Whoever reads a branch, these and what reads the way to a competency (load()), goes by one ledger (readledger.ts).
 *
 * @module     local_dimensions/hubv2/usebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useMemo, useRef, useState} from 'react';
import {isRefusal} from './moves';
import {moreWords} from './morewords';
import {track} from './pending';
import {readLedger} from './readledger';
import type {ReadLedger} from './readledger';
import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT, failBranch, hasBranch, insertChildren, isExpanded, joinPage, setExpanded} from './tree';
import type {Tree} from './tree';
import type {NodePage} from './types';
import {useAnnouncer} from './useannouncer';
import {useSlowly} from './useslowly';

/** What was asked for: a parent's children, and how many of them were read as it was asked, null for none of them. */
export type Asked = {parent: number, had: number | null};

/** What the hook needs of the workspace. */
export type BranchesHost = {
    labels: Labels,
    // The name of the structure, the parent of the first level.
    rootname: string,
    // The tree as it is drawn, as of this moment, and what changes it.
    tree: Tree,
    treeRef: {current: Tree},
    commit: (update: (current: Tree) => Tree) => void,
    // Read a page of a parent's children: the first one, or the one after those that are loaded.
    read: (parent: number, append: boolean) => Promise<NodePage>,
    // Read all of one from its start, this many of them at least: what comes after those of a stale one (tree.Branch) says nothing
    // of who they are.
    again: (parent: number, atleast: number) => Promise<NodePage>,
    // Whether the map draws a parent's children though the tree has it closed, as a board does of any and a branch that stands
    // alone of its own; not when not said.
    onboard?: (parent: number) => boolean,
};

/** The branches. */
export type Branches = {
    // The parents whose first page is on its way as they open, and those a row or a card asked more of.
    opening: number[],
    paging: number[],
    // What is said of a wait that lasts, and of what was lost; empty for nothing.
    said: string,
    lost: string,
    // Whether one was asked for and has no answer yet, as of this moment and not of the last drawing.
    asked: (parent: number) => boolean,
    // Open one. Nothing is asked for one that is open, or on its way.
    open: (id: number) => Promise<void>,
    // Read on, or again; it resolves with the first competency the page brought, null for none. `stays` is asked as the answer
    // comes, before anything is drawn: whether the person is still where they asked.
    next: (parent: number, stays?: () => boolean) => Promise<number | null>,
    // Note those that something else asked for in vain, and say so once for all of them.
    miss: (lost: Asked[]) => void,
    // The first page of one, for the board: the tree does not open it.
    read: (id: number) => Promise<void>,
    // What somebody is led to needs a page: the first one, or the next. It rejects as the reading does.
    load: (parent: number, append: boolean) => Promise<void>,
    // What the board lost, for it to note, told once for all of them; and the parents of those that are lost still, as they were
    // drawn and as of this moment.
    strand: (lost: Asked[]) => void,
    adrift: ReadonlySet<number>,
    adriftNow: () => ReadonlySet<number>,
    // Who reads what, for the board's own reading.
    ledger: ReadLedger,
};

/**
 * How many of a parent's children are read.
 *
 * @param {object} tree The tree.
 * @param {number} parent The parent, or ROOT.
 * @returns {number|null} The number, null where no page of them was.
 */
export const readOf = (tree: Tree, parent: number): number | null => tree.branches[parent]?.ids.length ?? null;

/**
 * Whether what a lost request asked for is there all the same: another one has read it meanwhile, or no more of it is missing,
 * which nobody knows of a stale one.
 *
 * @param {object} tree The tree as it is.
 * @param {object} asked What was asked for.
 * @returns {boolean} Whether it is.
 */
const cameAnyway = (tree: Tree, {parent, had}: Asked): boolean => {
    const branch = tree.branches[parent];
    return branch !== undefined && (had === null || branch.ids.length > had
        || (!branch.stale && branch.ids.length >= branch.total));
};

/**
 * Whether what the board lost is lost still: nobody has read it since, and its parent is there.
 *
 * @param {object} tree The tree as it is.
 * @param {object} asked What was asked for.
 * @returns {boolean} Whether it is.
 */
const isAdrift = (tree: Tree, asked: Asked): boolean =>
    (asked.parent === ROOT || tree.nodes[asked.parent] !== undefined) && !cameAnyway(tree, asked);

/**
 * The parents of what the board lost and is lost still.
 *
 * @param {object} tree The tree as it is.
 * @param {Array} lost What it lost.
 * @returns {Set} The parents.
 */
const adriftIn = (tree: Tree, lost: Asked[]): ReadonlySet<number> =>
    new Set(lost.filter((one) => isAdrift(tree, one)).map(({parent}) => parent));

/**
 * The branches.
 *
 * @param {object} host What it needs.
 * @returns {object} The branches.
 */
export const useBranches = (host: BranchesHost): Branches => {
    const {labels, rootname, treeRef} = host;
    const latest = useRef(host);
    latest.current = host;
    const [opening, setOpening] = useState<number[]>([]);
    const [paging, setPaging] = useState<number[]>([]);
    // What was asked for by a press or a key: one that is held asks once, before React has drawn anything.
    const out = useRef(new Set<number>());
    const [ledger] = useState(readLedger);
    // What the board lost, as of this moment and as it was drawn.
    const strandedRef = useRef<Asked[]>([]);
    const [stranded, setStranded] = useState<Asked[]>([]);
    const {words: lost, announce: alarm} = useAnnouncer();

    /**
     * What a parent is called.
     *
     * @param {number} parent The parent, or ROOT.
     * @returns {string} Its name.
     */
    const nameOf = (parent: number): string => (parent === ROOT ? rootname : treeRef.current.nodes[parent]?.shortname ?? '');

    /**
     * Tell what was lost, all of it at once, since the region says the last thing it was given.
     *
     * @param {Array} parents Whose children.
     * @returns {void}
     */
    const tellLost = useCallback((parents: number[]): void => {
        const {treeRef: tree, labels: words, rootname: root} = latest.current;
        const [first, ...others] = parents;
        if (first === undefined) {
            return;
        }
        if (others.length > 0) {
            alarm(fill(words.hubv2_branches_failed, String(others.length + 1)));
            return;
        }
        const of = first === ROOT ? root : tree.current.nodes[first].shortname;
        alarm(hasBranch(tree.current, first) ? words.hubv2_more_failed : fill(words.hubv2_branch_failed, of));
    }, [alarm]);

    /**
     * Take what was lost: each is noted in its branch's place, and all are told at once. One that is there all the same is opened,
     * as was asked, and one whose competency is gone is nothing.
     *
     * @param {Array} asked What was asked for.
     * @returns {void}
     */
    const miss = useCallback((asked: Asked[]): void => {
        const {commit, treeRef: tree} = latest.current;
        const lost = asked.filter((one) => !cameAnyway(tree.current, one));
        commit((current) => asked.reduce((next, one) => (lost.includes(one) ? failBranch(next, one.parent)
            : setExpanded(next, one.parent, true)), current));
        tellLost(lost.map(({parent}) => parent).filter((parent) => tree.current.failed.includes(parent)));
    }, [tellLost]);

    /**
     * Note what the board lost, each in the place of what was lost of the same branch before.
     *
     * @param {Array} lost What was asked for.
     * @returns {void}
     */
    const note = useCallback((lost: Asked[]): void => {
        const {current: tree} = latest.current.treeRef;
        strandedRef.current = [...strandedRef.current.filter((one) => isAdrift(tree, one)
            && !lost.some(({parent}) => parent === one.parent)), ...lost];
        setStranded(strandedRef.current);
    }, []);

    /**
     * Read what a press asked for, noted as lost on a board as it is, and not once whoever pressed hears of it.
     *
     * @param {object} asked What is asked for.
     * @param {Function} read Reads it.
     * @returns {Promise} Ends as the reading does.
     */
    const orNote = useCallback((asked: Asked, read: () => Promise<void>): Promise<void> => read().catch((error: unknown) => {
        if (latest.current.onboard?.(asked.parent)) {
            note([asked]);
        }
        throw error;
    }), [note]);

    /**
     * Take what the board lost: noted for it alone, and told once.
     *
     * @param {Array} asked What was asked for.
     * @returns {void}
     */
    const strand = useCallback((asked: Asked[]): void => {
        const {current: tree} = latest.current.treeRef;
        const lost = asked.filter((one) => isAdrift(tree, one));
        note(lost);
        tellLost(lost.map(({parent}) => parent));
    }, [note, tellLost]);

    /**
     * Take what a request ended in: a refusal is whoever asked's to report, and what was closed meanwhile is wanted no more, but on
     * a board, which draws it all the same.
     *
     * @param {object} asked What was asked for.
     * @param {boolean} wanted Whether the tree has the branch open, or is to.
     * @param {*} error The rejection.
     * @returns {void}
     */
    const lose = useCallback((asked: Asked, wanted: boolean, error: unknown): void => {
        if (isRefusal(error)) {
            throw error;
        }
        if (wanted) {
            miss([asked]);
        } else if (latest.current.onboard?.(asked.parent)) {
            strand([asked]);
        }
    }, [miss, strand]);

    const asked = useCallback((parent: number): boolean => out.current.has(parent), []);

    /**
     * Read the first page of a branch that nothing was read of.
     *
     * @param {number} id The parent.
     * @param {boolean} opens Whether the tree opens it with what comes.
     * @returns {Promise} Resolves once it is in the tree, or is lost.
     */
    const begin = useCallback((id: number, opens: boolean): Promise<void> => {
        const {commit, read: ask, treeRef: tree} = latest.current;
        /**
         * Have it as it was asked for.
         *
         * @param {object} current The tree with the branch.
         * @returns {object} The tree.
         */
        const asWanted = (current: Tree): Tree => (opens ? setExpanded(current, id, true) : current);
        out.current.add(id);
        setOpening((current) => [...current, id]);
        alarm('');
        return track('children', ledger.ask(id, () => hasBranch(tree.current, id), () => orNote({parent: id, had: null}, () =>
            ask(id, false).then((page) => commit((current) => asWanted(joinPage(current, id, page, 0)))))))
            .then(() => commit(asWanted))
            .catch((error: unknown) => lose({parent: id, had: null}, opens, error))
            .finally(() => {
                out.current.delete(id);
                setOpening((current) => current.filter((other) => other !== id));
            });
    }, [alarm, ledger, lose, orNote]);

    const read = useCallback((id: number): Promise<void> => (hasBranch(latest.current.treeRef.current, id) || out.current.has(id)
        ? Promise.resolve() : begin(id, false)), [begin]);

    const load = useCallback((parent: number, append: boolean): Promise<void> => {
        const {commit, read: ask, treeRef: tree} = latest.current;
        const had = readOf(tree.current, parent);
        /**
         * Whether somebody else's answer brought what is needed.
         *
         * @returns {boolean} Whether it did.
         */
        const there = (): boolean => (append ? (readOf(tree.current, parent) ?? 0) > (had ?? 0) : hasBranch(tree.current, parent));
        return ledger.ask(parent, there, async() => {
            const from = append ? readOf(tree.current, parent) ?? 0 : 0;
            const page = await ask(parent, append);
            commit((current) => joinPage(current, parent, page, from));
        });
    }, [ledger]);

    const next = useCallback((parent: number, stays: () => boolean = () => false): Promise<number | null> => {
        const {commit, read: ask, treeRef: tree} = latest.current;
        if (out.current.has(parent)) {
            return Promise.resolve(null);
        }
        const had = readOf(tree.current, parent);
        const before = new Set(tree.current.branches[parent]?.ids ?? []);
        let stayed: boolean | null = null;
        out.current.add(parent);
        setPaging((current) => [...current, parent]);
        alarm('');
        return track('children', ledger.ask(parent, () => (readOf(tree.current, parent) ?? -1) > (had ?? -1),
            () => orNote({parent, had}, async() => {
                const isstale = tree.current.branches[parent]?.stale === true;
                const page = await (isstale ? latest.current.again(parent, (had ?? 0) + 1) : ask(parent, true));
                stayed = stays();
                commit((current) => insertChildren(current, parent, page, !isstale));
            }))).then(() => {
            // Another one may have read it meanwhile, whose answer was waited for.
            const first = tree.current.branches[parent]?.ids.find((id) => !before.has(id)) ?? null;
            return stayed ?? stays() ? first : null;
        }).catch((error: unknown) => {
            lose({parent, had}, isExpanded(tree.current, parent), error);
            return null;
        }).finally(() => {
            out.current.delete(parent);
            setPaging((current) => current.filter((other) => other !== parent));
        });
    }, [alarm, ledger, lose, orNote]);

    const open = useCallback((id: number): Promise<void> => {
        const {commit, treeRef: tree} = latest.current;
        if (isExpanded(tree.current, id) || out.current.has(id)) {
            return Promise.resolve();
        }
        if (hasBranch(tree.current, id)) {
            commit((current) => setExpanded(current, id, true));
            // One that could not be read again when it had to be is asked for now.
            return tree.current.branches[id].stale ? next(id).then(() => undefined) : Promise.resolve();
        }
        return begin(id, true);
    }, [begin, next]);

    /**
     * What is said of what is waited for: the branch asked for last.
     *
     * @returns {string} The words, empty while nothing is out.
     */
    const waiting = (): string => {
        const id = opening.at(-1);
        if (id !== undefined) {
            return fill(labels.hubv2_branch_opening, nameOf(id));
        }
        const parent = paging.at(-1);
        if (parent === undefined) {
            return '';
        }
        const remaining = hasBranch(treeRef.current, parent) ? 1 : 0;
        return moreWords(labels, {remaining, failed: false, of: nameOf(parent)}, true, 1).line;
    };
    const adrift = useMemo(() => adriftIn(host.tree, stranded), [stranded, host.tree]);
    const adriftNow = useCallback((): ReadonlySet<number> => adriftIn(latest.current.treeRef.current, strandedRef.current), []);
    return {
        opening, paging, said: useSlowly(waiting()), asked, open, next, miss, read, load, strand, adrift, adriftNow, ledger,
        // What was lost may be read or closed since, by other ways than these.
        lost: host.tree.failed.length > 0 || adrift.size > 0 ? lost : '',
    };
};
