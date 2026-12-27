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
 * What became of a relation that was asked for, or to be undone, and whether it is this workspace's to undo.
 *
 * Core answers a pair it has just related and one that was related already with the same `true`, so an Undo offered on that answer
 * could take a colleague's relation away. The list is read right before the write and right after it, in the one request: what
 * they say is what is told, and only a change seen between the two is offered back. A reading that comes later says what is
 * stored and nothing of who did it, so it offers none.
 *
 * The three answers are looked at one by one. The write that was answered is done, whatever becomes of the reading after it: a
 * refusal of that one is no refusal of the relation.
 *
 * Pure but for what it is lent to ask the server with: Jest runs it over the copy of core (fakecore.ts).
 *
 * @module     local_dimensions/hubv2/relations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MoveWords, WordsPart} from './move';
import {isGone, isRefusal, reasonOf} from './moves';
import type {NodeAnswer} from './repository';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {PathItem} from './types';

/** What the two were called as it was asked for, by id: one in a closed branch may be known from a list that is gone by then. */
export type RelationNames = Record<number, string>;

/** Two competencies to be related, or not to be any more; the first is the one whose list is read. Whether it is itself an Undo. */
export type RelationAsk = {a: number, b: number, on: boolean, undoing?: boolean, names?: RelationNames};

/** The answers of the request: the list, core's own answer to the write, the list again. */
export type RelationAnswers = [PromiseSettledResult<PathItem[]>, PromiseSettledResult<boolean>, PromiseSettledResult<PathItem[]>];

/** What asks the server. */
export type RelationDeps = {
    write: (ask: RelationAsk) => Promise<RelationAnswers>,
    list: (id: number) => Promise<PathItem[]>,
    nodes: (ids: number[]) => Promise<NodeAnswer[]>,
};

/**
 * How it ended. `after` is what the first of the two is related to now, null when nobody knows.
 *
 * - made, undone: it is as it was asked to be; `undo` says that this write did it.
 * - already, notthere: it was so before.
 * - unmade, still: it is not as it was asked to be, though core refused nothing.
 * - lost: nobody answered, and the two are not related.
 * - refused: core's words, empty when they say nothing.
 * - gone: which of the two is not there.
 * - unknown: nobody answered, and what is stored cannot be read.
 */
export type RelationEnd =
    {kind: 'made' | 'undone' | 'already' | 'notthere' | 'unmade' | 'still' | 'lost', undo: boolean, after: PathItem[]}
    | {kind: 'refused', reason: string}
    | {kind: 'gone', gone: number[]}
    | {kind: 'unknown'};

/** The code core refuses with what its own validation does: its words name no reason. */
const NO_REASON = 'invalidpersistenterror';

/**
 * Whether a list has a competency.
 *
 * @param {Array} items The list.
 * @param {number} id The competency.
 * @returns {boolean} Whether it does.
 */
const has = (items: PathItem[], id: number): boolean => items.some((item) => item.id === id);

/**
 * How a write ended by the two readings round it.
 *
 * @param {object} ask What was asked.
 * @param {Array} before The list right before the write.
 * @param {Array} after The list right after it.
 * @returns {object} The end.
 */
const endOfWrite = ({b, on}: RelationAsk, before: PathItem[], after: PathItem[]): RelationEnd => {
    const [was, is] = [has(before, b), has(after, b)];
    if (is !== on) {
        // Two rows of one pair, which core has no index against, or somebody else within the same request.
        return {kind: on ? 'unmade' : 'still', undo: false, after};
    }
    if (was === on) {
        return {kind: on ? 'already' : 'notthere', undo: false, after};
    }
    return {kind: on ? 'made' : 'undone', undo: true, after};
};

/**
 * Whether one of the two is gone, which is what core refused. The reading service gives one answer for a competency that is not
 * there and for one that may no longer be read, so that is said only when the other of the two comes back.
 *
 * @param {object} ask What was asked.
 * @param {object} deps What asks the server.
 * @returns {Promise} Resolves with the end.
 */
const lookBehind = async({a, b}: RelationAsk, deps: RelationDeps): Promise<RelationEnd> => {
    const found = await deps.nodes([a, b]).then((answers) => answers.map((answer) => answer.found), () => []);
    const gone = found.length === 2 && found[0] !== found[1] ? [found[0] ? b : a] : [];
    return gone.length > 0 ? {kind: 'gone', gone} : {kind: 'refused', reason: ''};
};

/**
 * What core refused with.
 *
 * @param {object} ask What was asked.
 * @param {*} error The refusal.
 * @param {object} deps What asks the server.
 * @returns {Promise} Resolves with the end.
 */
const refused = async(ask: RelationAsk, error: unknown, deps: RelationDeps): Promise<RelationEnd> => {
    if (isGone(error)) {
        return lookBehind(ask, deps);
    }
    return {kind: 'refused', reason: (error as {errorcode?: string}).errorcode === NO_REASON ? '' : reasonOf(error)};
};

/**
 * Read what is stored of the two, after a write nobody answered or one whose last reading failed. Nothing in it says who did it.
 *
 * @param {object} ask What was asked.
 * @param {object} deps What asks the server.
 * @param {boolean} written Whether core answered the write.
 * @returns {Promise} Resolves with the end.
 */
