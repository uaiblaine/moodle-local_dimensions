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
 * Every move of a competency ends here: read, decide, write, read again, and say what is so.
 *
 * Three facts of core make the shape (tests/local/core_move_facts_test.php holds them). It accepts a parent inside the
 * competency and breaks the branch up, so the target is refused from the path read just before, never from the tree on
 * screen. It empties the rule of both parents on every change of parent, so a rule nobody was told about ends in a
 * question. And a move is many calls with no lock around them, so where the competency ended is read, never computed:
 * the tree is given what the last reading said, and nothing before it.
 *
 * What the tree shows only suggests where to look. Where the competency stood, its neighbours, the rules and the path come
 * from the readings, which an Undo needs as well: it gives back a place the server told, not one the page remembered.
 *
 * The three things that leave this module (a reading, a request of core's calls, a wait) are given to it, so Jest runs whole
 * moves against a copy of core. It says nothing to anybody: it answers with an outcome, and the workspace has the words.
 *
 * @module     local_dimensions/hubv2/moves
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {AROUND, NOBODY, PAGE_MAX, gaps, indexIn, requestsOf, standIn, stepsTo, withPage, withoutMoving} from './movesteps';
import type {MoveCall, PageAsk, Place, Siblings, Stand} from './movesteps';
import type {NodeAnswer} from './repository';
import {ROOT} from './tree';
import type {Placed, Tree} from './tree';
import type {NodePage, StructureNode} from './types';
import {placeBack, standsStill} from './undo';
import type {OfferEvent, UndoRecord} from './undo';

/** The fewest rows of a branch read after a move, so one that was closed opens with more than the row that moved. */
const LEAST_ROWS = 25;

/** After a request was lost: how long between two readings, and how many there are at most. */
export const SETTLE_WAIT = 2000;
export const SETTLE_READINGS = 3;

/** A move somebody asked for. */
export type MoveAsk = {
    id: number,
    // The parent the person saw it under; found under another one, nothing is sent.
    from: number,
    place: Place,
    // The parents whose rule the person was told will be erased.
    agreed: number[],
    // Where the tree shows it among its siblings, to look there first; -1 when it does not.
    hint: number,
    // How many children of the old and of the new parent the tree holds, so the reading after covers them.
    drawn: {from: number, to: number},
    // The move this one undoes: it then goes back to where that one found the competency, and only from where it left it.
    back?: UndoRecord,
    // The name of a competency just created, whose first move this is: the tree does not know it, and that it exists is told.
    created?: string,
};

/** Several readings in one request, answered in the same order. */
export type ReadAsk = {nodes: number[], pages: PageAsk[]};

/** What they answered. */
export type Reading = {nodes: NodeAnswer[], pages: NodePage[]};

/** How far the writes are. */
export type MoveProgress = {done: number, calls: number, requests: number};

/** What a move needs from outside. */
export type MoveDeps = {
    read: (ask: ReadAsk) => Promise<Reading>,
    // Core's calls on one competency, in order, in one request; rejects with core's refusal or with the lost request.
    send: (id: number, calls: MoveCall[]) => Promise<unknown>,
    wait: (time: number) => Promise<void>,
    // Whether the move is still wanted (lane.ts); asked before every request.
    live?: () => boolean,
    // Told right before the first write: what readAgain() needs if the page is left or no answer comes.
    onsend?: (flight: Flight) => void,
    onprogress?: (progress: MoveProgress) => void,
};

/** A parent whose rule the move erases. */
export type ErasedRule = {id: number, shortname: string, side: 'old' | 'new'};

/** A move with writes on their way: what was asked, what was true just before, and why its writes stopped once they did. */
export type Flight = {ask: MoveAsk, was: Stand, position: number, rules: ErasedRule[], reason?: string};

/** What was read just before a move. */
export type Fresh = {
    moved: NodeAnswer,
    // The old and the new parent, those that are not the top level.
    parents: Record<number, NodeAnswer>,
    // The old and the new parent's children, as far as they were read; the same object when the parent stays.
    from: Siblings,
    to: Siblings,
    // Whether anything of the framework was read at all; without it, "not found" may be a right that was taken away.
    readable: boolean,
};

/** What a move meets before it is sent. */
export type Decision =
    // Not found: the competency or its new parent, and which rows of the tree may go.
    | {kind: 'gone', what: 'competency' | 'parent', remove: number[]}
    // Under another parent than the person saw, or, for an Undo, no longer where the move left it.
    | {kind: 'elsewhere'}
    // The target is the competency or inside it.
    | {kind: 'inside'}
    // Not among the children of the parent it says it has.
    | {kind: 'lost'}
    // A rule would be erased that nobody was told about; the rules are all that would be.
    | {kind: 'ask', rules: ErasedRule[]}
    | {kind: 'same'}
    | {kind: 'send', calls: MoveCall[], flight: Flight};

/** How a move ended. `placed` is what the tree is to show, null when it could not be read; the numbers are the server's. */
export type MoveOutcome =
    | {kind: 'moved', was: Stand, at: Stand, rules: ErasedRule[], undo: UndoRecord | null, placed: Placed}
    // It moved, and not to the place asked for; the reason is empty when nothing failed.
    | {kind: 'partly', was: Stand, at: Stand, rules: ErasedRule[], undo: UndoRecord | null, placed: Placed, reason: string}
    // Something failed and it is where it was. Before the first write nothing is read again.
    | {kind: 'not', reason: string, placed: Placed | null}
    // Nobody knows: readAgain() with the flight looks again.
    | {kind: 'unknown', flight: Flight, reason: string}
    // The lane was emptied: with a flight, writes had begun.
    | {kind: 'cancelled', flight: Flight | null}
    | {kind: 'ask', rules: ErasedRule[]}
    | {kind: 'gone', what: 'competency' | 'parent', remove: number[]}
    | {kind: 'inside'}
    | {kind: 'elsewhere' | 'lost' | 'same', placed: Placed | null};

/** What stops a move whose lane was emptied. */
const STOPPED = Symbol('stopped');

/** One parent's children as they were read, with their nodes. */
type Leaf = {siblings: Siblings, nodes: Record<number, StructureNode>};

/** Every branch read so far, by its parent. */
type Leaves = Record<number, Leaf>;

/** Where a competency was seen after a move: not there at all, or its stand and what the tree needs. */
type Sight = {gone: true, readable: boolean} | {gone: false, at: Stand, others: Siblings, placed: Placed};

/**
 * Whether an error is an answer of core's, so that what core did is over; a lost request may still be running there.
 *
 * Core's client rejects with the exception of the answer as it came, or with the whole answer when no call was run; a
 * network failure, an HTTP error and a broken answer are Errors without a code.
 *
 * @param {*} error What a request rejected with.
 * @returns {boolean} Whether core answered.
 */
export const isRefusal = (error: unknown): boolean =>
    typeof error === 'object' && error !== null && ('errorcode' in error || ('error' in error && !(error instanceof Error)));

/**
 * The codes of a refusal of something that is not there: the plugin's own for a structure, and core's. Core names the table only
 * while the site shows debugging (dml_missing_record_exception), and each table then has a code of its own: a site in production
 * says `invalidrecordunknown` of them all.
 */
const GONE = ['framework_gone', 'invalidrecordunknown', 'invalidrecord', 'invalidcoursemodule'];

/**
 * Whether a structure, or a competency, was refused because it is not there any more.
 *
 * @param {*} error What a request rejected with.
 * @returns {boolean} Whether it was.
 */
export const isGone = (error: unknown): boolean =>
    isRefusal(error) && GONE.includes(String((error as {errorcode?: string}).errorcode));

/**
 * The words of an error, as plain text.
 *
 * @param {*} error What a request rejected with.
 * @returns {string} The words, empty when it has none.
 */
export const reasonOf = (error: unknown): string => {
    const {message, error: whole, exception} = (error ?? {}) as Partial<Record<'message' | 'error', unknown>>
        & {exception?: {message?: unknown}};
    return [message, exception?.message, whole].find((words): words is string => typeof words === 'string') ?? '';
};

/**
 * A move of a competency from the parent it is known to have had, whether the tree holds it still or not, with what the tree knows
 * of both parents.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @param {number} from The parent it has.
 * @param {object} place Where to.
 * @param {Array} agreed The parents whose rule the person was told will be erased.
 * @returns {object} The ask.
 */
export const askFrom = (tree: Tree, id: number, from: number, place: Place, agreed: number[]): MoveAsk => ({
    id, from, place, agreed,
    hint: tree.branches[from]?.ids.indexOf(id) ?? -1,
    drawn: {from: tree.branches[from]?.ids.length ?? 0, to: tree.branches[place.parent]?.ids.length ?? 0},
});

/**
 * A move of a competency the tree shows, with what the tree knows of it.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @param {object} place Where to.
 * @param {Array} agreed The parents whose rule the person was told will be erased.
 * @returns {object|null} The ask; null for one the tree does not hold, whose parent nobody here knows. Taken for one at the top
 *     level it would be told as moved by somebody else.
 */
export const moveAsk = (tree: Tree, id: number, place: Place, agreed: number[] = []): MoveAsk | null => {
    const node = tree.nodes[id];
    return node ? askFrom(tree, id, node.parentid, place, agreed) : null;
};

/**
 * The move that undoes another one.
 *
 * @param {object} tree The tree.
 * @param {object} record The move to undo.
 * @returns {object} The ask.
 */
export const undoAsk = (tree: Tree, record: UndoRecord): MoveAsk => {
    const {id, was, at} = record;
    const {parent, index: position, after, before} = was;
    return {...askFrom(tree, id, at.parent, {parent, position, after, before}, []), hint: at.index, back: record};
};

/**
 * Where a place is now, among the siblings without the competency: right after the neighbour it was to follow, else right
 * before the one it was to precede, else the number, held to what there is. The start stays the start and the end the end.
 *
 * @param {object} place The place asked for.
 * @param {object} others The new parent's children without the competency, as far as they were read.
 * @returns {number|null} The place, or null while a neighbour may be among those not read.
 */
export const resolvePlace = (place: Place, others: Siblings): number | null => {
    if (place.position === 'last' || place.position === 0) {
        return place.position === 0 ? 0 : others.total;
    }
    const complete = Object.keys(others.at).length >= others.total;
    for (const [neighbour, offset] of [[place.after, 1], [place.before, 0]] as const) {
        const found = indexIn(others, neighbour);
        if (found >= 0) {
            return found + offset;
        }
        if (neighbour !== null && !complete) {
            return null;
        }
    }
    return Math.min(place.position, others.total);
};

/**
 * The place a move goes to, an Undo's included.
 *
 * @param {object} ask The move.
 * @param {object} others The new parent's children without the competency.
 * @returns {number|null} The place, or null while it is not known.
 */
const placeOf = (ask: MoveAsk, others: Siblings): number | null =>
    (ask.back ? placeBack(ask.back.was, others) : resolvePlace(ask.place, others));

/**
 * The rules a change of parent erases: core empties the old parent's and the new parent's, whatever they hold.
 *
 * @param {object} ask The move.
 * @param {object} fresh What was read.
 * @returns {Array} The parents that have one, the old one first; none for a move inside one parent.
 */
const erasedRules = (ask: MoveAsk, fresh: Fresh): ErasedRule[] => {
    if (ask.from === ask.place.parent) {
        return [];
    }
    return ([[ask.from, 'old'], [ask.place.parent, 'new']] as const).flatMap(([id, side]) => {
        const node = fresh.parents[id]?.node;
        return node?.ruletype ? [{id, shortname: node.shortname, side}] : [];
    });
};

/**
 * What a move meets, from what was read just before it and from nothing else.
 *
 * @param {object} ask The move.
 * @param {object} fresh What was read.
 * @returns {object} What to do.
 */
export const decide = (ask: MoveAsk, fresh: Fresh): Decision => {
    const {id, from, place, agreed, back} = ask;
    const missing = [...new Set([from, place.parent])].filter((parent) => parent !== ROOT && !fresh.parents[parent]?.found);
    const {node} = fresh.moved;
    if (!fresh.moved.found || !node) {
        return {kind: 'gone', what: 'competency', remove: fresh.readable ? [id, ...missing] : []};
    }
    if (missing.includes(place.parent)) {
        return {kind: 'gone', what: 'parent', remove: [place.parent]};
    }
    if (node.parentid !== from) {
        return {kind: 'elsewhere'};
    }
    if (place.parent === id || fresh.parents[place.parent]?.pathids?.includes(id)) {
        return {kind: 'inside'};
    }
    const was = standIn(from, fresh.from, id);
    const others = withoutMoving(fresh.to, id);
    const position = placeOf(ask, others);
    if (was === null || position === null) {
        return {kind: 'lost'};
    }
    if (back && !standsStill(back.at, was)) {
        return {kind: 'elsewhere'};
    }
    const rules = erasedRules(ask, fresh);
    if (rules.some((rule) => !agreed.includes(rule.id))) {
        return {kind: 'ask', rules};
    }
    const calls = stepsTo(was, {parent: place.parent, position, others: others.total});
    return calls.length === 0 ? {kind: 'same'} : {kind: 'send', calls, flight: {ask, was, position, rules}};
};

/**
 * What a move needs from outside, stopping by itself once nobody wants the move: nothing is asked of the server any more,
 * and an answer that comes late is dropped.
 *
 * @param {object} deps What was given.
 * @returns {object} The same three, each rejecting with STOPPED after the lane was emptied.
 */
const whileWanted = (deps: MoveDeps): Pick<MoveDeps, 'read' | 'send' | 'wait'> => {
    /**
     * Go on only while the move is wanted.
     *
     * @returns {void}
     */
    const check = (): void => {
        if (deps.live && !deps.live()) {
            throw STOPPED;
        }
    };
    /**
     * A function that looks at whether the move is still wanted before it asks, and again once it was answered.
     *
     * @param {Function} ask What asks.
     * @returns {Function} The same, held.
     */
    const held = <A extends unknown[], T>(ask: (...args: A) => Promise<T>) => async(...args: A): Promise<T> => {
        check();
        try {
            return await ask(...args);
        } finally {
            check();
        }
    };
    return {read: held(deps.read), send: held(deps.send), wait: held(deps.wait)};
};

/**
 * Add what a reading said of some branches.
 *
 * @param {object} leaves The branches so far.
 * @param {Array} asks The pages asked for.
 * @param {Array} pages The pages, in the same order.
 * @returns {object} The branches now.
 */
const withPages = (leaves: Leaves, asks: PageAsk[], pages: NodePage[]): Leaves => asks.reduce((next, {parent, from}, index) => {
    const known = next[parent] ?? {siblings: NOBODY, nodes: {}};
    const page = pages[index];
    return {...next, [parent]: {
        siblings: withPage(known.siblings, from, page),
        nodes: {...known.nodes, ...Object.fromEntries(page.items.map((item) => [item.id, item]))},
    }};
}, leaves);

/**
 * A parent's children as far as they were read.
 *
 * @param {object} leaves The branches.
 * @param {number} parent The parent.
 * @returns {object} The siblings.
 */
const siblingsOf = (leaves: Leaves, parent: number): Siblings => leaves[parent]?.siblings ?? NOBODY;

/**
 * The first children of a parent, in pages.
 *
 * @param {number} parent The parent.
 * @param {number} count How many.
 * @returns {Array} The pages to ask for.
 */
const firstRows = (parent: number, count: number): PageAsk[] => gaps(parent, {at: {}, total: count});

/**
 * Whether nothing of the framework came back: its competencies cannot be read, or it is gone.
 *
 * @param {object} reading The reading.
 * @returns {boolean} Whether something was read.
 */
const isReadable = (reading: Reading): boolean =>
    reading.nodes.some((answer) => answer.found) || reading.pages.some((page) => page.total > 0);

/**
 * Read what a move is decided from: the competency, both parents, the old branch where the tree suggests the competency is,
 * and the new one around the place. What that leaves open (the competency is elsewhere in its branch, a neighbour is not
 * where it was) is read in one request more, the branch whole.
 *
 * @param {object} ask The move.
 * @param {object} deps The reading.
 * @returns {Promise} Resolves with what was read.
 */
const readBefore = async(ask: MoveAsk, deps: Pick<MoveDeps, 'read'>): Promise<Fresh> => {
    const {id, from, place, hint} = ask;
    const to = place.parent;
    const parents = [...new Set([from, to])].filter((parent) => parent !== ROOT);
    const own = {parent: from, from: Math.max(0, hint - PAGE_MAX / 2), count: PAGE_MAX};
    const spot = place.position === 'last' ? {parent: to, from: 0, count: 1}
        : {parent: to, from: Math.max(0, place.position - AROUND), count: 2 * AROUND + 2};
    const covered = to === from && (place.position === 'last'
        || (spot.from >= own.from && spot.from + spot.count <= own.from + own.count));
    const asks = covered ? [own] : [own, spot];
    const reading = await deps.read({nodes: [id, ...parents], pages: asks});
    const answers = Object.fromEntries(parents.map((parent, index) => [parent, reading.nodes[index + 1]]));
    let leaves = withPages({}, asks, reading.pages);
    const [moved] = reading.nodes;
    if (moved.found && moved.node?.parentid === from) {
        const open = new Set<number>();
        if (standIn(from, siblingsOf(leaves, from), id) === null) {
            open.add(from);
        }
        if (placeOf(ask, withoutMoving(siblingsOf(leaves, to), id)) === null) {
            open.add(to);
        }
        const rest = [...open].flatMap((parent) => gaps(parent, siblingsOf(leaves, parent)));
        if (rest.length > 0) {
            leaves = withPages(leaves, rest, (await deps.read({nodes: [], pages: rest})).pages);
        }
    }
    return {
        moved, parents: answers, from: siblingsOf(leaves, from), to: siblingsOf(leaves, to), readable: isReadable(reading),
    };
};

/**
 * Read where a competency is now, and what the tree needs to show it: its node, the parents given and the one it has, and
 * their children from the first one on, as far as the tree drew them and at least as far as the competency.
 *
 * @param {object} ask The move: the competency and what the tree drew.
 * @param {object} rows How many children to read of each parent.
 * @param {object} deps The reading.
 * @returns {Promise} Resolves with what was seen; rejects when a reading fails or two of them contradict each other.
 */
const look = async(ask: MoveAsk, rows: Map<number, number>, deps: Pick<MoveDeps, 'read'>): Promise<Sight> => {
    const parents = [...rows.keys()];
    const named = parents.filter((parent) => parent !== ROOT);
    const asks = parents.flatMap((parent) => firstRows(parent, rows.get(parent) as number));
    const reading = await deps.read({nodes: [ask.id, ...named], pages: asks});
    const [moved, ...above] = reading.nodes;
    if (!moved.found || !moved.node) {
        return {gone: true, readable: isReadable(reading)};
    }
    const home = moved.node.parentid;
    if (!rows.has(home)) {
        // Somebody moved it to a third parent, whose branch the tree needs as well.
        return look(ask, new Map([...rows, [home, LEAST_ROWS]]), deps);
    }
    let leaves = withPages({}, asks, reading.pages);
    const isopen = standIn(home, siblingsOf(leaves, home), ask.id) === null
        || (home === ask.place.parent && placeOf(ask, withoutMoving(siblingsOf(leaves, home), ask.id)) === null);
    if (isopen) {
        const rest = gaps(home, siblingsOf(leaves, home));
        if (rest.length > 0) {
            leaves = withPages(leaves, rest, (await deps.read({nodes: [], pages: rest})).pages);
        }
    }
    const at = standIn(home, siblingsOf(leaves, home), ask.id);
    if (at === null) {
        throw new Error('');
    }
    return {
        gone: false, at, others: withoutMoving(siblingsOf(leaves, home), ask.id),
        placed: {
            node: moved.node,
            pathids: moved.pathids ?? [],
            parents: above.flatMap((answer) => (answer.found && answer.node ? [answer.node] : [])),
            branches: parents.map((parent) => {
                const {siblings, nodes} = leaves[parent];
                const wanted = Math.max(rows.get(parent) as number, parent === home ? at.index + 2 : 0);
                const items: StructureNode[] = [];
                while (items.length < wanted && siblings.at[items.length] !== undefined) {
                    items.push(nodes[siblings.at[items.length]]);
                }
                return {parent, page: {items, total: siblings.total}};
            }),
        },
    };
};

/**
 * How many children of each parent to read after a move.
 *
 * @param {object} ask The move.
 * @param {number} position The place it goes to; -1 when it goes nowhere.
 * @returns {object} The number for each parent.
 */
const rowsAfter = (ask: MoveAsk, position: number): Map<number, number> => {
    const {from, place, drawn} = ask;
    const rows = new Map([[from, Math.max(drawn.from, LEAST_ROWS)]]);
    return rows.set(place.parent, Math.max(rows.get(place.parent) ?? 0, drawn.to, position + 2, LEAST_ROWS));
};

/**
 * Whether a competency stands at the place asked for, read on the branch as it is now. Beside one of the neighbours the
 * person saw is there, whatever number that is by now; an end is an end.
 *
 * @param {object} ask The move.
 * @param {object} sight What was seen.
 * @returns {boolean} Whether it does.
 */
const isReached = (ask: MoveAsk, sight: {at: Stand, others: Siblings}): boolean => {
    const {place, back} = ask;
    const {at, others} = sight;
    if (at.parent !== place.parent) {
        return false;
    }
    const beside = !back && typeof place.position === 'number' && place.position > 0
        && ((place.after !== null && at.after === place.after) || (place.before !== null && at.before === place.before));
    return beside || at.index === placeOf(ask, others);
};

/**
 * Whether two readings show the same.
 *
 * @param {object|null} first What was seen first.
 * @param {object|null} second What was seen next; null stands for a reading that failed.
 * @returns {boolean} Whether nothing moved between them.
 */
const agree = (first: Sight | null, second: Sight | null): boolean => {
    if (first === null || second === null || first.gone || second.gone) {
        return first !== null && second !== null && first.gone === second.gone;
    }
    return first.at.parent === second.at.parent && first.at.index === second.at.index && first.at.total === second.at.total;
};

/**
 * Look, and look away from a failure: null stands for it.
 *
 * @param {object} flight The move.
 * @param {object} deps The reading.
 * @returns {Promise} Resolves with what was seen, or null.
 */
const tryLook = async(flight: Flight, deps: Pick<MoveDeps, 'read'>): Promise<Sight | null> => {
    try {
        return await look(flight.ask, rowsAfter(flight.ask, flight.position), deps);
    } catch (error) {
        if (error === STOPPED) {
            throw error;
        }
        return null;
    }
};

/**
 * Look until two readings in a row agree: after a lost request the server may still be at it.
 *
 * @param {object} flight The move.
 * @param {object} deps The reading and the wait.
 * @returns {Promise} Resolves with what was seen, or null when no two agreed.
 */
const lookUntilStill = async(flight: Flight, deps: Pick<MoveDeps, 'read' | 'wait'>): Promise<Sight | null> => {
    let last: Sight | null = null;
    for (let reading = 0; reading < SETTLE_READINGS; reading++) {
        if (reading > 0) {
            await deps.wait(SETTLE_WAIT);
        }
        const sight = await tryLook(flight, deps);
        if (agree(last, sight)) {
            return sight;
        }
        last = sight;
    }
    return null;
};

/**
 * What to say of a move from what was seen after it.
 *
 * @param {object} flight The move.
 * @param {object|null} sight What was seen, or null when nothing could be.
 * @param {string|null} reason Why the writes stopped, or null when none failed.
 * @returns {object} The outcome.
 */
const outcomeOf = (flight: Flight, sight: Sight | null, reason: string | null): MoveOutcome => {
    const {ask, was, rules} = flight;
    if (sight === null) {
        return {kind: 'unknown', flight: {...flight, reason: reason ?? ''}, reason: reason ?? ''};
    }
    if (sight.gone) {
        return {kind: 'gone', what: 'competency', remove: sight.readable ? [ask.id] : []};
    }
    const {at, placed} = sight;
    const erased = at.parent === ask.from ? [] : rules;
    // Under a parent nobody asked for it is somebody else's move that an Undo would undo.
    const undo = ask.back || erased.length > 0 || at.parent !== ask.place.parent ? null : {id: ask.id, was, at};
    if (isReached(ask, sight)) {
        return {kind: 'moved', was, at, rules: erased, undo, placed};
    }
    if (reason !== null && (standsStill(was, at) || (at.parent === was.parent && at.index === was.index))) {
        return {kind: 'not', reason, placed};
    }
    return {kind: 'partly', was, at, rules: erased, undo, placed, reason: reason ?? ''};
};

/**
 * Send calls, a request after another, up to the first that fails.
 *
 * @param {number} id The competency.
 * @param {Array} calls The calls.
 * @param {object} deps The request, and who follows it.
 * @returns {Promise} Resolves with what the failing request rejected with, or null.
 */
const sendAll = async(
    id: number,
    calls: MoveCall[],
    deps: Pick<MoveDeps, 'send' | 'onprogress'>,
): Promise<{error: unknown} | null> => {
    const requests = requestsOf(calls);
    let done = 0;
    for (const request of requests) {
        deps.onprogress?.({done, calls: calls.length, requests: requests.length});
        try {
            await deps.send(id, request);
        } catch (error) {
            if (error === STOPPED) {
                throw error;
            }
            return {error};
        }
        done += request.length;
    }
    return null;
};

/**
 * Write a move and read where it ended.
 *
 * When nothing failed and the competency is not where it was asked to be, somebody changed the branch meanwhile or its
 * numbers have holes: one round more goes out, counted from what was just read, and what is read then is the answer.
 *
 * @param {object} flight The move.
 * @param {Array} calls Its calls.
 * @param {object} deps What it needs from outside.
 * @returns {Promise} Resolves with the outcome.
 */
const fly = async(flight: Flight, calls: MoveCall[], deps: MoveDeps): Promise<MoveOutcome> => {
    const {ask} = flight;
    const wanted = {...whileWanted(deps), onprogress: deps.onprogress};
    let failure = await sendAll(ask.id, calls, wanted);
    let sight = failure && !isRefusal(failure.error) ? await lookUntilStill(flight, wanted) : await tryLook(flight, wanted);
    const position = sight && !sight.gone && sight.at.parent === ask.place.parent ? placeOf(ask, sight.others) : null;
    if (!failure && sight && !sight.gone && position !== null && !isReached(ask, sight)) {
        const correction = {...flight, position};
        failure = await sendAll(ask.id, stepsTo(sight.at, {parent: sight.at.parent, position, others: sight.others.total}), wanted);
        sight = failure && !isRefusal(failure.error) ? await lookUntilStill(correction, wanted) : await tryLook(correction, wanted);
    }
    return outcomeOf(flight, sight, failure ? reasonOf(failure.error) : null);
};

/**
 * Move a competency: the one door of every way of moving one.
 *
 * Nothing is written before decide() has read everything again, and a question about a rule is an outcome, not a wait: the
 * same ask comes back with the rule agreed to, and is read again then.
 *
 * @param {object} ask The move.
 * @param {object} deps What it needs from outside.
 * @returns {Promise} Resolves with the outcome; never rejects.
 */
export const runMove = async(ask: MoveAsk, deps: MoveDeps): Promise<MoveOutcome> => {
    const wanted = whileWanted(deps);
    let flight: Flight | null = null;
    try {
        const fresh = await readBefore(ask, wanted);
        const decision = decide(ask, fresh);
        if (decision.kind === 'send') {
            flight = decision.flight;
            deps.onsend?.(flight);
            return await fly(flight, decision.calls, deps);
        }
        if (decision.kind === 'elsewhere' || decision.kind === 'lost' || decision.kind === 'same') {
            // Nothing is sent, but the tree is behind: it is given where the competency is.
            const sight = await look(ask, rowsAfter(ask, -1), wanted).catch((error: unknown) => {
                if (error === STOPPED) {
                    throw error;
                }
                return null;
            });
            return {kind: decision.kind, placed: sight && !sight.gone ? sight.placed : null};
        }
        return decision;
    } catch (error) {
        return error === STOPPED ? {kind: 'cancelled', flight} : {kind: 'not', reason: reasonOf(error), placed: null};
    }
};

/**
 * Look again at a move whose end nobody read: its answer never came, or the page was left and brought back from memory.
 * Nothing is written.
 *
 * It tells the place and offers no Undo, whatever it finds: the reading may come long after the writes, and nothing in it says
 * who put the competency there. An Undo would take back somebody else's move.
 *
 * @param {object} flight The move, with why its writes stopped when that is known.
 * @param {object} deps What it needs from outside.
 * @returns {Promise} Resolves with the outcome; never rejects.
 */
export const readAgain = async(flight: Flight, deps: MoveDeps): Promise<MoveOutcome> => {
    try {
        const outcome = outcomeOf(flight, await lookUntilStill(flight, whileWanted(deps)), flight.reason ?? '');
        return 'undo' in outcome ? {...outcome, undo: null} : outcome;
    } catch {
        return {kind: 'cancelled', flight};
    }
};

/**
 * What the offer to undo hears of a move (undo.ts offerAfter()).
 *
 * @param {object} ask The move.
 * @param {object} outcome How it ended.
 * @returns {object} The event.
 */
export const offerEvent = (ask: MoveAsk, outcome: MoveOutcome): OfferEvent => {
    switch (outcome.kind) {
        case 'moved':
        case 'partly':
            return {kind: 'moved', undo: outcome.undo};
        case 'unknown':
            return {kind: 'moved', undo: null};
        case 'cancelled':
            return outcome.flight ? {kind: 'moved', undo: null} : {kind: 'refused', undoing: ask.back !== undefined};
        case 'ask':
            return {kind: 'asked'};
        default:
            return {kind: 'refused', undoing: ask.back !== undefined};
    }
};
