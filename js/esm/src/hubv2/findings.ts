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
 * The checker's findings (idea I27): the order the panel lists them in and F8 walks, the parts of the list, one for each kind,
 * which of them are open and what each shows, the words of each finding, and the action of the registry that fixes each kind.
 *
 * The findings come from the framework's insights (insights.ts), in the order of the tree and each with its first-level
 * competency; their words are the server's strings, hubv2_check_<code> (the title) and a line for the kind. The codes are listed
 * here by literal key: a code the client does not know yet is listed last, titled by its code, with no line and no fix.
 *
 * The list is never read whole: a part shows a span of its findings, and the walk opens the part it enters at the page that
 * holds the finding. A structure of thousands with nothing described has a finding for each.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/findings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ActionId} from './commands';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import type {InsightCheck} from './types';

/** Every code the checker knows, in the order the panel lists their findings: rules, use, identity, words, look. */
export const CHECK_CODES = [
    'rule_cannot_fire',
    'rule_without_children',
    'rule_single_child',
    'unused',
    'idnumber_empty',
    'description_empty',
    'colour_contrast',
] as const;

/** One code the checker knows. */
export type CheckCode = typeof CHECK_CODES[number];

/** Each code's title string. */
const TITLES: Record<CheckCode, string> = {
    'rule_cannot_fire': 'hubv2_check_rule_cannot_fire',
    'rule_without_children': 'hubv2_check_rule_without_children',
    'rule_single_child': 'hubv2_check_rule_single_child',
    'unused': 'hubv2_check_unused',
    'idnumber_empty': 'hubv2_check_idnumber_empty',
    'description_empty': 'hubv2_check_description_empty',
    'colour_contrast': 'hubv2_check_colour_contrast',
};

/** What each kind means, told once over its findings. */
const MEANINGS: Record<CheckCode, string> = {
    'rule_cannot_fire': 'hubv2_check_rule_cannot_fire_about',
    'rule_without_children': 'hubv2_check_rule_without_children_desc',
    'rule_single_child': 'hubv2_check_rule_single_child_desc',
    'unused': 'hubv2_check_unused_desc',
    'idnumber_empty': 'hubv2_check_idnumber_empty_desc',
    'description_empty': 'hubv2_check_description_empty_desc',
    'colour_contrast': 'hubv2_check_colour_contrast_about',
};

/**
 * The action of the registry that fixes each kind, which the list names and the competency's own menu holds: the rule dialogue
 * for a rule, a child for a rule that has none, since that dialogue has nothing to offer there, the competency's form for what
 * the form edits, the appearance's own window for colours, the courses and activities dialogue for an unused competency.
 */
const FIXES: Record<CheckCode, ActionId> = {
    'rule_cannot_fire': 'rule',
    'rule_without_children': 'addchild',
    'rule_single_child': 'rule',
    'unused': 'links',
    'idnumber_empty': 'edit',
    'description_empty': 'edit',
    'colour_contrast': 'appearance',
};

/**
 * Whether a code is one the client knows.
 *
 * @param {string} code The code.
 * @returns {boolean} Whether it is.
 */
export const isKnownCode = (code: string): code is CheckCode => (CHECK_CODES as readonly string[]).includes(code);

/**
 * A code's place in the list; an unknown code comes after every known one.
 *
 * @param {string} code The code.
 * @returns {number} Its rank.
 */
const rank = (code: string): number => (isKnownCode(code) ? CHECK_CODES.indexOf(code) : CHECK_CODES.length);

/**
 * The findings in the list's order: by code (CHECK_CODES), and within a code in the answer's order, which is the tree's.
 *
 * @param {Array} checks The answer's findings.
 * @returns {Array} The findings, ordered; a new array.
 */
export const orderFindings = (checks: InsightCheck[]): InsightCheck[] =>
    checks.map((check, index) => ({check, index}))
        .sort((x, y) => rank(x.check.code) - rank(y.check.code) || x.index - y.index)
        .map(({check}) => check);

/** One kind present among the findings: where its own begin in the list, how many they are, and how many each branch has. */
export type FindingPart = {code: string, start: number, count: number, branches: Map<number, number>};

/**
 * The kinds present, in the list's order.
 *
 * @param {Array} findings The findings, in that order.
 * @returns {Array} The parts.
 */
export const findingParts = (findings: InsightCheck[]): FindingPart[] => {
    const parts: FindingPart[] = [];
    findings.forEach((check, index) => {
        let part = parts.at(-1);
        if (part?.code !== check.code) {
            part = {code: check.code, start: index, count: 0, branches: new Map()};
            parts.push(part);
        }
        part.count++;
        part.branches.set(check.branchid, (part.branches.get(check.branchid) ?? 0) + 1);
    });
    return parts;
};

/** How many findings a part shows at once, and how many more each "Show more" adds. */
export const FINDINGS_PAGE = 50;

/** What a part shows of its findings: from one to the one before `to`, counted within the part. */
export type Span = {from: number, to: number};

