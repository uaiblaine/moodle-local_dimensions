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
 * What is being read of the tree, by parent, whoever asked for it: a press, the next page of a row, the board, the way to a
 * competency. One parent's children are read by one of them at a time.
 *
 * Who asks for those that are on their way waits for that answer, and asks by themselves only where it did not bring what they
 * need. Two readers of one branch would each count from what was read as they asked: the first page of the one came after the
 * second of the other and took the later children out of the tree, with whoever was current among them.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/readledger
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** The ledger. */
export type ReadLedger = {
    // Whether something of a parent's children is on its way, and what resolves once that is over, whatever became of it.
    isOut: (parent: number) => boolean,
    over: (parent: number) => Promise<void>,
    // Read something of a parent's, once nothing else is, unless what is needed is there by then. It ends as the reading does.
    ask: (parent: number, there: () => boolean, read: () => Promise<void>) => Promise<void>,
    // Read something of several parents' at once, of none of which anything is out.
    hold: (parents: number[], read: () => Promise<void>) => Promise<void>,
};

/**
 * A ledger.
 *
 * @returns {object} It.
 */
export const readLedger = (): ReadLedger => {
    const out = new Map<number, Promise<void>>();
    /**
     * Read, and note it for as long as it takes.
     *
     * @param {Array} parents Whose children.
     * @param {Function} read Reads them.
     * @returns {Promise} Ends as the reading does, noted no more by then.
     */
    const hold = (parents: number[], read: () => Promise<void>): Promise<void> => {
        const job = read().finally(() => parents.forEach((parent) => out.delete(parent)));
        const settled = job.catch(() => undefined);
        parents.forEach((parent) => out.set(parent, settled));
        return job;
    };
    /**
     * Read once nothing else of the parent's is.
     *
     * @param {number} parent The parent.
     * @param {Function} there Whether what is needed is there.
     * @param {Function} read Reads it.
     * @returns {Promise} Ends as the reading does.
     */
    const ask = (parent: number, there: () => boolean, read: () => Promise<void>): Promise<void> => {
        const running = out.get(parent);
        return running ? running.then(() => (there() ? undefined : ask(parent, there, read))) : hold([parent], read);
    };
    return {
        ask, hold,
        /**
         * Whether something is on its way.
         *
         * @param {number} parent The parent.
         * @returns {boolean} Whether it is.
         */
        isOut: (parent) => out.has(parent),
        /**
         * Wait for it.
         *
         * @param {number} parent The parent.
         * @returns {Promise} Resolves once nothing is.
         */
        over: (parent) => out.get(parent) ?? Promise.resolve(),
    };
};
