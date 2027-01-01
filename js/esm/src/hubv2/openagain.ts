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
 * The branches a reload left behind, opened again, and the way to the competency that was selected and to the one whose branch
 * stood alone on the map (carry.ts says what is kept).
 *
 * Each branch is read by itself. One that is lost has its row again in its own place, as when it is opened by hand, and all the
 * others come back all the same: whoever has a branch that failed is who presses "Refresh". What could only be reached through a
 * lost one is not asked for again, since each such request may take as long as the line lets it. A refusal of the server's stops
 * nothing either, and is reported once everything else was tried.
 *
 * Pure but for the reading, which the workspace does: Jest holds it with a tree of its own.
 *
 * @module     local_dimensions/hubv2/openagain
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Carry} from './carry';
import {isRefusal} from './moves';
import {ROOT} from './tree';
import type {Asked} from './usebranches';

/** What it needs of the workspace. */
export type AgainHost = {
    // Whether the tree has a competency, and how many children of a parent are read, null for none.
    has: (id: number) => boolean,
    read: (parent: number) => number | null,
    // Read a parent's children again, so many at least.
    reload: (parent: number, atleast: number) => Promise<void>,
    // Read the branches of a path that the tree lacks, until a competency is there, and open none.
    path: (id: number, pathids: number[]) => Promise<void>,
    open: (ids: number[]) => void,
    // Note the ones that were lost, and say so.
    miss: (lost: Asked[]) => void,
};

/**
 * Open again what was open, and the way to what was selected.
 *
 * @param {object} carry What was kept.
 * @param {object} host What it needs.
 * @returns {Promise} Resolves with what the server refused, null for nothing.
 */
export const openAgain = async({expanded, loaded, selected, only}: Carry, host: AgainHost): Promise<unknown> => {
    // The parents that could not be read, each with what was asked for; null for a refusal, which has no row.
    const stopped = new Map<number, Asked | null>();
    const told = new Map<number, Asked>();
    let refused: unknown = null;
    /**
     * Read something of a parent's children.
     *
     * @param {Function} job What reads it.
     * @param {Function} at What was asked for as it stopped, asked once it has.
     * @returns {Promise} Resolves with the parent it stopped at, null when it was read.
     */
    const attempt = async(job: () => Promise<void>, at: () => Asked): Promise<number | null> => {
        try {
            await job();
            return null;
        } catch (error) {
            const asked = at();
            const refusal = isRefusal(error);
            refused ??= refusal ? error : null;
            stopped.set(asked.parent, refusal ? null : asked);
            return asked.parent;
        }
    };
    /**
     * Go to a competency as far as the branches can be read.
     *
     * @param {number} id The competency.
     * @param {Array} pathids Its ancestors, root first.
     * @returns {Promise} Resolves with the parent it stopped at, null when all were read.
     */
    const reach = async(id: number, pathids: number[]): Promise<number | null> => {
        /**
         * The parent the path stops at: the first one whose next is not in the tree.
         *
         * @returns {number|undefined} The parent, undefined when all of the path is there.
         */
        const end = (): number | undefined => [ROOT, ...pathids].find((parent, index) => !host.has(pathids[index] ?? id));
        const before = end();
        return before !== undefined && stopped.has(before) ? before : attempt(() => host.path(id, pathids), () => {
            const parent = end() ?? pathids.at(-1) ?? ROOT;
            return {parent, had: host.read(parent)};
        });
    };
    /**
     * Read a parent's children as far as they were read.
     *
     * @param {number} parent The parent.
     * @returns {Promise} Resolves with the parent when they could not be read, else with null.
     */
    const reload = (parent: number): Promise<number | null> => {
        const asked = {parent, had: host.read(parent)};
        return attempt(() => host.reload(parent, loaded[parent] ?? 1), () => asked);
    };
    /**
     * Have a branch say that it was lost, unless the server refused it.
     *
     * @param {number|null} parent The parent, null for none.
     * @returns {void}
     */
    const tell = (parent: number | null): void => {
        const asked = parent === null ? null : stopped.get(parent);
        if (asked) {
            told.set(asked.parent, asked);
        }
    };
    if ((loaded[ROOT] ?? 0) > (host.read(ROOT) ?? 0)) {
        tell(await reload(ROOT));
    }
    for (const {id, pathids} of expanded) {
        // One that was open in a branch closed since stays there: what was closed comes back closed, and says nothing.
        if (await reach(id, pathids) !== null || !host.has(id)) {
            continue;
        }
        const lost = await reload(id);
        tell(lost);
        if (lost === null) {
            host.open([id]);
        }
    }
    // The map has that one open by itself, whatever the tree has.
    if (only && !expanded.some(({id}) => id === only.id) && await reach(only.id, only.pathids) === null && host.has(only.id)
        && loaded[only.id] !== undefined) {
        tell(await reload(only.id));
    }
    if (selected) {
        const lost = await reach(selected.id, selected.pathids);
        tell(lost);
        if (lost === null) {
            host.open(selected.pathids);
        }
    }
    if (told.size > 0) {
        host.miss([...told.values()]);
    }
    return refused;
};
