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
 * Asks what became of the competencies that are marked and not in the tree any more, while a rule is simulated: a mark goes with a
 * competency that is gone for good, whatever took it out of the tree, and stays with one that was only moved (Z9 of S10).
 *
 * Each is asked about once, as it is found missing. One that is still somewhere is asked about again once the branch the server
 * told it in is read whole and does not have it. A question nobody answers changes nothing, and is asked again as the tree changes.
 *
 * @module     local_dimensions/hubv2/useawaymarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {Simulating} from './simmode';
import {ROOT} from './tree';
import type {Branch, Tree} from './tree';

/** What it needs of the workspace. */
export type AwayHost = {
    // Where competencies are: those above each, root first, null for one that is gone.
    find: (ids: number[]) => Promise<(number[] | null)[]>,
    // These are not there any more.
    gone: (ids: number[]) => void,
};

/** Where one was told to be, and the branch of that as it was then; null while nobody answered. */
type Told = {parent: number, branch: Branch | undefined} | null;

/**
 * Whether a competency is to be asked about.
 *
 * @param {object} tree The tree.
 * @param {object|null|undefined} told What was told of it, undefined when nobody asked.
 * @returns {boolean} Whether it is.
 */
const isAsked = (tree: Tree, told: Told | undefined): boolean => {
    if (!told) {
        return told === undefined;
    }
    const branch = tree.branches[told.parent];
    return branch !== undefined && branch !== told.branch && branch.ids.length >= branch.total;
};

/** Nobody marked: the same ones at each drawing. */
const NO_MARKS: readonly number[] = [];

/**
 * Ask about the marks that are away.
 *
 * @param {object|null} mode The simulation, null while there is none.
 * @param {object} tree The tree.
 * @param {object} host What it needs.
 * @returns {void}
 */
export const useAwayMarks = (mode: Pick<Simulating, 'marks'> | null, tree: Tree, host: AwayHost): void => {
    const marks = mode?.marks ?? NO_MARKS;
    const told = useRef(new Map<number, Told>());
    const latest = useRef({tree, host});
    latest.current = {tree, host};
    useEffect(() => {
        const known = told.current;
        const away = marks.filter((id) => !tree.nodes[id]);
        [...known.keys()].filter((id) => !away.includes(id)).forEach((id) => known.delete(id));
        const ask = away.filter((id) => isAsked(tree, known.get(id)));
        if (ask.length === 0) {
            return;
        }
        ask.forEach((id) => known.set(id, null));
        latest.current.host.find(ask).then((paths) => {
            const {tree: now, host: {gone}} = latest.current;
            ask.forEach((id, at) => {
                const path = paths[at];
                if (path && known.has(id)) {
                    const parent = path[path.length - 1] ?? ROOT;
                    known.set(id, {parent, branch: now.branches[parent]});
                }
            });
            const lost = ask.filter((id, at) => paths[at] === null);
            if (lost.length > 0) {
                gone(lost);
            }
            return null;
        }).catch(() => ask.forEach((id) => known.delete(id)));
    }, [marks, tree]);
};
