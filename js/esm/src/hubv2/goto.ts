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
 * Going to a competency that is known by a name alone: one of a lens's list, a finding, a result of the search. The name may be
 * older than the framework, so it is selected only once the tree has it; and so may its place be, so one that is not where it was
 * said to be is looked for before it is said to be gone.
 *
 * @module     local_dimensions/hubv2/goto
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** What going to a competency needs of the workspace. */
export type GoHost = {
    // Read the branches along a path and open them.
    open: (id: number, pathids: number[]) => Promise<void>,
    // Where the server has a competency now, its ancestors root first, null when it knows of none by that id.
    find: (id: number) => Promise<number[] | null>,
    // Whether the tree has a competency now.
    has: (id: number) => boolean,
    // Select one the tree has, and take the view to it.
    select: (id: number) => void,
    // Say that there is no such competency any more.
    gone: () => void,
    // Whether it is still wanted once it has been read: the person may have gone elsewhere meanwhile. It is, when not said.
    still?: () => boolean,
};

/**
 * Go to a competency, or say that it is gone and leave everything where it is.
 *
 * @param {number} id The competency.
 * @param {Array|null} pathids Its ancestors, root first, null when the server knows of none by that id.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves with whether it was gone to.
 */
export const goTo = async(id: number, pathids: number[] | null, host: GoHost): Promise<boolean> => {
    if (pathids !== null) {
        await host.open(id, pathids);
        // Somebody moved it since, or deleted it.
        const place = host.has(id) || host.still?.() === false ? null : await host.find(id);
        if (place !== null) {
            await host.open(id, place);
        }
    }
    if (host.still?.() === false) {
        return false;
    }
    if (pathids === null || !host.has(id)) {
        host.gone();
        return false;
    }
    host.select(id);
    return true;
};
