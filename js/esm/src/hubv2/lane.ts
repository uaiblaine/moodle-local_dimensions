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
 * One thing at a time for whatever changes an order: a move, a step, a new competency put in its place.
 *
 * Core's steps have no lock around them and each counts from the order the one before left, so two of the workspace's own
 * running together would each spoil the other's count. A job waits for those before it. What opens a dialogue or writes
 * anything else does not queue: it waits for the lane to be empty, and reads what it needs only then.
 *
 * Emptying the lane is for a page the browser brings back from memory: core never settles a request the page left behind, so
 * the job that sent it would hold the lane for ever. Everything asked of it so far is answered null at once, and a job still
 * running learns from live() that nobody waits for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** A job: it asks live() before each request it sends. */
export type LaneJob<T> = (live: () => boolean) => Promise<T>;

/** The lane. */
export type Lane = {
    // Run a job after those before it, about one competency when an id is given. Resolves with its answer, or null when the
    // lane was emptied first; rejects as the job does.
    run: <T>(job: LaneJob<T>, id?: number) => Promise<T | null>,
    // Whether a job runs or waits.
    busy: () => boolean,
    // Whether a job about this competency runs or waits: its row takes no command.
    holds: (id: number) => boolean,
    // Resolves as soon as nothing runs or waits, at once when nothing does.
    whenEmpty: () => Promise<void>,
    // Let go of every job.
    empty: () => void,
};

/** A job in the lane, with what lets go of it. */
type Entry = {id: number | undefined, start: () => void, drop: () => void};

/**
 * A lane.
 *
 * @param {Function} onempty Called each time the lane becomes empty, before whoever waits for that goes on.
 * @returns {object} The lane.
 */
export const createLane = (onempty: () => void = () => undefined): Lane => {
    let entries: Entry[] = [];
    let waiting: (() => void)[] = [];
    let generation = 0;

    /**
     * Tell that the lane is empty, once it is.
     *
     * @returns {void}
     */
    const settle = (): void => {
        if (entries.length > 0) {
            return;
        }
        const told = waiting;
        waiting = [];
        onempty();
        told.forEach((go) => go());
    };

    /**
     * Take a job that ended out of the lane and start the next.
     *
     * @param {object} entry The job.
     * @returns {void}
     */
    const leave = (entry: Entry): void => {
        if (entries[0] !== entry) {
            return;
        }
        entries.shift();
        entries[0]?.start();
        settle();
    };

    /**
     * Run a job after those before it.
     *
     * @param {Function} job The job.
     * @param {number|undefined} id The competency it is about.
     * @returns {Promise} Resolves with its answer, or null when the lane was emptied first; rejects as the job does.
     */
    const run = <T>(job: LaneJob<T>, id?: number): Promise<T | null> => new Promise((resolve, reject) => {
        const born = generation;
        /**
         * Whether the lane was not emptied since the job came.
         *
         * @returns {boolean} Whether somebody waits for it.
         */
        const live = (): boolean => born === generation;
        /**
         * Start it. One that throws before its first await ends like one that rejects.
         *
         * @returns {void}
         */
        const start = (): void => {
            Promise.resolve().then(() => job(live)).then(resolve, reject).finally(() => leave(entry));
        };
        /**
         * Answer whoever waits for it: nobody will.
         *
         * @returns {void}
         */
        const drop = (): void => resolve(null);
        const entry: Entry = {id, start, drop};
        entries.push(entry);
        if (entries.length === 1) {
            start();
        }
    });

    /**
     * Wait until nothing runs or waits.
     *
     * @returns {Promise<void>}
     */
    const whenEmpty = (): Promise<void> => (entries.length === 0 ? Promise.resolve() : new Promise((resolve) => {
        waiting.push(resolve);
    }));

    /**
     * Let go of every job.
     *
     * @returns {void}
     */
    const empty = (): void => {
        const dropped = entries;
        generation++;
        entries = [];
        dropped.forEach((entry) => entry.drop());
        if (dropped.length > 0) {
            settle();
        }
    };

    /**
     * Whether a job runs or waits.
     *
     * @returns {boolean} Whether one does.
     */
    const busy = (): boolean => entries.length > 0;

    /**
     * Whether a job about a competency runs or waits.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether one does.
     */
    const holds = (id: number): boolean => entries.some((entry) => entry.id === id);

    return {run, busy, holds, whenEmpty, empty};
};
