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
 * The lenses: one question at a time over the same tree (Usage, Rules, Relations), each answered from the
 * framework's insights (insights.ts) in three forms that say the same thing.
 *
 * On the map a card takes a mark that differs in shape or pattern, never in hue alone (a dashed edge, an icon,
 * a line of words under the name); in the outline a row takes a quiet counter or a small mark at its end; and
 * the legend has the counts and the panel lists the competencies. Every mark's words are in the
 * card's and the row's accessible name too (I26: a lens never speaks by colour alone).
 *
 * Usage: a competency's own use by the measure chosen, never its children's sum, in four buckets (0; 1 to 2;
 * 3 to 5; 6 or more) under exact counts, or used and unused under presence counts. Rules: each rule on its
 * parent, the points it asks against those its children give, the children it counts with their points and
 * "required", and whether it can ever fire. Relations: every related pair of the framework, whose lines are
 * relationlines.ts's; one with a single end drawn is counted on that end's card.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lenses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {usageOf} from './insights';
import type {Drawn} from './mapview';
import type {InsightsIndex, Lens, Measure} from './insights';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import {visibleItems} from './tree';
import type {Tree, VisibleItem} from './tree';
import type {InsightRule, UsageLevel} from './types';

/** A bucket of the usage lens: unused, the three steps of exact counts, or used under presence counts. */
export type Bucket = 'unused' | 'low' | 'mid' | 'high' | 'used';

/** The buckets the legend lists under exact counts, in order. */
export const EXACT_BUCKETS: Bucket[] = ['unused', 'low', 'mid', 'high'];

/** The buckets the legend lists under presence counts. */
export const PRESENCE_BUCKETS: Bucket[] = ['unused', 'used'];

/** The card's class of each bucket, written whole for the stylesheet's test. */
export const BUCKET_CLASSES: Record<Bucket, string> = {
    unused: 'local-dimensions-hubv2-lens-unused',
    low: 'local-dimensions-hubv2-lens-low',
    mid: 'local-dimensions-hubv2-lens-mid',
    high: 'local-dimensions-hubv2-lens-high',
    used: 'local-dimensions-hubv2-lens-used',
};

/** The strip of each bucket. The three steps are told apart by it; under presence counts there is one, whole. */
export const BUCKET_REACH: Record<Bucket, Reach> = {unused: 0, low: 1, mid: 2, high: 3, used: 3};

/** The legend's words for each bucket. */
export const BUCKET_LABELS: Record<Bucket, string> = {
    unused: 'hubv2_lens_bucket_unused',
    low: 'hubv2_lens_bucket_low',
    mid: 'hubv2_lens_bucket_mid',
    high: 'hubv2_lens_bucket_high',
    used: 'hubv2_lens_bucket_used',
};

/** The count's words for each measure, `<key>_one` for exactly 1 (strings.fillCount). */
export const COUNT_KEYS: Record<Measure, string> = {
    courses: 'hubv2_lens_count_courses',
    modules: 'hubv2_lens_count_modules',
    templates: 'hubv2_lens_count_templates',
    plans: 'hubv2_lens_count_plans',
};

/** Each measure's label in the menu. */
export const MEASURE_LABELS: Record<Measure, string> = {
    courses: 'hubv2_lens_measure_courses',
    modules: 'hubv2_lens_measure_modules',
    templates: 'hubv2_lens_measure_templates',
    plans: 'hubv2_lens_measure_plans',
};

/** Each lens's label in the menu. */
export const LENS_LABELS: Record<Lens, string> = {
    none: 'hubv2_lens_none',
    usage: 'hubv2_lens_usage',
    rules: 'hubv2_lens_rules',
    relations: 'hubv2_lens_relations',
};

/** The classes of the other lenses' marks on a card, written whole. */
export const MARK_CLASSES = {
    ruled: 'local-dimensions-hubv2-lens-ruled',
    cannotfire: 'local-dimensions-hubv2-lens-cannotfire',
    counted: 'local-dimensions-hubv2-lens-counted',
    related: 'local-dimensions-hubv2-lens-related',
    quiet: 'local-dimensions-hubv2-lens-quiet',
    done: 'local-dimensions-hubv2-lens-done',
    stops: 'local-dimensions-hubv2-lens-stops',
} as const;

