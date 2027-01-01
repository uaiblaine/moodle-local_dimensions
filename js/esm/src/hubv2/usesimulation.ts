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
 * A simulation over the workspace's tree: what follows from the marks, in the words that are drawn and in those that are heard.
 *
 * What a press says hangs on the press, and not on a text that changed: the mode asks for it as it marks (heard()), with the tree
 * and the rules as they are then. What changes under the marks with no press, a rule that is saved or a branch that is read, is
 * said here, and only when something else comes of it: a name that arrives is no news. Once whoever was pressed last is not in the
 * tree any more, gone or moved to where nobody looked, what is told is of the mark put last of those that are.
 *
 * A run is kept for as long as the marks, the tree, the rules and the scale are the same ones, so that a press works it out once:
 * the mode asks before the drawing does.
 *
 * It writes nothing, and nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usesimulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import type {InsightsIndex} from './insights';
import type {LinkLook} from './linkmode';
import {simLooks} from './simmarks';
import type {Mark, Simulating} from './simmode';
import {follow, lookupIn, neverMet, simulate} from './simulation';
import type {Lookup, Simulation, Standing, Step} from './simulation';
import {briefOf, chainWords, drawnOf, heardOf, keptWords, plain, resultOf} from './simwords';
import type {Words} from './simwords';
import type {Labels} from './strings';
import type {Tree} from './tree';
import type {ScaleValue} from './types';

/** What a simulation is worked out from. */
export type SimSource = {tree: Tree, index: InsightsIndex | null, values: ScaleValue[]};

/** What it needs of the workspace. */
export type SimHost = SimSource & {
    // The mode as it is drawn, null while it is off.
    mode: Simulating | null,
    // The source as of now, and not as last drawn.
    now: () => SimSource,
    // What a competency is called, '' while nobody told.
    nameOf: (id: number) => string,
    say: (words: string) => void,
};

/** A simulation. */
export type SimulationOf = {
    // What is drawn, null while it is off. `says` is its sentences, null while there is nothing to say but what to do; `brief` what
    // is drawn of them where there is little room; `whole` is all of it.
    drawn: {sim: Simulation, says: Words[] | null, brief: Words | null, whole: string} | null,
    // How many rules can never be met, but those of whoever is marked; none while it is off.
    never: number,
    // What follows from the marks, the same object for as long as that is so; null while it is off.
    sim: Simulation | null,
    // How each item looks, null while it is off.
    looks: ((id: number) => LinkLook) | null,
    // Whether the rules complete a competency with these marks, and what is heard of the mode as it is, as of now.
    completed: (id: number, marks: readonly number[]) => boolean,
    heard: (mode: Simulating) => string,
    // Whether a competency has a rule, as of now.
    hasRule: (id: number) => boolean,
};

/** No marks: the same ones each time, or a run would be worked out again. */
const NO_MARKS: readonly number[] = [];

/** A run, and what it was worked out from. */
type Run = {source: SimSource, at: Lookup, marks: readonly number[], sim: Simulation, never: () => readonly number[]};

/**
 * What a function answers, worked out the first time it is asked.
 *
 * @param {Function} work The function.
 * @returns {Function} The same, at no cost after that.
 */
const once = <T extends unknown>(work: () => T): (() => T) => {
    let kept: {answer: T} | null = null;
    return () => {
        kept ??= {answer: work()};
        return kept.answer;
    };
};

/**
 * Whom what is told is of: the last one pressed, or else the last that is marked and there.
 *
 * @param {object} mode The mode.
 * @param {Function} at Looks a competency up.
 * @returns {object|null} The mark, null while nothing was pressed and where none of them is there.
 */
const toldOf = ({last, marks}: Simulating, at: Lookup): Mark | null => {
    if (!last || at(last.id)) {
        return last;
    }
    const id = [...marks].reverse().find((one) => at(one));
    return id === undefined ? null : {id, on: true};
};

/**
 * Works simulations out, each once.
 *
 * @returns {Function} What follows from some marks.
 */
