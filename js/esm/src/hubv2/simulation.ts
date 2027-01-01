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
 * What follows by the competencies' rules once somebody is proficient in some of them.
 *
 * A mark says that a person rated somebody proficient there. Core looks at the direct parent of each competency that becomes
 * proficient, and only a rule that completes it with a value that is proficient makes the parent one in its turn. The simulation is
 * of somebody nobody has rated but where the marks are: a rule completes nobody who is rated, though it still leaves an evidence
 * or asks for a review there.
 *
 * The cases are tests/fixtures/core_simulation_cases.json, run through core by core_simulation_facts_test.php and through
 * simulate() by Jest. Where the two differ core is right.
 *
 * It is the least that follows, so the order of the marks says nothing. A run costs the marks and, once each, the lists of the
 * parents they touch.
 *
 * Nothing is stored and nobody is asked: it is worked out from what the workspace has. Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ruleAt} from './completion';
import type {Outcome, RuleAt} from './completion';
import type {InsightsIndex} from './insights';
import {givenBy, valuesOf} from './scalefacts';
import type {Gives} from './scalefacts';
import {ROOT, ancestors, childrenOf} from './tree';
import type {Tree} from './tree';
import type {ScaleValue} from './types';

/** What a competency's rule asks and does (completion.ruleAt()). */
export type SimRule = Pick<RuleAt, 'type' | 'outcome' | 'needed' | 'listed' | 'never'>;

/** One competency. */
export type SimItem = {
    // Null at the top level.
    parent: number | null,
    // How many children it has, null when nobody told.
    children: number | null,
    rule: SimRule | null,
    // What completing it gives.
    gives: Gives,
};

/** Looks a competency up, null for one that is not loaded. */
export type Lookup = (id: number) => SimItem | null;

/**
 * What comes of a rule. It `waits` for more children; it `never` can be met; or it is met and completes the competency, gives it a
 * value that is not proficient (`weak`), asks for a review, or leaves an evidence alone. One that does nothing says so from the
 * start: core does not even look whether it is met. `unjudged` is one that cannot be told of (Standing.unknown).
 */
export type State = 'waits' | 'completes' | 'weak' | 'review' | 'evidence' | 'nothing' | 'never' | 'unjudged';

/** How far a competency's rule is. */
export type Standing = {
    state: State,
    // What the rule is set to do, whatever comes of it: another plugin's that does not complete stops the way, met or not.
    outcome: Outcome,
    // Children or points: those there are and those it needs.
    of: 'children' | 'points',
    have: number,
    need: number,
    // The required children that are not proficient.
    missing: number[],
    // The value it gives, or would once met, when that is not proficient; '' else, and where the person marked it: it gives none.
    value: string,
    // What is not known: whether another plugin's rule is met, how many children there are, or what the scale gives.
    unknown: 'rule' | 'children' | 'scale' | null,
    // The person marked this competency itself. The way up goes on through it, so it never `stops`.
    marked: boolean,
    // The rule has said its last word and the competency is not proficient by it.
    stops: boolean,
};

/** What a child gives in its parent's rule: its points, null for a rule without any, and whether it is required. */
export type Part = {points: number | null, required: boolean};

/** What follows from the marks. */
export type Simulation = {
    // The marks the tree has, and those a rule completed.
    marked: ReadonlySet<number>,
    byrule: ReadonlySet<number>,
    isDone: (id: number) => boolean,
    // How far its rule is, null without a rule.
    standingOf: (id: number) => Standing | null,
    // What it gives in its parent's rule, by the very rule its parent is judged by; null when that does not count it.
    partOf: (id: number) => Part | null,
    // The parents whose rule counts something that is done, each chain from its lowest one up, a shared one after all below it.
    touched: number[],
};

/**
 * One parent on the way up from a competency, or the top level (`top`), where it ends. Its rule does not count what is below it
 * (`uncounted`), or it has none (`norule`); else its standing says what comes of it. The way goes on where `goes`.
 */
export type Step = {
    kind: 'top' | 'norule' | 'uncounted' | 'rule',
    id: number | null,
    marked: boolean,
    standing: Standing | null,
    goes: boolean,
};