/**
 * The strip of each of these: whole for what the lens is about, none for what it only touches. What is done or stops in a
 * simulation has its sign at any zoom, and needs none.
 */
export const MARK_REACH: Record<keyof typeof MARK_CLASSES, Reach> = {ruled: 3, cannotfire: 3, counted: 0, related: 3, quiet: 0,
    done: 0, stops: 0};

/**
 * A count's bucket: unused at 0; under exact counts 1 to 2, 3 to 5, 6 or more; under presence counts, used.
 *
 * @param {number} count The count.
 * @param {string} level The usage level of the answer.
 * @returns {string} The bucket.
 */
export const usageBucket = (count: number, level: UsageLevel): Bucket => {
    if (count <= 0) {
        return 'unused';
    }
    if (level !== 'exact') {
        return 'used';
    }
    if (count <= 2) {
        return 'low';
    }
    return count <= 5 ? 'mid' : 'high';
};

/** One line of a legend: its bucket and how many competencies are in it. */
export type LegendLine = {bucket: Bucket, count: number};

/**
 * The usage legend: how many of the framework's competencies fall in each bucket of a measure. A competency the
 * answer does not list has no use at all, so the unused count is the framework's total less the listed ones the
 * measure finds in use.
 *
 * @param {object} index The insights.
 * @param {string} measure The measure.
 * @returns {Array} The lines, in the legend's order; empty when usage is not shown to the viewer.
 */
export const usageLegend = (index: InsightsIndex, measure: Measure): LegendLine[] => {
    const level = index.answer.usagelevel;
    if (level === 'none') {
        return [];
    }
    const buckets = level === 'exact' ? EXACT_BUCKETS : PRESENCE_BUCKETS;
    const counts = new Map<Bucket, number>(buckets.map((bucket) => [bucket, 0]));
    let used = 0;
    index.answer.usage.forEach((row) => {
        const bucket = usageBucket(row[measure], level);
        if (bucket !== 'unused') {
            used++;
            counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
        }
    });
    counts.set('unused', Math.max(0, index.answer.summary.competencies - used));
    return buckets.map((bucket) => ({bucket, count: counts.get(bucket) ?? 0}));
};

/**
 * The competencies a measure finds unused that the workspace can name: those the answer lists with a 0 for the
 * measure, those the checker found unused of every kind (exact counts only), and, since the answer lists no
 * competency without any use, those the tree has loaded and the answer does not list. Complete when they are as
 * many as the legend's unused count.
 *
 * @param {object} index The insights.
 * @param {string} measure The measure.
 * @param {Array} loaded The competencies the tree has loaded, in its order.
 * @returns {object} The ids, ascending, and whether they are all of them.
 */
export const unusedIds = (index: InsightsIndex, measure: Measure, loaded: number[]): {ids: number[], complete: boolean} => {
    const ids = new Set<number>();
    index.answer.usage.forEach((row) => {
        if (row[measure] <= 0) {
            ids.add(row.competencyid);
        }
    });
    index.answer.checks.forEach((check) => {
        if (check.code === 'unused' && check.competencyid > 0) {
            ids.add(check.competencyid);
        }
    });
    loaded.forEach((id) => {
        if (!index.usage.has(id)) {
            ids.add(id);
        }
    });
    const total = usageLegend(index, measure).find((line) => line.bucket === 'unused')?.count ?? 0;
    return {ids: [...ids].sort((a, b) => a - b), complete: ids.size >= total};
};

/**
 * A rule's card line: "6 of 8 points" for a points rule, its label otherwise.
 *
 * @param {object} labels The labels.
 * @param {object} rule The rule.
 * @returns {string} The line.
 */
export const ruleLine = (labels: Labels, rule: InsightRule): string => (rule.type === 'points'
    ? fillObject(labels.hubv2_lens_rule_points, {required: String(rule.required), available: String(rule.available)})
    : rule.label);

/**
 * What a child gives in its parent's points rule: "3 points", with "required" when the rule requires it.
 *
 * @param {object} labels The labels.
 * @param {object} entry The child's entry in the rule.
 * @returns {string} The words.
 */
export const childLine = (labels: Labels, entry: {points: number, required: boolean}): string => {
    const parts = [fillCount(labels, 'hubv2_lens_rule_childpoints', entry.points)];
    if (entry.required) {
        parts.push(labels.hubv2_lens_rule_required);
    }
    return parts.join(' · ');
};