/**
 * Where the walk stands: on a finding, or, once that one is mended, right before the one that took its place.
 */
export type Place = {at: number, on: boolean};

/** Where the person left the list: the parts unfolded, what each shows, and where the walk stands. */
export type CheckView = {
    // Null until one is folded or unfolded: the first is open then, whichever it is.
    open: string[] | null,
    spans: Record<string, Span>,
    // Null before the walk begins.
    place: Place | null,
};

/** The list as it opens. */
export const FRESH_CHECK: CheckView = {open: null, spans: {}, place: null};

/**
 * The parts unfolded.
 *
 * @param {object} view How the list stands.
 * @param {Array} parts The parts.
 * @returns {Array} Their codes.
 */
export const openParts = (view: CheckView, parts: FindingPart[]): string[] => view.open ?? parts.slice(0, 1).map(({code}) => code);

/**
 * Fold a part, or unfold it; no other moves.
 *
 * @param {object} view How the list stands.
 * @param {Array} parts The parts.
 * @param {string} code The part.
 * @returns {object} How it stands after.
 */
export const togglePart = (view: CheckView, parts: FindingPart[], code: string): CheckView => {
    const open = openParts(view, parts);
    return {...view, open: open.includes(code) ? open.filter((other) => other !== code) : [...open, code]};
};

/**
 * What a part shows: what it was left at, as far as it still has findings there.
 *
 * @param {object} view How the list stands.
 * @param {object} part The part.
 * @returns {object} The span.
 */
export const spanOf = (view: CheckView, part: FindingPart): Span => {
    const {from, to} = view.spans[part.code] ?? {from: 0, to: FINDINGS_PAGE};
    if (from >= part.count) {
        const last = Math.floor((part.count - 1) / FINDINGS_PAGE) * FINDINGS_PAGE;
        return {from: last, to: part.count};
    }
    return {from, to: Math.min(to, part.count)};
};

/**
 * Show another page of a part, beside what it shows.
 *
 * @param {object} view How the list stands.
 * @param {object} part The part.
 * @param {string} side On which side of it.
 * @returns {object} How it stands after.
 */
export const widen = (view: CheckView, part: FindingPart, side: 'before' | 'after'): CheckView => {
    const {from, to} = spanOf(view, part);
    const span = side === 'before' ? {from: Math.max(0, from - FINDINGS_PAGE), to} : {from, to: to + FINDINGS_PAGE};
    return {...view, spans: {...view.spans, [part.code]: span}};
};

/**
 * Stand on a finding: its part is open, and shows the page that holds it unless it shows it already. Nothing before that page is
 * asked for: from the first finding, going back reaches the last.
 *
 * @param {object} view How the list stands.
 * @param {Array} parts The parts.
 * @param {number} at The finding.
 * @returns {object} How it stands after.
 */
export const standOn = (view: CheckView, parts: FindingPart[], at: number): CheckView => {
    const part = parts.find(({start, count}) => at >= start && at < start + count);
    if (!part) {
        return view;
    }
    const open = openParts(view, parts);
    const span = spanOf(view, part);
    const inpart = at - part.start;
    const from = Math.floor(inpart / FINDINGS_PAGE) * FINDINGS_PAGE;
    return {
        open: open.includes(part.code) ? view.open : [...open, part.code],
        spans: {...view.spans, [part.code]: inpart >= span.from && inpart < span.to ? span : {from, to: from + FINDINGS_PAGE}},
        place: {at, on: true},
    };
};

/** The findings of one branch among those a part shows. */
export type FindingGroup = {branchid: number, total: number, rows: {check: InsightCheck, at: number}[]};

/**
 * What a part shows, by first-level branch. A branch says how many it has of the kind, whatever is shown of it.
 *
 * @param {Array} findings The findings, in the list's order.
 * @param {object} part The part.
 * @param {object} span What it shows.
 * @returns {Array} The branches.
 */
export const shownBranches = (findings: InsightCheck[], part: FindingPart, span: Span): FindingGroup[] => {
    const groups: FindingGroup[] = [];
    findings.slice(part.start + span.from, part.start + span.to).forEach((check, index) => {
        let group = groups.at(-1);
        if (group?.branchid !== check.branchid) {
            group = {branchid: check.branchid, total: part.branches.get(check.branchid) ?? 0, rows: []};
            groups.push(group);
        }
        group.rows.push({check, at: part.start + span.from + index});
    });
    return groups;
};

/**
 * The codes the checker looked for and found nowhere, in the list's order.
 *
 * @param {Array} checks The findings.
 * @param {boolean} usagechecked Whether unused competencies were looked for (exact counts only).
 * @returns {Array} The codes.
 */
export const absentCodes = (checks: InsightCheck[], usagechecked: boolean): CheckCode[] => {
    const present = new Set(checks.map((check) => check.code));
    return CHECK_CODES.filter((code) => !present.has(code) && (code !== 'unused' || usagechecked));
};