/** A parent as a run counts it. */
type Count = {
    item: SimItem,
    rule: SimRule,
    // What its rule counts, null for every child.
    parts: Map<number, Part> | null,
    // What of it is done: how many, what they give, and how many required ones are not.
    children: number,
    points: number,
    lacking: number,
};

/** What a rule without a list has of every child. */
const EVERY: Part = {points: null, required: false};

/**
 * Begin to count a parent's rule. A child that gives nothing and is not required counts as one that is not listed;
 * and of one that is listed twice the last entry counts, as in core.
 *
 * @param {object} item The parent.
 * @param {object} rule Its rule.
 * @returns {object} The count, of nobody yet.
 */
const beginCount = (item: SimItem, rule: SimRule): Count => {
    const listed = new Map(rule.listed.map(({id, points, required}): [number, Part] => [id, {points, required}]));
    const parts = rule.type === 'points' ? new Map([...listed].filter(([, {points, required}]) => (points ?? 0) > 0 || required))
        : null;
    const lacking = [...parts?.values() ?? []].filter(({required}) => required).length;
    return {item, rule, parts, children: 0, points: 0, lacking};
};

/**
 * What a rule gives the child it counts.
 *
 * @param {object} count The parent.
 * @param {number} child The child.
 * @returns {object|null} Its part, null when the rule does not count it.
 */
const partIn = ({parts}: Count, child: number): Part | null => (parts ? parts.get(child) ?? null : EVERY);

/**
 * Whether a parent's rule can never be met, whatever is marked.
 *
 * @param {object} count The parent.
 * @returns {boolean} Whether that is so; not of one that does nothing, which core does not read.
 */
const isNever = ({item, rule, parts}: Pick<Count, 'item' | 'rule' | 'parts'>): boolean => rule.outcome !== 'none'
    && (rule.never || (rule.type === 'all' && item.children === 0) || parts?.size === 0);

/**
 * What comes of a parent's rule. What it is set to do goes first: core reads no rule that does nothing.
 *
 * @param {object} count The parent.
 * @param {boolean} ismarked Whether the person rated it: a rule that completes leaves such a one an evidence and no more.
 * @returns {object} The state, and what is not known.
 */
const judge = (count: Count, ismarked: boolean): Pick<Standing, 'state' | 'unknown'> => {
    const {item, rule, parts, children, points, lacking} = count;
    const isall = rule.type === 'all';
    if (rule.outcome === 'none') {
        return {state: 'nothing', unknown: null};
    }
    if (isNever(count)) {
        return {state: 'never', unknown: null};
    }
    if (!isall && !parts) {
        return {state: 'unjudged', unknown: 'rule'};
    }
    if (isall && item.children === null) {
        return {state: 'unjudged', unknown: 'children'};
    }
    if (isall ? children < (item.children ?? 0) : lacking > 0 || points < rule.needed) {
        return {state: 'waits', unknown: null};
    }
    if (rule.outcome !== 'complete' || ismarked) {
        return {state: rule.outcome === 'recommend' ? 'review' : 'evidence', unknown: null};
    }
    if (item.gives.kind === 'unknown') {
        return {state: 'unjudged', unknown: 'scale'};
    }
    return {state: item.gives.kind === 'weak' ? 'weak' : 'completes', unknown: null};
};

/** The states a way up ends in for good, whatever else is marked below. */
const ENDS: State[] = ['weak', 'review', 'evidence', 'nothing', 'unjudged'];

/**
 * Put parents in the order of their chains: the lowest one, those above it, then the next chain, and one that several share after
 * all of them. Chains stand in the order in which the top of each was touched: one whose first mark stopped halfway comes after
 * one that went up to its top meanwhile.
 *
 * @param {Array} parents The parents.
 * @param {Function} at Looks a competency up.
 * @returns {Array} The parents.
 */