/**
 * The rules in the order a list tells them: those that can never fire first, each part as it came.
 *
 * @param {Array} rules The rules.
 * @returns {Array} The rules.
 */
export const rulesInOrder = (rules: InsightRule[]): InsightRule[] =>
    [...rules.filter((rule) => !rule.canfire), ...rules.filter((rule) => rule.canfire)];

/**
 * Whether a parent's rule counts a child, so their edge is drawn in the rule's style: a points rule counts the
 * children it lists with points or as required; any other rule counts every child.
 *
 * @param {object} index The insights.
 * @param {number} parent The parent.
 * @param {number} child The child.
 * @returns {boolean} Whether it does.
 */
export const countsChild = (index: InsightsIndex, parent: number, child: number): boolean => {
    const rule = index.rules.get(parent);
    if (!rule) {
        return false;
    }
    if (rule.type !== 'points') {
        return true;
    }
    return rule.children.some((entry) => entry.id === child && (entry.points > 0 || entry.required));
};

/** The rules legend: rules that can fire, rules that cannot, and competencies with none. */
export type RulesLegend = {fire: number, cannotfire: number, without: number};

/**
 * The rules legend's counts.
 *
 * @param {object} index The insights.
 * @returns {object} The counts.
 */
export const rulesLegend = (index: InsightsIndex): RulesLegend => {
    const cannotfire = index.answer.rules.filter((rule) => !rule.canfire).length;
    return {
        fire: index.answer.rules.length - cannotfire,
        cannotfire,
        without: Math.max(0, index.answer.summary.competencies - index.answer.rules.length),
    };
};

/**
 * How many of a drawn competency's relations are with one that is not drawn. The map leads their lines to the nearest card, which
 * says where they go and not how many they are.
 *
 * @param {Array} pairs The structure's pairs, each once.
 * @param {Set} drawn The competencies drawn.
 * @returns {Map} The counts, by the drawn competency.
 */
export const relatedElsewhere = (pairs: {a: number, b: number}[], drawn: Set<number>): Map<number, number> => {
    const elsewhere = new Map<number, number>();
    pairs.filter(({a, b}) => drawn.has(a) !== drawn.has(b)).forEach(({a, b}) => {
        const end = drawn.has(a) ? a : b;
        elsewhere.set(end, (elsewhere.get(end) ?? 0) + 1);
    });
    return elsewhere;
};

/**
 * Whether any of the relations whose lines are drawn is with one that is not drawn: its line leads elsewhere.
 *
 * @param {object|null} index The insights, null while the lens is not the relations'.
 * @param {Set} drawn The competencies drawn.
 * @param {string} way How the map is drawn: a board has those of the current one alone, and a network none that leads elsewhere.
 * @param {number|null} current The current one, null for the structure.
 * @param {Function} within Whether a competency is in what the map shows, where that is one branch alone: one that leads out of it
 *     has no line.
 * @returns {boolean} Whether one is.
 */
export const leadsAway = (index: InsightsIndex | null, drawn: Set<number>, way: Drawn = 'columns', current: number | null = null,
    within: (id: number) => boolean = () => true): boolean => index !== null && way !== 'network'
    && index.pairs.some((pair) => pair.every(within)
        && (way !== 'board' || pair.some((id) => id === current))
        && pair.some((id) => !drawn.has(id)));

/** The relations legend: competencies with a relation and without. */
export type RelationsLegend = {related: number, unrelated: number};

/**
 * The relations legend's counts.
 *
 * @param {object} index The insights.
 * @returns {object} The counts.
 */
export const relationsLegend = (index: InsightsIndex): RelationsLegend => {
    const related = [...index.relations.values()].filter((count) => count > 0).length;
    return {related, unrelated: Math.max(0, index.answer.summary.competencies - related)};
};

/**
 * The competencies a pane draws, as a set.
 *
 * @param {object} tree The tree.
 * @param {Array} items What the pane draws; what the tree has open when not said.
 * @returns {Set} Their ids.
 */
export const drawnSet = (tree: Tree, items: VisibleItem[] = visibleItems(tree)): Set<number> =>
    new Set(items.flatMap((item) => (item.kind === 'competency' ? [item.id] : [])));

/**
 * How long the strip along a card's foot is that tells a look from far away, where no word is read and a ground alone would have
 * to: nothing, a third of the card, two thirds, or all of it.
 */
