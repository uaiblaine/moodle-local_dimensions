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
 * The store of the Learning plans tab with its requests, and what becomes of an answer that comes late.
 *
 * The list: only the last thing asked counts. What is asked for, another context among it, changes the store with its answer; a
 * context that is refused leaves everything as it was. What was written while an answer was on its way has it asked again, since it
 * may be older than that. What could not be read is never "none": the list says that it failed, and again() asks for the same.
 *
 * A template: each reading has a number, and an answer counts while it is the last one asked of that template, and is drawn in the
 * middle while it is the one waited for there. One that is not there any more is told once; its row goes and the next is opened.
 *
 * `token` counts the person's own choices, and what the store opens by itself is none. What arrives for somebody who chose
 * something since is told with a way to it, and takes nothing.
 *
 * @module     local_dimensions/plans/useplans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {load, notifyError} from '../hubv2/amd';
import {createLane} from '../hubv2/lane';
import type {Lane} from '../hubv2/lane';
import {isRefusal} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {getTemplate, listTemplates} from './repository';
import {
    FILTERS_MAX, NONE, PAGE, PAGE_MOST, begin, begun, firstOf, grow, left, nearest, nextFrom, openIn, placeOf, reduce, sameAsked,
    sameScope,
} from './store';
import type {Action} from './store';
import type {Asked, ListPage, Scope, Sort, Start, State, TemplateDetail} from './types';
import type {Notices} from './usenotice';

/** What the tab is drawn with, and who is told of what. */
export type PlansHost = {
    labels: Labels,
    start: Start,
    // Whether the address named a template that is not here: another one is open, and that is said.
    linkgone?: boolean,
    notice: Notices,
    // The place, or the open template, is another now: the page keeps both
    // (local_dimensions/central/plans keepPlace()).
    onKept?: (state: State) => void,
};

/**
 * What became of a reading of a template: its answer, which may be drawn nowhere by now; not there; or nobody knows.
 */
export type Outcome = {kind: 'read', detail: TemplateDetail} | {kind: 'gone'} | {kind: 'lost'};

/** The tab's store, and what changes it. All but `state` is the same on every draw. */
export type Plans = {
    state: State,
    // The store as of this moment, and not as last drawn.
    now: () => State,

    // The person's choices: a template, or a competency of it, null for the template itself.
    select: (id: number) => void,
    describe: (competency: number | null) => void,
    goTo: (scope: Scope) => void,
    filterBy: (competency: {id: number, name: string}) => void,
    unfilter: (competency: number) => void,
    showHidden: (on: boolean) => void,
    sortBy: (sort: Sort) => void,

    more: () => void,
    // "Try again" of the list, and of the template. "Refresh" is both.
    again: () => void,
    retry: () => void,
    refresh: () => void,

    // For what opens a window or writes: the number of choices so far, with where the focus is now; and where it was then.
    token: () => number,
    askedAt: (token: number) => Element | null,
    // Read again: the list; a template, in the middle when it is the open one, and its row. `acted` says that the person did
    // something to it, and is told when it is gone though it is not the open one.
    readList: () => void,
    readTemplate: (id: number, acted?: boolean) => Promise<Outcome>,
    // A template was written: what is on its way is asked again.
    wrote: () => void,
    // A template was deleted.
    remove: (id: number) => void,
    // Open a template that was just made, unless the person chose something since; `filtered` keeps the list's filter,
    // for one that has the same competencies. Resolves once it was read.
    arrive: (id: number, token: number, filtered: boolean) => Promise<{chosen: boolean, outcome: Outcome}>,
    // Resolves once no list is on its way.
    listed: () => Promise<void>,
    change: (action: Extract<Action, {type: 'flies' | 'landed' | 'lays' | 'ordered' | 'counted'}>) => void,
    // The writes of one template go one after the other.
    laneOf: (id: number) => Lane,
};

/** The codes of a refusal of the place asked for (template_list::require_place()); any other is of something else. */
const PLACE_REFUSED = ['invalidcontext', 'nopermissions'];

/**
 * Whether a place was refused.
 *
 * @param {*} error What the request rejected with.
 * @returns {boolean} Whether it was.
 */
const isPlaceRefused = (error: unknown): boolean =>
    isRefusal(error) && PLACE_REFUSED.includes(String((error as {errorcode?: string}).errorcode));

