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
 * What the window that adds competencies to a template has picked, and the one request that adds them.
 *
 * The picks outlive the list they were made in: another text or another structure takes none of them away, and the window lists
 * them. They are not changed while a request is out, or the answer would be about others.
 *
 * Each ending has its answer here. Some refused: the window stays, with a reason for each. Refused whole: it stays with what was
 * picked, and says why. No answer: the template is read, and those that are there by then were added; when that reading is lost
 * too nobody knows, and it can be read again. An answer that comes after the window was left is handed to the page.
 *
 * @module     local_dimensions/plans/useadd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import type {NavItem} from '../hubv2/keynav';
import {isRefusal, reasonOf} from '../hubv2/moves';
import {NONE, extend, pickLevel, release, toggle} from '../hubv2/multiselect';
import type {Picked} from '../hubv2/multiselect';
import {track} from '../hubv2/pending';
import {MOST} from './addlists';
import type {AddAnswer, AddEnd, AddStatus, Choice} from './addlists';

/** The requests that write, as the page hands them: it has them wait for what else is written to the template. */
export type AddRequests = {
    // Local_dimensions_add_template_competencies, at the end of the order.
    add: (templateid: number, competencyids: number[]) => Promise<AddAnswer>,
    // The template's competencies as they are stored, null when they cannot be read.
    current: (templateid: number) => Promise<number[] | null>,
};

/** Why one that was asked for is not in the template by this window. */
export type Refusal = Exclude<AddStatus, 'added'>;

/** Where the window stands. */
export type AddState = {
    picked: Picked,
    // What is known of each that was picked, for the list of the chosen.
    known: Record<number, Choice>,
    // Those the template has.
    inside: Set<number>,
    // What the last request did not add, and why.
    refused: {id: number, why: Refusal}[],
    // Whether a request is out, or one went that nobody knows the end of.
    stand: 'idle' | 'out' | 'unknown',
    // What is said of the last request while the window stays: why it was refused whole, or how many it added and did not.
    fault: string | null,
    told: {added: number, not: number} | null,
};

/** What a press or a key does to the picks: one, a range up to it, or its whole level. */
export type Pick = {kind: 'one' | 'level', id: number} | {kind: 'range', id: number, from: number | null};

/** What the window works with. */
export type AddHost = {
    templateid: number,
    requests: AddRequests,
    // The competencies the template has, as the page shows it.
    inside: number[],
    // Something was written and the window stays: the template's order as it is now.
    onChanged: (order: number[]) => void,
    // All of them are in: the window is done. And the answer of one that was left meanwhile.
    onDone: (end: AddEnd) => void,
    onLate: (end: AddEnd) => void,
    // The request was answered: a question whether to stop waiting goes first.
    answered: () => Promise<unknown>,
};

/** What is asked of it. */
export type AddWays = {
    // `order` is the rows that can be picked, as they are drawn, and `choices` what they show.
    pick: (pick: Pick, order: NavItem[], choices: Choice[]) => void,
    letGo: (id: number) => void,
    send: () => void,
    // Read the template again, after a request nobody knows the end of.
    readAgain: () => void,
    // What the window did so far, null for nothing that is to be told.
    end: () => AddEnd | null,
};

/**
 * The picks a gesture makes.
 *
 * @param {object} picked The picks.
 * @param {object} pick The gesture.
 * @param {Array} order The rows that can be picked.
 * @returns {object} The picks.
 */
const after = (picked: Picked, pick: Pick, order: NavItem[]): Picked => {
    if (pick.kind === 'range') {
        return extend(picked, order, pick.from, pick.id);
    }
    return pick.kind === 'one' ? toggle(picked, pick.id)
        : pickLevel(picked, order, order.find(({id}) => id === pick.id)?.key ?? '');
};

/**
 * The picks and their request.
 *
 * @param {object} host What the window works with.
 * @returns {object} Where it stands, and what is asked of it, the latter the same on every draw.
 */