/**
 * The finding F8 (forward) or Shift+F8 moves to, wrapping at both ends: from none, the first or the last; from where one was
 * mended, the one that took its place or the one before.
 *
 * @param {number} count How many findings there are.
 * @param {object|null} place Where the walk stands, or null.
 * @param {boolean} forward Forward when true.
 * @returns {number|null} The finding's index, or null when there is none.
 */
export const stepFinding = (count: number, place: Place | null, forward: boolean): number | null => {
    if (count <= 0) {
        return null;
    }
    if (place === null) {
        return forward ? 0 : count - 1;
    }
    return (place.at + (forward ? Number(place.on) : -1) + count) % count;
};

/**
 * What a finding is known by from one answer to the next: a competency has one of a kind at the most.
 *
 * @param {object} check The finding.
 * @returns {string} The key.
 */
const keyOf = ({code, competencyid}: InsightCheck): string => `${code} ${competencyid}`;

/**
 * Where the walk stands once the findings are read again: on the same finding, wherever it is now; when that one is gone, before
 * the first that followed it and is still there. Nothing is chosen in its place.
 *
 * @param {Array} before The findings it stood among, in the list's order.
 * @param {Array} after The findings now, in that order.
 * @param {object|null} place Where it stood.
 * @returns {object|null} Where it stands, null for nowhere.
 */
export const resume = (before: InsightCheck[], after: InsightCheck[], place: Place | null): Place | null => {
    if (place === null || after.length === 0) {
        return null;
    }
    const now = new Map(after.map((check, index) => [keyOf(check), index]));
    const same = place.on && before[place.at] ? now.get(keyOf(before[place.at])) : undefined;
    if (same !== undefined) {
        return {at: same, on: true};
    }
    const next = before.slice(place.at).find((check) => now.has(keyOf(check)));
    if (next) {
        return {at: now.get(keyOf(next)) ?? 0, on: false};
    }
    const last = before.slice(0, place.at).reverse().find((check) => now.has(keyOf(check)));
    return {at: last ? (now.get(keyOf(last)) ?? 0) + 1 : 0, on: false};
};

/**
 * The action that fixes a kind of finding, for a viewer who manages the framework's competencies; none for a reader and for a
 * code the client does not know.
 *
 * @param {string} code The kind.
 * @param {boolean} canmanage Whether the viewer manages competencies in the framework's context.
 * @returns {string|null} The action.
 */
export const fixFor = (code: string, canmanage: boolean): ActionId | null => (canmanage && isKnownCode(code) ? FIXES[code] : null);

/**
 * A code's title.
 *
 * @param {object} labels The labels.
 * @param {string} code The code.
 * @returns {string} The title, or the code itself when the client does not know it.
 */
export const codeTitle = (labels: Labels, code: string): string => (isKnownCode(code) ? labels[TITLES[code]] || code : code);

/**
 * What a kind of finding means.
 *
 * @param {object} labels The labels.
 * @param {string} code The kind.
 * @returns {string} The sentence; '' for a code the client does not know.
 */
export const codeMeaning = (labels: Labels, code: string): string => (isKnownCode(code) ? labels[MEANINGS[code]] ?? '' : '');

/** What a finding says beside its competency's name, and whether it is a number to be read left to right. */
export type FindingFact = {words: string, number: boolean};

/**
 * The facts of a finding's own: the ratio of its two colours, the points a rule has of those it asks for, the required
 * competencies that are gone. What does not stop the rule is not told.
 *
 * @param {object} labels The labels.
 * @param {object} check The finding.
 * @returns {Array} The facts, none for a kind that says it all.
 */
export const findingFacts = (labels: Labels, check: InsightCheck): FindingFact[] => {
    const values: Record<string, string> = Object.fromEntries(check.params.map(({name, value}) => [name, value]));
    if (check.code === 'colour_contrast' && values.ratio) {
        return [{words: `${values.ratio.replace('.', labels['core_langconfig:decsep'] ?? '.')}:1`, number: true}];
    }
    if (check.code !== 'rule_cannot_fire') {
        return [];
    }
    const facts: FindingFact[] = [];
    if (Number(values.available) < Number(values.required)) {
        facts.push({words: fillObject(labels.hubv2_check_points, values), number: false});
    }
    if (Number(values.missing) > 0) {
        facts.push({number: false, words: values.missing === '1' ? labels.hubv2_check_missing
            : fill(labels.hubv2_check_missing_many, values.missing)});
    }
    return facts;
};

/**
 * How many findings each competency carries, 0 for the framework.
 *
 * @param {Array} checks The findings.
 * @returns {Map} Counts by competency.
 */
export const findingCounts = (checks: InsightCheck[]): Map<number, number> => {
    const counts = new Map<number, number>();
    checks.forEach((check) => counts.set(check.competencyid, (counts.get(check.competencyid) ?? 0) + 1));
    return counts;
};