const runner = (): ((source: SimSource, marks: readonly number[]) => Run) => {
    let last: Run | null = null;
    return (source, marks) => {
        const {tree, index, values} = source;
        const same = last !== null && last.source.tree === tree && last.source.index === index && last.source.values === values;
        if (!last || !same || last.marks !== marks) {
            const at = last && same ? last.at : lookupIn(tree, index, values);
            // No mark changes it, so a press does not look at everybody again.
            const never = last && same ? last.never : once(() => neverMet(Object.keys(tree.nodes).map(Number), at));
            last = {source, at, marks, sim: simulate(marks, at), never};
        }
        return last;
    };
};

/**
 * What tells one way up from another: whom it begins at and goes through, and what comes of each rule, that of whoever was pressed
 * among them.
 *
 * @param {number} from Whom it begins at.
 * @param {Array} steps The way.
 * @param {object|null} own How far the rule of whoever was pressed is, null without one.
 * @returns {string} It.
 */
const wayOf = (from: number, steps: Step[], own: Standing | null): string => [from, own?.state ?? '',
    ...steps.map(({kind, id, marked, standing}) => `${id} ${kind} ${marked} ${standing?.state ?? ''}`)].join('|');

/**
 * The simulation.
 *
 * @param {object} labels The labels.
 * @param {object} host What it needs of the workspace.
 * @returns {object} It.
 */
export const useSimulation = (labels: Labels, host: SimHost): SimulationOf => {
    const {mode, tree, index, values, nameOf} = host;
    const [run] = useState(runner);
    const latest = useRef(host);
    latest.current = host;
    const now = mode && run({tree, index, values}, mode.marks);
    const sim = now?.sim ?? null;
    const last = mode?.last ?? null;
    const told = now && mode && toldOf(mode, now.at);
    const steps = now && told ? follow(now.sim, told.id, now.at) : null;
    const way = steps && told && sim && wayOf(told.id, steps, sim.standingOf(told.id));
    // What was last said, by the press it came from.
    const said = useRef<{last: unknown, way: string | null}>({last: null, way: null});
    useEffect(() => {
        const before = said.current;
        said.current = {last, way};
        if (last !== null && before.last === last && way !== null && before.way !== null && before.way !== way) {
            const source = latest.current;
            const {at, sim: then} = run(source, source.mode?.marks ?? NO_MARKS);
            const mark = source.mode && toldOf(source.mode, at);
            if (mark) {
                source.say(plain(chainWords(labels, resultOf(mark, then, follow(then, mark.id, at)), source.nameOf)));
            }
        }
    }, [labels, run, last, way]);
    const looks = useMemo(() => sim && simLooks(labels, sim), [labels, sim]);
    const acts = useMemo((): Pick<SimulationOf, 'completed' | 'heard' | 'hasRule'> => ({
        /**
         * Whether the rules complete a competency.
         *
         * @param {number} id The competency.
         * @param {Array} marks The marks.
         * @returns {boolean} Whether they do.
         */
        completed: (id, marks) => run(latest.current.now(), marks).sim.byrule.has(id),
        /**
         * What is heard of the mode: what the last press led to, or that marks are back.
         *
         * @param {object} next The mode.
         * @returns {string} The words, '' for nothing.
         */
        heard: (next) => {
            const {at, sim: then} = run(latest.current.now(), next.marks);
            return next.last ? heardOf(labels, resultOf(next.last, then, follow(then, next.last.id, at)), latest.current.nameOf)
                : plain(keptWords(labels, next.marks.length, then.marked.size));
        },
        /**
         * Whether a competency has a rule.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether it has.
         */
        hasRule: (id) => !!run(latest.current.now(), latest.current.mode?.marks ?? NO_MARKS).at(id)?.rule,
    }), [labels, run]);
    /**
     * What is drawn.
     *
     * @returns {object|null} It, null while it is off.
     */
    const drawn = (): SimulationOf['drawn'] => {
        if (!mode || !sim) {
            return null;
        }
        if (told && steps) {
            const result = resultOf(told, sim, steps);
            return {sim, says: drawnOf(labels, result, nameOf), brief: briefOf(labels, result, nameOf),
                whole: plain(chainWords(labels, result, nameOf))};
        }
        const kept = mode.marks.length > 0 ? keptWords(labels, mode.marks.length, sim.marked.size) : null;
        return {sim, says: kept && [kept], brief: kept, whole: kept ? plain(kept) : ''};
    };
    const never = now ? now.never().filter((id) => !now.sim.marked.has(id)).length : 0;
    return {...acts, drawn: drawn(), never, sim, looks};
};