export const useAdd = (host: AddHost): AddState & AddWays => {
    const [state, draw] = useState<AddState>(() => ({
        picked: NONE, known: {}, inside: new Set(host.inside), refused: [], stand: 'idle', fault: null, told: null,
    }));
    const now = useRef(state);
    const latest = useRef(host);
    latest.current = host;
    // What the window added in all its requests, what it found after a silence, the order as it was last told, and whether the
    // window is gone.
    const done = useRef<{added: number[], found: number[], order: number[] | null, left: boolean}>(
        {added: [], found: [], order: null, left: false});
    // What the last request asked for: a reading of the page's own may have let go of them by the time they are looked for.
    const sent = useRef<number[]>([]);

    const ways = useMemo((): AddWays & {has: (ids: number[]) => void} => {
        /**
         * Change where it stands.
         *
         * @param {object} change What changes.
         * @returns {void}
         */
        const put = (change: Partial<AddState>): void => {
            now.current = {...now.current, ...change};
            draw(now.current);
        };
        /**
         * How it ended.
         *
         * @param {number} not How many were not added.
         * @param {boolean} unknown Whether nobody knows.
         * @returns {object} It.
         */
        const endOf = (not: number, unknown: boolean): AddEnd =>
            ({added: done.current.added, found: done.current.found, not, unknown, order: done.current.order});

        /**
         * Show the competencies the template has. What is in it is picked no more.
         *
         * @param {Array} ids They.
         * @returns {void}
         */
        const has = (ids: number[]): void => put({inside: new Set(ids), picked: release(now.current.picked, ids)});

        /**
         * Take what is known of a request.
         *
         * @param {Array} added What it added.
         * @param {Array} refused What it did not, with the reason of each.
         * @param {number} silent How many more were not, for which there is no reason.
         * @param {Array} order The template's order.
         * @param {Array} found What is there though nobody says that it added it.
         * @returns {Promise<void>}
         */
        const settle = async(added: number[], refused: AddState['refused'], silent: number, order: number[],
                found: number[] = []): Promise<void> => {
            const {added: before, found: seen} = done.current;
            done.current = {...done.current, added: [...before, ...added], found: [...seen, ...found], order};
            const not = refused.length + silent;
            if (!done.current.left) {
                await latest.current.answered();
            }
            if (done.current.left) {
                latest.current.onLate(endOf(not, false));
                return;
            }
            has(order);
            put({
                picked: release(now.current.picked, refused.map(({id}) => id)), refused, stand: 'idle', fault: null,
                told: {added: added.length + found.length, not},
            });
            if (not === 0) {
                latest.current.onDone(endOf(0, false));
            } else {
                latest.current.onChanged(order);
            }
        };

        /**
         * Learn from the template itself what became of a request nobody answered.
         *
         * @param {Array} ids What it asked for.
         * @returns {Promise<void>}
         */
        const look = async(ids: number[]): Promise<void> => {
            const {templateid, requests} = latest.current;
            const order = await requests.current(templateid).catch(() => null);
            if (order) {
                // A colleague may have added them: that they are there says nothing of this request.
                const found = ids.filter((id) => order.includes(id));
                await settle([], [], ids.length - found.length, order, found);
            } else if (done.current.left) {
                latest.current.onLate(endOf(0, true));
            } else {
                put({stand: 'unknown', fault: null, told: null});
            }
        };

        /**
         * Ask for them, and take what comes of it.
         *
         * @param {Array} ids They.
         * @returns {Promise<void>}
         */
        const carry = async(ids: number[]): Promise<void> => {
            const {templateid, requests} = latest.current;
            let answer: AddAnswer;
            try {
                answer = await requests.add(templateid, ids);
            } catch (error) {
                if (!isRefusal(error)) {
                    await look(ids);
                    return;
                }
                if (done.current.left) {
                    // This one wrote nothing, which the page tells in the server's words.
                    await notifyError(error);
                    if (done.current.added.length + done.current.found.length > 0) {
                        latest.current.onLate(endOf(0, false));
                    }
                    return;
                }
                await latest.current.answered();
                put({stand: 'idle', fault: reasonOf(error)});
                return;
            }
            await settle(answer.results.filter(({status}) => status === 'added').map(({id}) => id),
                answer.results.flatMap(({id, status}) => (status === 'added' ? [] : [{id, why: status}])), 0, answer.order);
        };

        return {
            /**
             * Pick, or let go.
             *
             * @param {object} pick The gesture.
             * @param {Array} order The rows that can be picked.
             * @param {Array} choices What they show.
             * @returns {void}
             */
            pick: (pick, order, choices) => {
                const {stand, picked, known, refused} = now.current;
                if (stand !== 'idle' || !order.some(({id}) => id === pick.id)) {
                    return;
                }
                const next = after(picked, pick, order);
                const fresh = choices.filter(({id}) => next.ids.includes(id));
                put({
                    picked: next, known: {...known, ...Object.fromEntries(fresh.map((choice) => [choice.id, choice]))},
                    refused: refused.filter(({id}) => !next.ids.includes(id)),
                });
            },
            /**
             * Let go of one of the chosen.
             *
             * @param {number} id It.
             * @returns {void}
             */
            letGo: (id) => {
                if (now.current.stand === 'idle') {
                    put({
                        picked: release(now.current.picked, [id]), refused: now.current.refused.filter((one) => one.id !== id),
                    });
                }
            },
            /**
             * Add what is picked.
             *
             * @returns {void}
             */
            send: () => {
                const {stand, picked: {ids}} = now.current;
                if (stand === 'idle' && ids.length > 0 && ids.length <= MOST) {
                    put({stand: 'out', fault: null, told: null, refused: []});
                    sent.current = ids;
                    track('planadding', carry(ids)).catch(notifyError);
                }
            },
            /**
             * Read the template again.
             *
             * @returns {void}
             */
            readAgain: () => {
                if (now.current.stand === 'unknown') {
                    put({stand: 'out'});
                    track('planadding', look(sent.current)).catch(notifyError);
                }
            },
            /**
             * What is to be told as the window goes.
             *
             * @returns {object|null} It.
             */
            end: () => {
                const {stand, refused} = now.current;
                if (stand === 'unknown') {
                    return endOf(0, true);
                }
                return done.current.added.length + done.current.found.length > 0 ? endOf(refused.length, false) : null;
            },
            has,
        };
    }, []);

    // The page read the template again under the window. What it knew before an answer came is not news.
    const shown = host.inside.join();
    const first = useRef(true);
    useEffect(() => {
        if (!first.current) {
            ways.has(latest.current.inside);
        }
        first.current = false;
    }, [shown, ways]);
    useEffect(() => {
        done.current.left = false;
        return () => {
            done.current.left = true;
        };
    }, []);
    return {...state, ...ways};
};
