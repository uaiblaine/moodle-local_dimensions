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
 * The framework's insights as the workspace keeps them: one answer of local_dimensions_get_framework_insights
 * per framework, indexed by competency for the lenses (lenses.ts) and the checker (findings.ts).
 *
 * The workspace asks once shortly after it mounts (so the checker's count can show), whenever a lens or the
 * checker is first asked for, after every action of the registry that changes what the answer says
 * (commands.ts `changes`), and on "Check again". Only the newest request's answer is kept (latest()): an
 * answer that arrives after a later request was made is dropped, whatever order the server answers in.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/insights
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {findingParts, orderFindings} from './findings';
import type {FindingPart} from './findings';
import type {Pair} from './relationlines';
import type {Insights, InsightCheck, InsightRule, InsightUsage, PathItem, UsageLevel} from './types';

/** The lenses, in the menu's order (hub_map::LENSES). */
export const LENSES = ['none', 'usage', 'rules', 'relations'] as const;

/** One lens; 'none' draws the tree as it is. */
export type Lens = typeof LENSES[number];

/**
 * Whether a value is a lens.
 *
 * @param {*} value The value.
 * @returns {boolean} Whether it is one.
 */
export const isLens = (value: unknown): value is Lens => (LENSES as readonly unknown[]).includes(value);

/** What decides which lenses are offered: the one shown, how much usage the viewer is told (null before the answer), the right. */
export type LensFacts = {current: Lens, usagelevel: UsageLevel | null, canmanage: boolean};

/**
 * Whether a lens is offered, the one shown included. Usage is, unless the viewer is told none; before the answer says so, to who
 * manages the framework, who is always told something. The answer decides what is shown, whatever was offered.
 *
 * @param {string} lens The lens.
 * @param {object} facts What decides.
 * @returns {boolean} Whether it is.
 */
export const lensOffered = (lens: Lens, {current, usagelevel, canmanage}: LensFacts): boolean => {
    if (lens !== 'usage' || lens === current) {
        return true;
    }
    return usagelevel === null ? canmanage : usagelevel !== 'none';
};

/**
 * The lenses the menu offers.
 *
 * @param {object} facts What decides.
 * @returns {Array} The lenses, in its order.
 */
export const offeredLenses = (facts: LensFacts): Lens[] => LENSES.filter((lens) => lensOffered(lens, facts));

/** What the usage lens counts, in the menu's order. */
export const MEASURES = ['courses', 'modules', 'templates', 'plans'] as const;

/** One measure of the usage lens. */
export type Measure = typeof MEASURES[number];

/** The insights, indexed by competency. */
export type InsightsIndex = {
    answer: Insights,
    usage: Map<number, InsightUsage>,
    rules: Map<number, InsightRule>,
    // Each child a points rule lists, with its parent and what it gives.
    ruled: Map<number, {parent: number, points: number, required: boolean}>,
    relations: Map<number, number>,
    // The related pairs, the lower id first, and those above each competency that has one.
    pairs: Pair[],
    paths: Map<number, number[]>,
    // The findings of each competency, 0 for the framework, in the answer's order.
    checks: Map<number, InsightCheck[]>,
    // The findings in the checker's order and its parts, worked out once for an answer: there may be thousands.
    findings: InsightCheck[],
    parts: FindingPart[],
    // The names of the first-level competencies with a finding, on them or under them.
    branches: Map<number, string>,
};

/**
 * What an answer says of the relations.
 *
 * @param {object} answer The answer.
 * @returns {object} How many each competency has, the pairs, and those above each.
 */
const relationFacts = ({relations, pairs}: Insights): Pick<InsightsIndex, 'relations' | 'pairs' | 'paths'> => ({
    relations: new Map(relations.map((row) => [row.competencyid, row.count])),
    pairs: pairs.map(({a, b}): Pair => [a, b]),
    paths: new Map(relations.map((row) => [row.competencyid, row.pathids])),
});

/**
 * Index an answer by competency.
 *
 * @param {object} answer The service's answer.
 * @returns {object} The index.
 */
export const indexInsights = (answer: Insights): InsightsIndex => {
    const usage = new Map<number, InsightUsage>();
    answer.usage.forEach((row) => usage.set(row.competencyid, row));
    const rules = new Map<number, InsightRule>();
    const ruled = new Map<number, {parent: number, points: number, required: boolean}>();
    answer.rules.forEach((rule) => {
        rules.set(rule.competencyid, rule);
        rule.children.forEach((child) => ruled.set(child.id, {parent: rule.competencyid, points: child.points,
            required: child.required}));
    });
    const checks = new Map<number, InsightCheck[]>();
    answer.checks.forEach((check) => {
        checks.set(check.competencyid, [...(checks.get(check.competencyid) ?? []), check]);
    });
    const findings = orderFindings(answer.checks);
    return {answer, usage, rules, ruled, ...relationFacts(answer), checks, findings, parts: findingParts(findings),
        branches: new Map(answer.branches.map(({id, name}) => [id, name]))};
};

/**
 * The insights with what one competency is related to now, as its own list was read after a write: the pairs, how many each
 * competency has and the structure's number. Nothing else of the answer changes with a relation.
 *
 * @param {object} index The insights.
 * @param {number} id The competency.
 * @param {Array} pathids Those above it, the first level first.
 * @param {Array} items What it is related to.
 * @returns {object} The insights, the same ones when they said so already.
 */
export const withRelations = (index: InsightsIndex, id: number, pathids: number[], items: PathItem[]): InsightsIndex => {
    const known = index.pairs.filter((pair) => pair.includes(id)).flat().filter((other) => other !== id);
    if (known.length === items.length && items.every((item) => known.includes(item.id))) {
        return index;
    }
    const pairs = [
        ...index.answer.pairs.filter(({a, b}) => a !== id && b !== id),
        ...items.map((item) => ({a: Math.min(id, item.id), b: Math.max(id, item.id)})),
    ].sort((one, other) => one.a - other.a || one.b - other.b);
    const paths = new Map([...index.paths, [id, pathids], ...items.map((item): [number, number[]] => [item.id, item.pathids])]);
    const counts = new Map<number, number>();
    pairs.forEach(({a, b}) => [a, b].forEach((end) => counts.set(end, (counts.get(end) ?? 0) + 1)));
    const answer = {
        ...index.answer, pairs,
        relations: [...counts].map(([competencyid, count]) => ({competencyid, count, pathids: paths.get(competencyid) ?? []})),
        summary: {...index.answer.summary, relations: pairs.length},
    };
    return {...index, answer, ...relationFacts(answer)};
};

/**
 * How many competencies one is related to: by its own list, the freshest, when that is the list that was read, else as the
 * structure's answer has it.
 *
 * @param {number|null} id The competency, null for none.
 * @param {number|null} listed Whose list was read, null for nobody's.
 * @param {Array} items That list.
 * @param {object|null} index The insights, null before they are read.
 * @returns {number|null} How many, null while nobody told.
 */
export const relatedCount = (id: number | null, listed: number | null, items: PathItem[], index: InsightsIndex | null):
number | null => {
    if (id !== null && id === listed) {
        return items.length;
    }
    return id !== null && index ? index.relations.get(id) ?? 0 : null;
};

/**
 * A competency's use by one measure: 0 when it is not listed (the answer lists only competencies with some use).
 *
 * @param {object} index The insights.
 * @param {number} id The competency.
 * @param {string} measure The measure.
 * @returns {number} The count (0 or 1 under presence).
 */
export const usageOf = (index: InsightsIndex, id: number, measure: Measure): number => index.usage.get(id)?.[measure] ?? 0;

/** The newest-wins guard of one kind of request. */
export type Latest = {
    // Start a request: its ticket.
    begin: () => number,
    // Whether a ticket is still the newest request's.
    current: (ticket: number) => boolean,
    // Drop every request made so far (a framework left behind).
    drop: () => void,
    // Keep hold of the newest request, for whoever has to wait for it.
    keep: (request: Promise<unknown>) => void,
    // Resolves once no request is on its way, one that took another's place meanwhile included. Never rejects.
    idle: () => Promise<void>,
};

/**
 * A guard that keeps only the newest request's answer: each request takes a ticket, and an answer is used only
 * while its ticket is the last one given.
 *
 * @returns {object} The guard.
 */
export const latest = (): Latest => {
    let last = 0;
    let out: Promise<unknown> = Promise.resolve();
    return {
        /**
         * Start a request.
         *
         * @returns {number} Its ticket.
         */
        begin: () => ++last,
        /**
         * Whether a ticket is the newest request's.
         *
         * @param {number} ticket The ticket.
         * @returns {boolean} Whether it is.
         */
        current: (ticket) => ticket === last,
        /**
         * Drop every request made so far.
         *
         * @returns {void}
         */
        drop: () => {
            last++;
        },
        /**
         * Keep hold of the newest request.
         *
         * @param {Promise} request The request.
         * @returns {void}
         */
        keep: (request) => {
            out = request.catch(() => undefined);
        },
        /**
         * Wait until no request is on its way.
         *
         * @returns {Promise} Resolves then.
         */
        idle: async() => {
            let seen = null;
            while (seen !== out) {
                seen = out;
                await seen;
            }
        },
    };
};

/** The insights as the workspace's store holds them. */
export type InsightsState = {
    // Idle until first asked; loading while a request runs; failed after one did.
    status: 'idle' | 'loading' | 'ready' | 'failed',
    // The last answer received, kept while a newer one loads.
    index: InsightsIndex | null,
};

/** The store before the first request. */
export const IDLE: InsightsState = {status: 'idle', index: null};

/**
 * A lens from a value the page handed over, none for anything else.
 *
 * @param {*} value The value.
 * @returns {string} The lens.
 */
export const lensOf = (value: unknown): Lens => (isLens(value) ? value : 'none');

/** What the bar and the summary read of the insights, whether they are read or not. */
export type InsightFacts = {
    // How much usage the viewer is told, null before.
    usagelevel: UsageLevel | null,
    // The findings' count, null before the insights are read.
    findings: number | null,
    // The framework's numbers, null before.
    summary: Insights['summary'] | null,
};

/**
 * What the bar and the summary read of the insights.
 *
 * @param {object|null} index The insights, null before they are read.
 * @returns {object} The facts.
 */
export const insightFacts = (index: InsightsIndex | null): InsightFacts => (index
    ? {usagelevel: index.answer.usagelevel, findings: index.findings.length, summary: index.answer.summary}
    : {usagelevel: null, findings: null, summary: null});
