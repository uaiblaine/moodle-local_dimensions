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
 * @module     local_dimensions/hubv2/usebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useRef, useState} from 'react';
import {isRefusal} from './moves';
import {moreWords} from './morewords';
import {track} from './pending';
import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT, failBranch, hasBranch, insertChildren, isExpanded, setExpanded} from './tree';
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
 * Whether what a lost request asked for is there all the same: another one has read it meanwhile, or no more of it is missing.
 *
 * @param {object} tree The tree as it is.
 * @param {object} asked What was asked for.
 * @returns {boolean} Whether it is.
 */
const cameAnyway = (tree: Tree, {parent, had}: Asked): boolean => {
    const branch = tree.branches[parent];
    return branch !== undefined && (had === null || branch.ids.length > had || branch.ids.length >= branch.total);
};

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
    // What is out: a key that is held asks once, before React has drawn anything.
    const out = useRef(new Set<number>());
    const {words: lost, announce: alarm} = useAnnouncer();

    /**
     * What a parent is called.
     *
     * @param {number} parent The parent, or ROOT.
     * @returns {string} Its name.
     */
    const nameOf = (parent: number): string => (parent === ROOT ? rootname : treeRef.current.nodes[parent]?.shortname ?? '');

    /**
     * Take what was lost: each is noted in its branch's place, and all are told at once, since the region says the last thing it
     * was given. One that is there all the same is opened, as was asked, and one whose competency is gone is nothing.
     *
     * @param {Array} asked What was asked for.
     * @returns {void}
     */
    const miss = useCallback((asked: Asked[]): void => {
        const {commit, treeRef: tree, labels: words, rootname: root} = latest.current;
        const lost = asked.filter((one) => !cameAnyway(tree.current, one));
        commit((current) => asked.reduce((next, one) => (lost.includes(one) ? failBranch(next, one.parent)
            : setExpanded(next, one.parent, true)), current));
        const [first, ...others] = lost.map(({parent}) => parent).filter((parent) => tree.current.failed.includes(parent));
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
     * Take what a request ended in: a refusal is whoever asked's to report, and what was closed meanwhile is wanted no more.
     *
     * @param {object} asked What was asked for.
     * @param {boolean} wanted Whether the branch still is.
     * @param {*} error The rejection.
     * @returns {void}
     */
    const lose = useCallback((asked: Asked, wanted: boolean, error: unknown): void => {
        if (isRefusal(error)) {
            throw error;
        }
        if (wanted) {
            miss([asked]);
        }
    }, [miss]);

    const asked = useCallback((parent: number): boolean => out.current.has(parent), []);

    const open = useCallback((id: number): Promise<void> => {
        const {commit, read, treeRef: tree} = latest.current;
        if (isExpanded(tree.current, id) || out.current.has(id)) {
            return Promise.resolve();
        }
        if (hasBranch(tree.current, id)) {
            commit((current) => setExpanded(current, id, true));
            return Promise.resolve();
        }
        out.current.add(id);
        setOpening((current) => [...current, id]);
        alarm('');
        return track('children', read(id, false))
            .then((page) => commit((current) => setExpanded(insertChildren(current, id, page), id, true)))
            .catch((error: unknown) => lose({parent: id, had: null}, true, error))
            .finally(() => {
                out.current.delete(id);
                setOpening((current) => current.filter((other) => other !== id));
            });
    }, [alarm, lose]);

    const next = useCallback((parent: number, stays: () => boolean = () => false): Promise<number | null> => {
        const {commit, read, treeRef: tree} = latest.current;
        if (out.current.has(parent)) {
            return Promise.resolve(null);
        }
        const had = readOf(tree.current, parent);
        out.current.add(parent);
        setPaging((current) => [...current, parent]);
        alarm('');
        return track('children', read(parent, true)).then((page) => {
            const stayed = stays();
            const before = new Set(tree.current.branches[parent]?.ids ?? []);
            commit((current) => insertChildren(current, parent, page, true));
            return stayed ? page.items.find((item) => !before.has(item.id))?.id ?? null : null;
        }).catch((error: unknown) => {
            lose({parent, had}, isExpanded(tree.current, parent), error);
            return null;
        }).finally(() => {
            out.current.delete(parent);
            setPaging((current) => current.filter((other) => other !== parent));
        });
    }, [alarm, lose]);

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
    return {
        opening, paging, said: useSlowly(waiting()), asked, open, next, miss,
        // What was lost may be read or closed since, by other ways than these.
        lost: host.tree.failed.length > 0 ? lost : '',
    };
};