/**
 * What a place is called.
 *
 * @param {object} labels The labels.
 * @param {object} scope The place.
 * @returns {string} Its name.
 */
const nameOf = (labels: Labels, scope: Scope): string =>
    (scope.kind === 'whole' ? '' : scope.context.path || scope.context.name) || labels.hubplans_wholesite;

/**
 * Report what the server refused, in its own words. That an answer did not come is said where what it was for would be.
 *
 * @param {*} error What a request rejected with.
 * @returns {void}
 */
const reportRefusal = (error: unknown): void => {
    if (isRefusal(error)) {
        notifyError(error);
    }
};

/**
 * What changes the store and asks the server.
 *
 * @param {Function} at What the tab is drawn with, as of now.
 * @param {Function} draw Draws the store.
 * @returns {object} It, with what begins it and what ends it.
 */
const createPlans = (at: () => PlansHost, draw: (state: State) => void): Omit<Plans, 'state'>
    & {begin: () => void, leave: () => void} => {
    let state = begun(at().start);
    let here = true;
    // The list: how often it was asked, what for while that is on its way or failed, how many rows are wanted, and whether the rows
    // are older than something written, or than what was to be read again.
    let asks = 0;
    let wanted: Asked | null = null;
    let rows = PAGE;
    let old = false;
    let onway = false;
    let asking: Promise<void> = Promise.resolve();
    // The templates: how many readings, the last one of each, and those that were asked for and not sent yet.
    let readings = 0;
    const last = new Map<number, number>();
    const unsent = new Map<number, {turn: number, quiet: boolean, answer: Promise<Outcome>}>();
    let origin: {token: number, had: Element | null} = {token: -1, had: null};
    const lanes = new Map<number, Lane>();

    /**
     * Change the store.
     *
     * @param {object} action What happened.
     * @returns {void}
     */
    const commit = (action: Action): void => {
        const before = state;
        state = reduce(state, action);
        if (here && state !== before) {
            draw(state);
            if (before.detail.id !== state.detail.id || !sameScope(before.list.asked.scope, state.list.asked.scope)) {
                at().onKept?.(state);
            }
        }
    };

    /**
     * Ask for a page of the list.
     *
     * @param {object} asked The question.
     * @param {number} currentid The open template.
     * @param {number} limitfrom How many rows to pass over.
     * @param {number} missing How many are wanted.
     * @returns {Promise} Resolves with the page.
     */
    const page = (asked: Asked, currentid: number, limitfrom: number, missing: number): Promise<ListPage> => listTemplates({
        contextid: placeOf(asked.scope),
        // The entry of a category has what is below it, which it cannot go to.
        children: asked.scope.kind === 'locked',
        competencyids: asked.has.map(({id}) => id).join(),
        showhidden: asked.withhidden,
        sort: asked.sort,
        currentid, limitfrom, limitnum: Math.min(missing, PAGE_MOST),
    });

    /**
     * Take a list that was read, and open what there is to open: the template that is open stays where the new place has it.
     *
     * @param {object} next The list.
     * @returns {void}
     */
    const land = (next: State['list']): void => {
        const moved = !sameScope(state.list.asked.scope, next.asked.scope);
        wanted = null;
        old = false;
        onway = false;
        commit({type: 'listed', list: next});
        const open = state.detail.id;
        const stands = moved ? openIn(state) : 'there';
        if (open === NONE || stands === 'not') {
            const first = firstOf(next);
            if (first !== NONE) {
                read(first, true).catch(notifyError);
            } else if (open !== NONE) {
                commit({type: 'dropped', id: open});
            }
        } else if (stands === 'ask') {
            read(open, true).catch(notifyError);
        }
    };

    /**
     * Take a list that did not come.
     *
     * @param {object} asked What was asked for.
     * @param {*} error Why.
     * @returns {void}
     */
    const fail = (asked: Asked, error: unknown): void => {
        const kept = state.list.asked;
        onway = false;
        if (sameScope(asked.scope, kept.scope) || !isPlaceRefused(error)) {
            commit({type: 'liststatus', status: 'failed'});
            reportRefusal(error);
            return;
        }
        at().notice.tell({text: fill(at().labels.hubplans_refused, nameOf(at().labels, asked.scope)), failed: true});
        // What else was asked with it was not refused.
        const rest = {...asked, scope: kept.scope};
        wanted = null;
        if (old || !sameAsked(rest, kept)) {
            ask(rest);
        } else {
            commit({type: 'liststatus', status: 'ready'});
        }
    };

    /**
     * Ask for the list.
     *
     * @param {object} asked The question. One of its own starts from one page; the same one has as many rows as there were.
     * @returns {void}
     */
    const ask = (asked: Asked): void => {
        const turn = ++asks;
        const currentid = state.detail.id;
        const missing = sameAsked(asked, state.list.asked) ? Math.max(rows, state.list.rows.length) : PAGE;
        /**
         * Whether nothing was asked since.
         *
         * @returns {boolean} Whether it was not.
         */
        const counts = (): boolean => turn === asks;
        /**
         * Read the rows.
         *
         * @returns {Promise} Resolves once they are in the store, or are no longer wanted.
         */
        const go = async(): Promise<void> => {
            // What is asked for together is one reading, the last.
            await Promise.resolve();
            if (!counts()) {
                return;
            }
            let next = begin(asked, currentid, await page(asked, currentid, 0, missing));
            while (counts() && next.rows.length < missing && left(next) > 0) {
                const longer = grow(next, await page(next.asked, currentid, nextFrom(next), missing - next.rows.length));
                if (!longer) {
                    break;
                }
                next = longer;
            }
            if (counts()) {
                rows = PAGE;
                land(next);
            }
        };
        wanted = asked;
        rows = missing;
        onway = true;
        commit({type: 'liststatus', status: 'reading'});
        asking = track('plans', go()).catch((error: unknown) => {
            if (counts()) {
                fail(asked, error);
            }
        });
    };

    /**
     * Ask for the list with something else in the question: with what is asked for already, when that is on its way.
     *
     * @param {object} change What is another.
     * @returns {void}
     */
    const askFor = (change: Partial<Asked>): void => {
        // The rows that stand are not known to be right: what is refused does not leave it at them.
        old = old || state.list.status === 'failed';
        ask({...(wanted ?? state.list.asked), ...change});
    };

    /**
     * Read the list again.
     *
     * @returns {void}
     */
    const readList = (): void => {
        old = true;
        askFor({});
    };

    /**
     * Something was written: what is on its way may have been read before that.
     *
     * @returns {void}
     */
    const wrote = (): void => {
        if (onway) {
            readList();
        }
    };

    /**
     * Take a template that is not there any more: its row goes, and the next one is opened when it was the open one.
     *
     * @param {number} id The template.
     * @param {boolean} told Whether the person is told.
     * @returns {void}
     */
    const lose = (id: number, told: boolean): void => {
        const ids = state.list.rows.map((row) => row.id);
        const open = state.detail.id === id;
        commit({type: 'dropped', id});
        const next = open ? nearest(ids, state.list.rows.map((row) => row.id), id) : null;
        if (next !== null) {
            read(next, true).catch(notifyError);
        }
        if (told) {
            at().notice.tell({text: at().labels.hubplans_gone});
        }
        if (open && next === null && left(state.list) > 0) {
            readList();
        } else {
            wrote();
        }
    };

    /**
     * Send the reading of a template, and take its answer.
     *
     * @param {number} id The template.
     * @returns {Promise} Resolves with what became of it.
     */
    const send = async(id: number): Promise<Outcome> => {
        // What is asked for together is one reading.
        await Promise.resolve();
        const {turn, quiet} = unsent.get(id) as {turn: number, quiet: boolean};
        unsent.delete(id);
        /**
         * Whether the answer is the last one asked of the template, and there is somebody to draw it for.
         *
         * @returns {boolean} Whether it is.
         */
        const counts = (): boolean => here && last.get(id) === turn;
        try {
            const answer = await getTemplate(id, placeOf(state.list.asked.scope));
            if (!answer.found) {
                if (counts()) {
                    lose(id, !quiet);
                }
                return {kind: 'gone'};
            }
            if (counts()) {
                commit({type: 'rowread', detail: answer});
                commit({type: 'opened', serial: turn, detail: answer});
            }
            return {kind: 'read', detail: answer};
        } catch (error) {
            if (counts()) {
                commit({type: 'missed', serial: turn});
                reportRefusal(error);
            }
            return {kind: 'lost'};
        }
    };

    /**
     * Ask for a template.
     *
     * @param {number} id The template.
     * @param {boolean} quiet Whether nobody is told when it is not there: the person did not ask for it.
     * @returns {object} The reading.
     */
    const request = (id: number, quiet: boolean): {turn: number, answer: Promise<Outcome>} => {
        const waiting = unsent.get(id);
        if (waiting) {
            waiting.quiet = waiting.quiet && quiet;
            return waiting;
        }
        const reading = {turn: ++readings, quiet, answer: track('plan', send(id))};
        last.set(id, reading.turn);
        unsent.set(id, reading);
        return reading;
    };

    /**
     * Open a template, or read the open one again.
     *
     * @param {number} id The template.
     * @param {boolean} quiet Whether the store opens it by itself.
     * @returns {Promise} Resolves with what became of it.
     */
    const read = (id: number, quiet: boolean): Promise<Outcome> => {
        const {turn, answer} = request(id, quiet);
        commit({type: 'opening', id, serial: turn});
        return answer;
    };

    /**
     * Read a template again, wherever it is drawn. One that is gone is told of when it is the open one, or was acted on.
     *
     * @param {number} id The template.
     * @param {boolean} acted Whether the person did something to it.
     * @returns {Promise} Resolves with what became of it.
     */
    const readTemplate = (id: number, acted: boolean = false): Promise<Outcome> =>
        (id === state.detail.id ? read(id, false) : request(id, !acted).answer);

    /**
     * Save a choice of how the list is shown.
     *
     * @param {object} choice The choice.
     * @returns {void}
     */
    const save = (choice: {plansshowdisabled: boolean} | {plans: {sort: Sort}}): void => {
        load('local_dimensions/central/preferences').then((preferences) => preferences.saveDisplay(choice)).catch(notifyError);
    };

    /**
     * Ask for another list, since the person chose so.
     *
     * @param {object} change What is another.
     * @returns {void}
     */
    const choose = (change: Partial<Asked>): void => {
        commit({type: 'chose'});
        askFor(change);
    };

    /**
     * The competencies the list is filtered by, or will be.
     *
     * @returns {Array} They.
     */
    const filters = (): Asked['has'] => (wanted ?? state.list.asked).has;

    return {
        /**
         * The store as of this moment.
         *
         * @returns {object} It.
         */
        now: () => state,
        /**
         * Choose a template. The one that is open already is not read again: the panel goes back to it.
         *
         * @param {number} id The template.
         * @returns {void}
         */
        select: (id) => {
            commit({type: 'chose'});
            commit({type: 'described', competency: null});
            if (id !== state.detail.id || state.detail.status === 'failed') {
                read(id, false).catch(notifyError);
            }
        },
        /**
         * Choose a competency of the open template.
         *
         * @param {number|null} competency It, null for the template itself.
         * @returns {void}
         */
        describe: (competency) => {
            commit({type: 'chose'});
            commit({type: 'described', competency});
        },
        /**
         * Go to another place: once its list has come.
         *
         * @param {object} scope The place.
         * @returns {void}
         */
        goTo: (scope) => choose({scope}),
        /**
         * List only the templates that hold a competency too.
         *
         * @param {object} competency It.
         * @returns {void}
         */
        filterBy: (competency) => choose({
            has: [...filters().filter(({id}) => id !== competency.id), competency].slice(-FILTERS_MAX),
        }),
        /**
         * List those that do not hold a competency too.
         *
         * @param {number} competency It.
         * @returns {void}
         */
        unfilter: (competency) => choose({has: filters().filter(({id}) => id !== competency)}),
        /**
         * List the hidden templates, or leave them out, and keep the choice.
         *
         * @param {boolean} on Whether they are listed.
         * @returns {void}
         */
        showHidden: (on) => {
            choose({withhidden: on});
            save({plansshowdisabled: on});
        },
        /**
         * Put the list in another order, and keep the choice.
         *
         * @param {string} sort The order.
         * @returns {void}
         */
        sortBy: (sort) => {
            choose({sort});
            save({plans: {sort}});
        },
        /**
         * Bring the next page. When the list is not the one it was, its rows are read again with those that were asked for.
         *
         * @returns {void}
         */
        more: () => {
            const {list} = state;
            if (onway || left(list) === 0) {
                return;
            }
            const turn = ++asks;
            onway = true;
            rows = list.rows.length + PAGE;
            commit({type: 'liststatus', status: 'more'});
            track('plans', page(list.asked, list.currentid, nextFrom(list), PAGE)).then((answer) => {
                if (turn !== asks) {
                    return null;
                }
                onway = false;
                const longer = grow(state.list, answer);
                if (longer) {
                    rows = PAGE;
                    commit({type: 'listed', list: longer});
                } else {
                    readList();
                }
                return null;
            }, (error: unknown) => {
                if (turn === asks) {
                    onway = false;
                    commit({type: 'liststatus', status: 'morefailed'});
                    reportRefusal(error);
                }
                return null;
            }).catch(notifyError);
        },
        again: readList,
        /**
         * Read the open template again.
         *
         * @returns {void}
         */
        retry: () => {
            if (state.detail.id !== NONE) {
                read(state.detail.id, false).catch(notifyError);
            }
        },
        /**
         * Read all that is drawn again.
         *
         * @returns {void}
         */
        refresh: () => {
            readList();
            if (state.detail.id !== NONE) {
                read(state.detail.id, false).catch(notifyError);
            }
        },
        /**
         * Note the number of choices so far, and where the focus is.
         *
         * @returns {number} The number.
         */
        token: () => {
            origin = {token: state.serial, had: document.activeElement};
            return state.serial;
        },
        /**
         * Where the focus was as a token was given.
         *
         * @param {number} token The token.
         * @returns {Element|null} It, null when that is not known.
         */
        askedAt: (token) => (origin.token === token ? origin.had : null),
        readList, readTemplate, wrote,
        /**
         * Wait until no list is on its way.
         *
         * @returns {Promise<void>}
         */
        listed: async() => {
            let seen: Promise<void> | null = null;
            while (seen !== asking) {
                seen = asking;
                await seen;
            }
        },
        /**
         * Take a template that was deleted out of the store.
         *
         * @param {number} id The template.
         * @returns {void}
         */
        remove: (id) => {
            // An answer on its way would say that it is gone, which whoever deleted it knows.
            last.delete(id);
            lose(id, false);
            readList();
        },
        /**
         * Take a template that was just made.
         *
         * @param {number} id The template.
         * @param {number} token The number of choices as it was asked for.
         * @param {boolean} filtered Whether the list's filter stays.
         * @returns {Promise} Resolves with whether it is the open one, and what became of its reading.
         */
        arrive: async(id, token, filtered) => {
            const chosen = token === state.serial;
            const reading = chosen ? read(id, false) : readTemplate(id);
            old = true;
            askFor(chosen && !filtered ? {has: []} : {});
            return {chosen, outcome: await reading};
        },
        change: commit,
        /**
         * The lane of the writes of a template.
         *
         * @param {number} id The template.
         * @returns {object} The lane.
         */
        laneOf: (id) => {
            const lane = lanes.get(id) ?? createLane();
            lanes.set(id, lane);
            return lane;
        },
        /**
         * Begin: say what the address did not find, and ask for what did not come with the page.
         *
         * @returns {void}
         */
        begin: () => {
            here = true;
            const {start, linkgone, notice, labels} = at();
            if (linkgone) {
                notice.tell({text: labels.hubplans_linkgone});
                at().onKept?.(state);
            }
            if (!start.page) {
                askFor({});
            } else if (state.detail.id === NONE && firstOf(state.list) !== NONE) {
                read(firstOf(state.list), true).catch(notifyError);
            }
        },
        /**
         * End: nobody is there for what is on its way.
         *
         * @returns {void}
         */
        leave: () => {
            here = false;
            asks++;
            lanes.forEach((lane) => lane.empty());
        },
    };
};

/**
 * The tab's store.
 *
 * @param {object} host What it is drawn with, and who is told of what.
 * @returns {object} The store, and what changes it.
 */
export const usePlans = (host: PlansHost): Plans => {
    const latest = useRef(host);
    latest.current = host;
    const [state, setState] = useState(() => begun(host.start));
    const plans = useMemo(() => createPlans(() => latest.current, setState), []);
    useEffect(() => {
        plans.begin();
        return plans.leave;
    }, [plans]);
    return useMemo(() => ({...plans, state}), [plans, state]);
};