export type Reach = 0 | 1 | 2 | 3;

/**
 * What an item is in a simulation (simmarks.ts), as a sign that is told by its shape: the person marked it; its rule completed it;
 * the chain stops there; its rule has enough points and lacks a required child; or none of these.
 */
export type SimSign = 'marked' | 'byrule' | 'stops' | 'lacks' | 'open';

/** What a lens puts on one competency's card and row. */
export type ItemMark = {
    // The card's class, written whole; '' for none.
    className: string,
    // The card's line under the name, in place of its ID number and marks (cardline.ts), as short as it can be said; '' for none.
    line: string,
    // The same line with nothing left out, for who points at it.
    full: string,
    // The words in the card's accessible name and the row's description.
    said: string,
    // The row's quiet meta: short text, an icon, or the dashed mark of an unused competency. And, in a simulation, its sign, and
    // what stays beside that whatever gives way: the numbers of its rule.
    meta: {text: string, icon: string, dashed: boolean, sign?: SimSign, kept?: string} | null,
    // The icon before the card's line, the mark's shape; '' for none.
    icon: string,
    // The strip that says it from far away.
    reach: Reach,
    // Whether it is of a competency with a rule, in a simulation, where its class tells what came of it.
    ruled?: boolean,
};

/** What the marks are computed from besides the lens and the competency. */
export type MarkContext = {
    labels: Labels,
    index: InsightsIndex,
    measure: Measure,
    // Related competencies not drawn, by drawn competency (relatedElsewhere).
    elsewhere: Map<number, number>,
    // A competency's name: the parent a child's points belong to is named.
    nameOf: (id: number) => string,
    // A competency's parent in the tree, null for a top-level one.
    parentOf: (id: number) => number | null,
};

/**
 * Whether a mark is the rules lens's on a competency that has a rule. Its words leave out the rule's label, which the row
 * then says though the display options leave the rule out.
 *
 * @param {object|null} mark The mark.
 * @returns {boolean} Whether it is.
 */
export const marksRule = (mark: ItemMark | null): boolean =>
    mark !== null && (mark.ruled === true || mark.className === MARK_CLASSES.ruled || mark.className === MARK_CLASSES.cannotfire);

/**
 * What an outline row draws of a lens's mark: the part that always stays (an icon and its number, or the shortest words of a
 * mark without an icon), and the words that go when the name needs their room.
 *
 * @param {object|null} meta The row's share of the mark.
 * @returns {object} The two.
 */
export const rowMark = (meta: ItemMark['meta']): {kept: string, words: string} => {
    const text = meta?.text ?? '';
    if (meta?.kept !== undefined) {
        return {kept: meta.kept, words: text};
    }
    if ((/^\d*$/).test(text)) {
        return {kept: text, words: ''};
    }
    const [first, ...rest] = text.split(' · ');
    return meta?.icon ? {kept: '', words: text} : {kept: first, words: rest.join(' · ')};
};

/** A quiet mark: the card drawn quieter, no line, no words. */
const QUIET: ItemMark = {className: MARK_CLASSES.quiet, line: '', full: '', said: '', meta: null, icon: '',
    reach: MARK_REACH.quiet};

/**
 * The usage lens's mark on a competency.
 *
 * @param {number} id The competency.
 * @param {object} context What the marks read.
 * @returns {object} The mark.
 */
const usageMark = (id: number, context: MarkContext): ItemMark | null => {
    const {labels, index, measure} = context;
    const level = index.answer.usagelevel;
    if (level === 'none') {
        return null;
    }
    const count = usageOf(index, id, measure);
    const bucket = usageBucket(count, level);
    if (bucket === 'unused') {
        return {className: BUCKET_CLASSES.unused, line: labels.hubv2_lens_bucket_unused,
            full: labels.hubv2_lens_bucket_unused, said: labels.hubv2_lens_unused_said,
            meta: {text: '', icon: '', dashed: true}, icon: '', reach: BUCKET_REACH.unused};
    }
    if (bucket === 'used') {
        return {className: BUCKET_CLASSES.used, line: labels.hubv2_lens_bucket_used,
            full: labels.hubv2_lens_bucket_used, said: labels.hubv2_lens_used_said, meta: null, icon: '',
            reach: BUCKET_REACH.used};
    }
    const words = fillCount(labels, COUNT_KEYS[measure], count);
    return {className: BUCKET_CLASSES[bucket], line: words, full: words, said: words,
        meta: {text: String(count), icon: '', dashed: false}, icon: '', reach: BUCKET_REACH[bucket]};
};