const inChains = (parents: number[], at: Lookup): number[] => {
    const wanted = new Set(parents);
    const nearest = new Map<number, number>();
    /**
     * The nearest of them above one.
     *
     * @param {number} id The competency.
     * @returns {number} The parent, ROOT for none.
     */
    const above = (id: number): number => {
        const passed: number[] = [];
        let from = id;
        while (!nearest.has(from)) {
            passed.push(from);
            const parent = at(from)?.parent ?? null;
            if (parent === null || wanted.has(parent)) {
                nearest.set(from, parent ?? ROOT);
            } else {
                from = parent;
            }
        }
        const found = nearest.get(from) ?? ROOT;
        passed.forEach((one) => {
            nearest.set(one, found);
        });
        return found;
    };
    const below = new Map<number, number[]>();
    parents.forEach((id) => {
        const parent = above(id);
        const chain = below.get(parent);
        if (chain) {
            chain.push(id);
        } else {
            below.set(parent, [id]);
        }
    });
    // Each before those below it and the last first, then all of it backwards.
    const ordered: number[] = [];
    const open = [...(below.get(ROOT) ?? [])];
    for (let id = open.pop(); id !== undefined; id = open.pop()) {
        ordered.push(id);
        open.push(...(below.get(id) ?? []));
    }
    return ordered.reverse();
};

/**
 * What follows from the marks.
 *
 * @param {Array} marks The competencies the person marked as proficient. One that is not loaded counts for nothing.
 * @param {Function} at Looks a competency up.
 * @returns {object} What follows.
 */
export const simulate = (marks: readonly number[], at: Lookup): Simulation => {
    const counts = new Map<number, Count | null>();
    const standings = new Map<number, Standing | null>();
    const marked: ReadonlySet<number> = new Set(marks.filter((id) => at(id) !== null));
    const done = new Set(marked);
    const byrule = new Set<number>();
    const touched = new Set<number>();
    /**
     * A parent's count, begun the first time it is asked for.
     *
     * @param {number|null} id The parent.
     * @returns {object|null} The count, null without a rule.
     */
    const countOf = (id: number | null): Count | null => {
        if (id === null) {
            return null;
        }
        let count = counts.get(id);
        if (count === undefined) {
            const item = at(id);
            count = item?.rule ? beginCount(item, item.rule) : null;
            counts.set(id, count);
        }
        return count;
    };

    /**
     * Count somebody proficient for the rule above, and complete that one when it is met by it.
     *
     * @param {number} id Where they are.
     * @returns {number|null} The parent this completed, null for none.
     */
    const climb = (id: number): number | null => {
        const parent = at(id)?.parent ?? null;
        const count = countOf(parent);
        const part = count && partIn(count, id);
        if (parent === null || !count || !part) {
            return null;
        }
        count.children += 1;
        count.points += part.points ?? 0;
        count.lacking -= Number(part.required);
        touched.add(parent);
        if (done.has(parent) || judge(count, false).state !== 'completes') {
            return null;
        }
        byrule.add(parent);
        done.add(parent);
        return parent;
    };
    // Each as far as it goes before the next, so what is touched stands chain by chain.
    marked.forEach((mark) => {
        let from: number | null = mark;
        while (from !== null) {
            from = climb(from);
        }
    });

    /**
     * How far a competency's rule is.
     *
     * @param {number} id The competency.
     * @returns {object|null} The standing, null without a rule.
     */
    const stand = (id: number): Standing | null => {
        const count = countOf(id);
        if (!count) {
            return null;
        }
        const {item: {gives, children}, rule, parts} = count;
        const ismarked = marked.has(id);
        const judged = judge(count, ismarked);
        return {
            ...judged, outcome: rule.outcome, marked: ismarked, stops: !ismarked && ENDS.includes(judged.state),
            of: parts ? 'points' : 'children',
            have: parts ? count.points : count.children,
            need: parts ? rule.needed : children ?? 0,
            missing: [...parts ?? []].filter(([child, {required}]) => required && !done.has(child)).map(([child]) => child),
            value: !ismarked && rule.outcome === 'complete' && gives.kind === 'weak' ? gives.value : '',
        };
    };
    return {
        marked, byrule, touched: inChains([...touched], at),
        /**
         * Whether somebody is proficient there.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether they are.
         */
        isDone: (id) => done.has(id),
        /**
         * How far a competency's rule is, worked out the first time it is asked for.
         *
         * @param {number} id The competency.
         * @returns {object|null} The standing.
         */
        standingOf: (id) => {
            if (!standings.has(id)) {
                standings.set(id, stand(id));
            }
            return standings.get(id) ?? null;
        },
        /**
         * What a competency gives in its parent's rule.
         *
         * @param {number} id The competency.
         * @returns {object|null} Its part.
         */
        partOf: (id) => {
            const count = countOf(at(id)?.parent ?? null);
            return count && partIn(count, id);
        },
    };
};