export const readRelation = async(ask: RelationAsk, deps: RelationDeps, written: boolean = false): Promise<RelationEnd> => {
    let after: PathItem[];
    try {
        after = await deps.list(ask.a);
    } catch (error) {
        return isGone(error) ? lookBehind(ask, deps) : {kind: 'unknown'};
    }
    const is = has(after, ask.b);
    if (is === ask.on) {
        return {kind: ask.on ? 'made' : 'undone', undo: false, after};
    }
    if (ask.on) {
        return {kind: written ? 'unmade' : 'lost', undo: false, after};
    }
    return {kind: 'still', undo: false, after};
};

/**
 * Relate two competencies, or undo it, and find out what became of it.
 *
 * @param {object} ask What is asked.
 * @param {object} deps What asks the server.
 * @returns {Promise} Resolves with the end; never rejects.
 */
export const runRelation = async(ask: RelationAsk, deps: RelationDeps): Promise<RelationEnd> => {
    let answers: RelationAnswers;
    try {
        answers = await deps.write(ask);
    } catch {
        return readRelation(ask, deps);
    }
    const [before, write, after] = answers;
    if (before.status === 'fulfilled' && write.status === 'fulfilled') {
        // Done: a reading that fails after it is asked once more, and refuses nothing.
        return after.status === 'fulfilled' ? endOfWrite(ask, before.value, after.value) : readRelation(ask, deps, true);
    }
    const {reason} = [before, write].find((answer) => answer.status === 'rejected') as PromiseRejectedResult;
    return isRefusal(reason) ? refused(ask, reason, deps) : readRelation(ask, deps);
};

/** The words of each end that core did not refuse, and whether they stand until they are closed. */
const WORDS = {
    made: ['hubv2_rel_made', false], undone: ['hubv2_rel_undone', false],
    already: ['hubv2_rel_already', false], notthere: ['hubv2_rel_notthere', false],
    unmade: ['hubv2_rel_notmade', true], still: ['hubv2_rel_still', true],
    lost: ['hubv2_rel_lost', true], unknown: ['hubv2_rel_unknown', true],
} as const;

/**
 * Keep the names of the two with what is asked: as the workspace has them now, else as they came with it.
 *
 * @param {object} ask What is asked.
 * @param {Function} nameOf A competency's name as the workspace knows it, empty for one it does not.
 * @returns {object} The same, with the names.
 */
export const withNames = <T extends RelationAsk>(ask: T, nameOf: (id: number) => string): T & {names: RelationNames} => ({
    ...ask, names: Object.fromEntries([ask.a, ask.b].map((id) => [id, nameOf(id) || (ask.names?.[id] ?? '')])),
});

/**
 * What is said while it is on its way, for one that takes long.
 *
 * @param {object} labels The labels.
 * @param {object} ask What was asked, with what the two are called.
 * @param {boolean} writes Whether it is written, or only read again.
 * @returns {string} The words.
 */
export const relationWait = (labels: Labels, {a, b, on, names}: RelationAsk & {names: RelationNames}, writes: boolean): string =>
    (writes ? fillObject(labels[on ? 'hubv2_rel_making' : 'hubv2_rel_undoing'], {a: names[a], b: names[b]})
        : labels['core:loading']);

/** What stands for each of the two in a sentence until it is taken apart: no name has it. */
const [FIRST, OTHER] = ['\u0001', '\u0002'];

/**
 * A sentence that names the two, in its parts.
 *
 * @param {string} template The sentence, as the language has it.
 * @param {string} a What the first is called.
 * @param {string} b What the other is called.
 * @returns {Array} The parts, in their order.
 */
const partsOf = (template: string, a: string, b: string): WordsPart[] =>
    fillObject(template, {a: FIRST, b: OTHER}).split(new RegExp(`([${FIRST}${OTHER}])`)).filter((part) => part !== '')
        .map((part) => ({text: {[FIRST]: a, [OTHER]: b}[part] ?? part, name: part === FIRST || part === OTHER}));

/**
 * What is told of it.
 *
 * @param {object} labels The labels.
 * @param {object} ask What was asked.
 * @param {object} end How it ended.
 * @param {Function} nameOf A competency's name as the workspace knows it, empty for one it does not.
 * @returns {object} The words. They name two, so they are read whole: cut, they would not say what became of them.
 */
export const relationWords = (labels: Labels, ask: RelationAsk, end: RelationEnd, nameOf: (id: number) => string): MoveWords => {
    const {a, b, on} = ask;
    const {names} = withNames(ask, nameOf);
    /**
     * A sentence that names the two.
     *
     * @param {string} key The string.
     * @returns {string} The sentence.
     */
    const both = (key: string): string => fillObject(labels[key], {a: names[a], b: names[b]});
    if (end.kind === 'gone') {
        const words = fill(labels.hubv2_move_gone, names[end.gone[0]]);
        return {text: words, said: words, failed: true, whole: true};
    }
    if (end.kind === 'refused') {
        const why = end.reason === '' ? '' : ` ${fill(labels.hubv2_move_reason, end.reason)}`;
        const words = both(on ? 'hubv2_rel_notmade' : 'hubv2_rel_notundone') + why;
        return {text: words, said: words, failed: true, whole: true};
    }
    const [key, failed] = WORDS[end.kind];
    const words = both(key);
    return {text: words, said: words, failed, whole: true, ...(failed ? {} : {parts: partsOf(labels[key], names[a], names[b])})};
};