/** A line of a card in its two lengths: as short as it can be said, and with nothing left out. */
export type LineWords = {line: string[], full: string[]};

/**
 * What a competency's own rule asks, for its card: the points, or "All children" for the rule of all of them; any other rule by
 * its label. A rule that can never fire says so first, since the end of the line is what gets cut.
 *
 * @param {object} labels The labels.
 * @param {object} rule The rule.
 * @returns {object} The words.
 */
const ownWords = (labels: Labels, rule: InsightRule): LineWords => {
    const whole = ruleLine(labels, rule);
    const never = rule.canfire ? [] : [labels.hubv2_lens_rule_cannotfire];
    return {line: [...never, rule.type === 'all' ? labels.hubv2_lens_rule_all : whole], full: [...never, whole]};
};

/**
 * What a competency gives its parent's rule, for its card. One with a rule of its own says it shorter: the points it gives, and
 * nothing under a rule of all children, which its edge and the line that leads to it show.
 *
 * @param {object} labels The labels.
 * @param {object|undefined} entry Its entry in a points rule, absent under any other rule.
 * @param {boolean} short Whether it has a rule of its own.
 * @returns {object} The words.
 */
export const givenWords = (labels: Labels, entry: {points: number, required: boolean} | undefined, short: boolean): LineWords => {
    if (!entry) {
        return {line: short ? [] : [labels.hubv2_lens_rule_counted], full: [labels.hubv2_lens_rule_counted]};
    }
    const whole = childLine(labels, entry);
    if (!short) {
        return {line: [whole], full: [whole]};
    }
    return {line: [entry.points > 0 ? fill(labels.hubv2_lens_rule_gives, String(entry.points)) : labels.hubv2_lens_rule_required],
        full: [whole]};
};

/**
 * The card's class, icon, strip and row meta under a competency's own rule.
 *
 * @param {object} labels The labels.
 * @param {object} rule The rule.
 * @returns {object} The four.
 */
const ownMark = (labels: Labels, rule: InsightRule): Pick<ItemMark, 'className' | 'icon' | 'meta' | 'reach'> => {
    const icon = rule.canfire ? 'fa-diagram-project' : 'fa-triangle-exclamation';
    return {
        className: rule.canfire ? MARK_CLASSES.ruled : MARK_CLASSES.cannotfire,
        reach: rule.canfire ? MARK_REACH.ruled : MARK_REACH.cannotfire,
        icon,
        meta: {text: rule.type === 'points' ? ruleLine(labels, rule) : '', icon, dashed: false},
    };
};

/**
 * What a competency's own rule adds to its accessible name, which already says the rule's label: the points, and that the rule
 * can never fire.
 *
 * @param {object} labels The labels.
 * @param {object} rule The rule.
 * @returns {Array} The words.
 */
const ownSaid = (labels: Labels, rule: InsightRule): string[] => [
    ...(rule.type === 'points' ? [ruleLine(labels, rule)] : []),
    ...(rule.canfire ? [] : [labels.hubv2_lens_rule_cannotfire]),
];

/**
 * The rules lens's mark on a competency: its own rule, that its parent's rule counts it and with how much, both, or quiet.
 *
 * @param {number} id The competency.
 * @param {object} context What the marks read.
 * @returns {object} The mark.
 */
const rulesMark = (id: number, context: MarkContext): ItemMark => {
    const {labels, index, nameOf, parentOf} = context;
    const rule = index.rules.get(id);
    const entry = index.ruled.get(id);
    const parent = parentOf(id);
    const counts = parent !== null && countsChild(index, parent, id);
    if (!rule && !entry && !counts) {
        return QUIET;
    }
    const words: LineWords[] = rule ? [ownWords(labels, rule)] : [];
    const said = rule ? ownSaid(labels, rule) : [];
    if (counts || (entry && !rule)) {
        // A child that a points rule lists with no points says so, on a quiet card.
        words.push(givenWords(labels, entry, !!rule));
    }
    if (entry) {
        said.push(fillObject(labels.hubv2_lens_rule_childsaid, {points: childLine(labels, entry), name: nameOf(entry.parent)}));
    } else if (counts) {
        said.push(fill(labels.hubv2_lens_rule_countedsaid, nameOf(parent)));
    }
    const look = rule ? ownMark(labels, rule) : {
        className: counts ? MARK_CLASSES.counted : MARK_CLASSES.quiet,
        reach: counts ? MARK_REACH.counted : MARK_REACH.quiet,
        icon: '',
        meta: entry ? {text: childLine(labels, entry), icon: '', dashed: false} : null,
    };
    return {
        ...look,
        line: words.flatMap((part) => part.line).join(' · '),
        full: words.flatMap((part) => part.full).join(' · '),
        said: said.join(', '),
    };
};

