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
 * The mode in which a press marks a competency as if somebody had been rated proficient there: what each act does to the marks.
 *
 * It is one of what a press can mean besides selecting (linkmode.pressStep()), and the only one that pairs nobody: it has marks and
 * no first. Whoever sees the structure may mark, since nothing is written. Any competency takes a mark, with a rule or without, but
 * the one its own rule completes at that moment, where a mark would change nothing and silence would look like a fault.
 *
 * What follows from the marks is worked out from them at each drawing (simulation.ts), and never kept here.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fill} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';

/** The mark put, or taken off, by the last press. Each is another object, which is how one is told from the one before. */
export type Mark = {id: number, on: boolean};

/** The mode while it is on. */
export type Simulating = {
    kind: 'simulate',
    marks: readonly number[],
    // Null until something is pressed, and once no mark is left. It outlives its competency: it is the press, and while that is not
    // there what is told is of another mark (usesimulation.ts).
    last: Mark | null,
};

/** Why a press marks nobody: it is the structure; or its rule completes it already. */
export type SimWhy = 'structure' | 'already';

/** What begins it, with the marks kept of this visit, and what takes every mark off. */
export type SimAct = {act: 'simulate', marks: readonly number[]} | {act: 'clear'};

/** What the workspace does for it. */
export type SimDoes = {does: 'simulating'} | {does: 'marked', mark: Mark} | {does: 'cleared'}
    | {does: 'unmarked', why: SimWhy, id: number} | {does: 'simulated'};

/** What the mode asks of the workspace: whether the rules complete a competency with these marks. */
export type SimFacts = {completed?: (id: number, marks: readonly number[]) => boolean};

/** The mode after an act, null once it is over, and what is to be done. */
export type SimStep = {mode: Simulating | null, does: SimDoes | null};

/**
 * Begin it.
 *
 * @param {Array} marks The marks kept.
 * @returns {object} The step.
 */
export const simBegun = (marks: readonly number[]): SimStep =>
    ({mode: {kind: 'simulate', marks, last: null}, does: {does: 'simulating'}});

/**
 * What a press on an item does.
 *
 * @param {object} mode The mode.
 * @param {number} id The competency, ROOT for the structure.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
const pressed = (mode: Simulating, id: number, {completed}: SimFacts): SimStep => {
    const {marks} = mode;
    if (id === ROOT) {
        return {mode, does: {does: 'unmarked', why: 'structure', id}};
    }
    const on = !marks.includes(id);
    if (on && completed?.(id, marks)) {
        return {mode, does: {does: 'unmarked', why: 'already', id}};
    }
    const mark = {id, on};
    return {mode: {...mode, marks: on ? [...marks, id] : marks.filter((other) => other !== id), last: mark},
        does: {does: 'marked', mark}};
};

/**
 * The mode after an act. Those of a mode that pairs two do nothing to it.
 *
 * @param {object} mode The mode.
 * @param {object} act What happened.
 * @param {object} facts What the mode asks.
 * @returns {object} The step.
 */
export const simStep = (mode: Simulating, act: {act: string, id?: number, ids?: number[]}, facts: SimFacts): SimStep => {
    switch (act.act) {
        case 'press':
            return pressed(mode, act.id as number, facts);
        case 'clear':
            return mode.marks.length === 0 ? {mode, does: null}
                : {mode: {...mode, marks: [], last: null}, does: {does: 'cleared'}};
        case 'gone': {
            const gone = act.ids ?? [];
            const marks = mode.marks.filter((id) => !gone.includes(id));
            return {mode: marks.length === mode.marks.length ? mode
                : {...mode, marks, last: marks.length === 0 ? null : mode.last}, does: null};
        }
        case 'back':
        case 'end':
            return {mode: null, does: {does: 'simulated'}};
        default:
            return {mode, does: null};
    }
};

/**
 * Whether a press would still mark nobody: a rule that is changed, or a mark that goes, may have ended what it was refused for.
 *
 * @param {object} mode The mode.
 * @param {object} refusal The refusal.
 * @param {object} facts What the mode asks, as of now.
 * @returns {boolean} Whether it would.
 */
export const stillUnmarked = ({marks}: Simulating, {id, why}: {id: number, why: SimWhy}, {completed}: SimFacts): boolean =>
    why === 'structure' || completed?.(id, marks) === true;

/** The words of each refusal. */
const WHY: Record<SimWhy, string> = {structure: 'hubv2_sim_structure', already: 'hubv2_sim_already'};

/**
 * Why a press marked nobody, in words.
 *
 * @param {object} labels The labels.
 * @param {string} why Why.
 * @param {string} name What the item is called.
 * @returns {string} The words.
 */
export const unmarkedFor = (labels: Labels, why: SimWhy, name: string): string => fill(labels[WHY[why]], name);