/**
 * Those whose rule can never be met. No mark changes that, so whoever keeps it keeps it for as long as the lookup.
 *
 * @param {Array} ids The competencies to look at.
 * @param {Function} at Looks a competency up.
 * @returns {Array} Those of them.
 */
export const neverMet = (ids: readonly number[], at: Lookup): number[] => ids.filter((id) => {
    const item = at(id);
    return !!item?.rule && isNever(beginCount(item, item.rule));
});

/**
 * How far what happens to a competency carries: its parent, and on for as long as each is proficient by it, or marked itself.
 *
 * @param {object} sim The simulation.
 * @param {number} id The competency.
 * @param {Function} at Looks a competency up, as in the simulation.
 * @returns {Array} The way up, the nearest parent first.
 */
export const follow = (sim: Simulation, id: number, at: Lookup): Step[] => {
    const steps: Step[] = [];
    let from: number | null = id;
    while (from !== null) {
        const parent: number | null = at(from)?.parent ?? null;
        if (parent === null) {
            steps.push({kind: 'top', id: null, marked: false, standing: null, goes: false});
            break;
        }
        const standing = sim.standingOf(parent);
        const counted: Step['kind'] = sim.partOf(from) ? 'rule' : 'uncounted';
        const kind: Step['kind'] = standing ? counted : 'norule';
        const marked = sim.marked.has(parent);
        const goes: boolean = marked || (kind === 'rule' && sim.isDone(parent));
        steps.push({kind, id: parent, marked, standing, goes});
        from = goes ? parent : null;
    }
    return steps;
};

/**
 * What a simulation reads of the workspace: each competency's rule by the newest reading, and the rest from the tree. Nobody could
 * count the children of a branch that is stale (tree.Branch). Each is read once, so whoever keeps it keeps it for one tree and one
 * answer of the insights.
 *
 * @param {object} tree The tree.
 * @param {object|null} index The framework's insights, null while they are not read.
 * @param {Array} framework The values of the structure's scale.
 * @returns {Function} Looks a competency up.
 */
export const lookupIn = (tree: Tree, index: Pick<InsightsIndex, 'answer' | 'rules'> | null, framework: ScaleValue[]): Lookup => {
    const read = new Map<number, SimItem | null>();
    return (id) => {
        let item = read.get(id);
        if (item === undefined) {
            const node = tree.nodes[id];
            item = node ? {
                parent: node.parentid === ROOT ? null : node.parentid,
                children: tree.branches[id]?.stale ? null : childrenOf(tree, id), rule: ruleAt(node, index),
                gives: givenBy(valuesOf(node, framework)),
            } : null;
            read.set(id, item);
        }
        return item;
    };
};

/**
 * The marks that are left once competencies are gone. Core deletes what is under one with it, so a mark goes with whatever stood
 * above it. Every other one stays, also where its competency is not loaded any more, as after a move: it counts again once it is.
 *
 * @param {Array} marks The marks.
 * @param {Array} gone The competencies the server says are gone.
 * @param {object} before The tree as it was before they were taken out of it.
 * @returns {Array} The marks, the same ones when none went.
 */
export const keepMarks = (marks: readonly number[], gone: readonly number[], before: Tree): readonly number[] => {
    const lost = new Set(gone);
    const kept = marks.filter((id) => !lost.has(id) && !ancestors(before, id).some((above) => lost.has(above)));
    return kept.length === marks.length ? marks : kept;
};