/**
 * The relations lens's mark on a competency: how many it is related to, and how many of those are not drawn.
 *
 * @param {number} id The competency.
 * @param {object} context What the marks read.
 * @returns {object} The mark.
 */
const relationsMark = (id: number, context: MarkContext): ItemMark => {
    const {labels, index, elsewhere} = context;
    const count = index.relations.get(id) ?? 0;
    if (count <= 0) {
        return QUIET;
    }
    const away = elsewhere.get(id) ?? 0;
    const words = fillCount(labels, 'hubv2_outline_related', count);
    const said = [words];
    if (away > 0) {
        said.push(fillCount(labels, 'hubv2_lens_elsewhere_said', away));
    }
    const line = away > 0 ? fillObject(labels.hubv2_lens_offmap, {away: String(away), total: String(count)}) : words;
    return {className: MARK_CLASSES.related, line, full: said.join(', '), said: said.join(', '),
        meta: {text: String(count), icon: 'fa-share-nodes', dashed: false}, icon: 'fa-share-nodes', reach: MARK_REACH.related};
};

/**
 * What a lens puts on one competency, or null for none (no lens, or usage the viewer is not told).
 *
 * @param {string} lens The lens.
 * @param {number} id The competency.
 * @param {object} context What the marks read.
 * @returns {object|null} The mark.
 */
export const itemMark = (lens: Lens, id: number, context: MarkContext): ItemMark | null => {
    switch (lens) {
        case 'usage':
            return usageMark(id, context);
        case 'rules':
            return rulesMark(id, context);
        case 'relations':
            return relationsMark(id, context);
        default:
            return null;
    }
};

/**
 * Every drawn competency's mark under a lens.
 *
 * @param {string} lens The lens.
 * @param {Array} ids The competencies drawn.
 * @param {object} context What the marks read.
 * @returns {Map} The marks by competency; empty without a lens.
 */
export const lensMarks = (lens: Lens, ids: number[], context: MarkContext): Map<number, ItemMark> => {
    const marks = new Map<number, ItemMark>();
    if (lens === 'none') {
        return marks;
    }
    ids.forEach((id) => {
        const mark = itemMark(lens, id, context);
        if (mark) {
            marks.set(id, mark);
        }
    });
    return marks;
};

/**
 * The usage lens's sentence on what the viewer is told: why there is no usage, or that only presence is shown.
 *
 * @param {object} labels The labels.
 * @param {string} level The usage level.
 * @returns {string} The sentence; '' under exact counts.
 */
export const usageNotice = (labels: Labels, level: UsageLevel): string => {
    if (level === 'none') {
        return labels.hubv2_lens_usage_none;
    }
    return level === 'presence' ? labels.hubv2_lens_usage_presence : '';
};

/**
 * A pair's words, for a list item's name: "A and B".
 *
 * @param {object} labels The labels.
 * @param {string} a One end's name.
 * @param {string} b The other's.
 * @returns {string} The words.
 */
export const pairWords = (labels: Labels, a: string, b: string): string => fillObject(labels.hubv2_lens_pair, {a, b});

/**
 * The words a lens's mark and the checker's findings add to an outline row's description, in that order.
 *
 * @param {object|null} mark The lens's mark on the row's competency.
 * @param {number} findings Its findings while the checker is open, 0 otherwise.
 * @param {Function} findingwords A count of findings in words.
 * @returns {Array} The words, none empty.
 */
export const markWords = (mark: ItemMark | null, findings: number, findingwords: (count: number) => string): string[] =>
    [mark ? mark.said : '', findings > 0 ? findingwords(findings) : ''].filter((part) => part !== '');
