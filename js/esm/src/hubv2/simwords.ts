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
 * What a simulation says, for every place that says something of it: the sentence that is drawn (SimCapsule.tsx) and the one that
 * is heard, which is also the drawn one's tooltip; the line of a card and the end of a row (simmarks.ts); and what the list
 * (SimList.tsx) and the panel (SimPanel.tsx) say of one rule.
 *
 * What is drawn has the result first, where a chain ends or what it completes, and its names are parts of their own, which the
 * place cuts each by itself: nothing else of a sentence is ever what is cut first. They stand out by their weight there and have no
 * quotes, one of which would go with what is cut; what is heard and the tooltip have them (plain()). Its sentences are
 * apart too, for a place that drops the second before it cuts a name of the first; and where there is not the room for one there
 * is the result alone, with its name last (briefOf()). What is heard goes up the whole chain, a
 * sentence for each parent. Both are made of the same sentences, so they cannot contradict each other.
 *
 * Nothing it says of a parent calls the chain ended by its state alone: whoever is marked goes on, whatever their rule does
 * (Standing.stops).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Mark} from './simmode';
import type {Simulation, Standing, State, Step} from './simulation';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';

/**
 * A part of a sentence: words, or a name, which is what may be cut. The quotes round a name are told apart from it, for a text that
 * has nothing else to set it off; and so is what stands before one that is dropped whole where there is no room for it.
 */
export type Part = {text: string, name: boolean, quotes?: [string, string], before?: string};

/** A sentence, or several, in parts. */
export type Words = Part[];

/** What a competency is called, '' while nobody told. */
type NameOf = (id: number) => string;

/** A placeholder of a string, with the quotes that stand right round it. */
const HOLDER = /([“„«"]?)\{\$a->(\w+)\}([”“»"]?)/;

/**
 * A name, as a part.
 *
 * @param {string} text The name.
 * @returns {Array} The part.
 */
const named = (text: string): Words => [{text, name: true}];

/**
 * A string with its placeholders filled by words, which keep their own parts. The quotes round a name are of its part.
 *
 * @param {string} template The string.
 * @param {object} values What fills each placeholder.
 * @returns {Array} The parts.
 */
const compose = (template: string, values: Record<string, Words | string>): Words =>
    template.split(HOLDER).flatMap((piece, at, all): Words => {
        if (at % 4 === 0) {
            return [{text: piece, name: false}];
        }
        if (at % 4 !== 2) {
            return [];
        }
        const [value, open, close] = [values[piece] ?? '', all[at - 1], all[at + 1]];
        if (typeof value !== 'string' && value.length === 1 && value[0].name) {
            return [{...value[0], quotes: [open, close]}];
        }
        const words = typeof value === 'string' ? [{text: value, name: false}] : value;
        return [{text: open, name: false}, ...words, {text: close, name: false}];
    }).filter(({text}) => text !== '');

/**
 * The sentences that are said.
 *
 * @param {Array} sentences The sentences; null for one that is not.
 * @returns {Array} Them.
 */
const saidOf = (sentences: (Words | null)[]): Words[] => sentences.filter((words): words is Words => words !== null);

/**
 * Sentences one after another.
 *
 * @param {Array} sentences The sentences; null for one that is not said.
 * @returns {Array} The parts.
 */
const inTurn = (sentences: (Words | null)[]): Words => saidOf(sentences)
    .flatMap((words, at) => (at === 0 ? words : [{text: ' ', name: false}, ...words]));

/**
 * The words, as one text, each name in its quotes.
 *
 * @param {Array} words The words.
 * @returns {string} The text.
 */
export const plain = (words: Words): string => words
    .map(({text, quotes: [open, close] = ['', ''], before = ''}) => `${before}${open}${text}${close}`).join('');

/**
 * Sentences, as one text.
 *
 * @param {Array} sentences The sentences.
 * @returns {string} The text.
 */
export const plainAll = (sentences: Words[]): string => plain(inTurn(sentences));

/** The string of how far a rule is, by what it counts. */
const COUNTS: Record<Standing['of'], string> = {children: 'hubv2_sim_children', points: 'hubv2_sim_points'};

/**
 * How far a rule is: "2 of 3 children", "3 of 5 points".
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @returns {string} The words.
 */
export const countOf = (labels: Labels, {of, have, need}: Pick<Standing, 'of' | 'have' | 'need'>): string => {
    const key = need === 1 ? `${COUNTS[of]}_one` : COUNTS[of];
    return plain(compose(labels[key], {have: String(have), need: String(need)}));
};

/**
 * Whether a rule waits for more children or points, and not for a required child alone.
 *
 * @param {object} standing The standing.
 * @returns {boolean} Whether it does.
 */
const isWaiting = (standing: Standing): boolean => standing.state === 'waits' && !isLacking(standing);

/**
 * Whether a rule has enough points and lacks a required child.
 *
 * @param {object} standing The standing.
 * @returns {boolean} Whether it does.
 */
export const isLacking = ({state, have, need, missing}: Standing): boolean =>
    state === 'waits' && missing.length > 0 && have >= need;

/**
 * What a rule that has enough points still lacks: a required child, by its name where there is one and somebody told it.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array|null} The words, null where no required child is what it waits for.
 */
const lacks = (labels: Labels, standing: Standing, nameOf: NameOf): Words | null => {
    const {missing} = standing;
    if (!isLacking(standing)) {
        return null;
    }
    const name = missing.length === 1 ? nameOf(missing[0]) : '';
    return name === '' ? [{text: fillCount(labels, 'hubv2_sim_missing', missing.length), name: false}]
        : compose(labels.hubv2_sim_missingone, {name: named(name)});
};

/** What a rule does, after "its rule": the string of each state. One that waits has words of its own (doesOf()). */
const DOES: Record<Exclude<State, 'waits' | 'unjudged'>, string> = {
    completes: 'hubv2_sim_does_complete', weak: 'hubv2_sim_does_weak', review: 'hubv2_sim_does_review',
    evidence: 'hubv2_sim_does_evidence', nothing: 'hubv2_sim_does_nothing', never: 'hubv2_sim_does_never',
};

/** The same of one that cannot be told of, by what is not known. */
const UNKNOWN: Record<NonNullable<Standing['unknown']>, string> = {
    rule: 'hubv2_sim_unknown_rule', children: 'hubv2_sim_unknown_children', scale: 'hubv2_sim_unknown_scale',
};

/**
 * What is not known of a rule, and what is known all the same: one of another plugin that is not set to complete does not complete,
 * met or not.
 *
 * @param {object} standing The standing.
 * @returns {string} The string.
 */
const unknownOf = ({unknown, outcome}: Standing): string => (unknown === 'rule' && outcome !== 'complete' ? 'hubv2_sim_unknown_met'
    : UNKNOWN[unknown ?? 'rule']);

/** The states whose rule was met, or can never be: how far it is stands after what it does. */
const COUNTED: State[] = ['completes', 'weak', 'review', 'evidence', 'never'];

/**
 * What a competency's rule does, as the end of a sentence that begins with the rule.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array} The words.
 */
export const doesOf = (labels: Labels, standing: Standing, nameOf: NameOf): Words => {
    const {state, value} = standing;
    const count = countOf(labels, standing);
    if (state === 'waits') {
        const lacking = lacks(labels, standing, nameOf);
        return compose(labels.hubv2_sim_does_wait, {count: lacking ? [{text: count, name: false}, ...lacking] : count});
    }
    if (state === 'unjudged') {
        return [{text: labels[unknownOf(standing)], name: false}];
    }
    const does = compose(labels[DOES[state]], {value: named(value)});
    return COUNTED.includes(state) ? [...does, {text: ` (${count})`, name: false}] : does;
};

/**
 * What is said of one parent on the way up.
 *
 * @param {object} labels The labels.
 * @param {object} step The parent.
 * @param {number} from Whom the way came from.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array|null} The words; null for the top level, which is said only of whoever was pressed there.
 */
const stepWords = (labels: Labels, {kind, id, marked, standing}: Step, from: number, nameOf: NameOf): Words | null => {
    if (kind === 'top' || id === null) {
        return null;
    }
    const name = named(nameOf(id));
    if (kind === 'uncounted') {
        return compose(labels.hubv2_sim_uncounted, {name, child: named(nameOf(from))});
    }
    if (marked) {
        return standing ? compose(labels.hubv2_sim_markedrule, {name, does: doesOf(labels, standing, nameOf)})
            : compose(labels.hubv2_sim_markedalone, {name});
    }
    if (!standing) {
        return compose(labels.hubv2_sim_norule, {name});
    }
    if (standing.stops) {
        return compose(labels.hubv2_sim_stops, {name, does: doesOf(labels, standing, nameOf)});
    }
    const count = countOf(labels, standing);
    if (standing.state === 'completes') {
        return compose(labels.hubv2_sim_completes, {name, count});
    }
    const lacking = lacks(labels, standing, nameOf);
    if (standing.state === 'waits' && !lacking) {
        return compose(labels.hubv2_sim_waits, {name, count});
    }
    return lacking ? compose(labels.hubv2_sim_lacks, {name, count: [{text: count, name: false}, ...lacking]})
        : compose(labels.hubv2_sim_never, {name, count});
};

/** What a mark leads to: the mark, the way up from it, and how far its own rule is, null without one. */
export type Result = {mark: Mark, steps: Step[], own: Standing | null};

/**
 * What a mark leads to.
 *
 * @param {object} mark The mark.
 * @param {object} sim The simulation.
 * @param {Array} steps The way up (simulation.follow()).
 * @returns {object} It.
 */
export const resultOf = (mark: Mark, sim: Simulation, steps: Step[]): Result => ({mark, steps, own: sim.standingOf(mark.id)});

/**
 * What is said of the rule of whoever was pressed: a mark hides that it was not met.
 *
 * @param {object} labels The labels.
 * @param {object} result The result.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array|null} The words, null without a rule.
 */
const ownWords = (labels: Labels, {mark, own}: Result, nameOf: NameOf): Words | null =>
    own && compose(labels.hubv2_sim_own, {name: named(nameOf(mark.id)), does: doesOf(labels, own, nameOf)});

/**
 * The way up, a sentence for each parent.
 *
 * @param {object} labels The labels.
 * @param {object} result The result.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array} The words.
 */
export const chainWords = (labels: Labels, result: Result, nameOf: NameOf): Words => {
    const {mark, steps} = result;
    if (steps[0]?.kind === 'top') {
        return inTurn([ownWords(labels, result, nameOf), compose(labels.hubv2_sim_top, {name: named(nameOf(mark.id))})]);
    }
    return inTurn([ownWords(labels, result, nameOf),
        ...steps.map((step, at) => stepWords(labels, step, steps[at - 1]?.id ?? mark.id, nameOf))]);
};

/**
 * What is heard as a competency is marked, or its mark taken off.
 *
 * @param {object} labels The labels.
 * @param {object} result The result.
 * @param {Function} nameOf What a competency is called.
 * @returns {string} The sentences.
 */
export const heardOf = (labels: Labels, result: Result, nameOf: NameOf): string => {
    const {mark} = result;
    return [fill(mark.on ? labels.hubv2_sim_marked : labels.hubv2_sim_unmarked, nameOf(mark.id)),
        plain(chainWords(labels, result, nameOf))].join(' ');
};

/**
 * What of a way up is news: what is above somebody who was marked before is as it was.
 *
 * @param {Array} steps The way.
 * @returns {object} Where it got to, those it completed, and whether it has ended there.
 */
const newsOf = (steps: Step[]): {last: Step | undefined, done: Step[], ends: boolean} => {
    const before = steps.findIndex(({marked}) => marked);
    const news = before === -1 ? steps : steps.slice(0, before + 1);
    const last = news[news.length - 1];
    return {last, done: news.filter(({goes, marked}) => goes && !marked), ends: last?.marked || last?.standing?.stops === true};
};

/**
 * What is drawn of it, the result first: where the chain ends, then the highest competency it completes, with how many more; or the
 * other way round where it has not ended, and only waits. What is above somebody who was marked before is as it was, and is heard
 * but not drawn.
 *
 * @param {object} labels The labels.
 * @param {object} result The result.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array} The sentences.
 */
export const drawnOf = (labels: Labels, result: Result, nameOf: NameOf): Words[] => {
    const {mark, steps} = result;
    const {last, done, ends} = newsOf(steps);
    if (!last || done.length === 0) {
        const only = last && stepWords(labels, last, mark.id, nameOf);
        return saidOf([only ?? compose(labels.hubv2_sim_top, {name: named(nameOf(mark.id))}), ownWords(labels, result, nameOf)]);
    }
    const [highest, more] = [done[done.length - 1], done.length - 1];
    const completes = more === 0 ? stepWords(labels, highest, mark.id, nameOf)
        : compose(labels.hubv2_sim_completesmore, {name: named(nameOf(highest.id as number)), more: String(more)});
    const end = stepWords(labels, last, highest.id as number, nameOf);
    return saidOf([...(ends ? [end, completes] : [completes, last === highest ? null : end]), ownWords(labels, result, nameOf)]);
};

/**
 * What came of one parent, in a few words without its name: of one that was marked before, what its rule has by now.
 *
 * @param {object} labels The labels.
 * @param {object} step The parent.
 * @returns {string} The words.
 */
const outcomeOf = (labels: Labels, {kind, marked, standing}: Step): string => {
    if (marked && !standing) {
        return labels.hubv2_sim_card_marked;
    }
    if (kind === 'rule' && standing) {
        const [first, second] = cardWords(labels, standing).line;
        const count = countOf(labels, standing);
        if (isWaiting(standing)) {
            return fill(labels.hubv2_sim_card_sofar, count);
        }
        return second === undefined || standing.state === 'nothing' ? first : `${first} (${second})`;
    }
    return kind === 'uncounted' ? labels.hubv2_sim_brief_uncounted : labels.hubv2_sim_brief_norule;
};

/**
 * What is drawn of it where there is one line and little of that: what came of the parent the way got to, or of the highest it
 * completed, then whose that is, which is what is cut, or dropped whole with what stands before it.
 *
 * @param {object} labels The labels.
 * @param {object} result The result.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array} The words.
 */
export const briefOf = (labels: Labels, {mark, steps}: Result, nameOf: NameOf): Words => {
    const {last, done, ends} = newsOf(steps);
    const told = ends || done.length === 0 ? last : done[done.length - 1];
    const words = told && told.kind !== 'top' ? outcomeOf(labels, told) : labels.hubv2_sim_brief_top;
    return [{text: words, name: false}, {text: nameOf(told?.id ?? mark.id), name: true, quotes: ['“', '”'], before: ' · '}];
};

/**
 * What is said of the marks that are back, before anything is pressed again. Those of a branch that is not read count once it is.
 *
 * @param {object} labels The labels.
 * @param {number} all How many there are.
 * @param {number} there How many of them are of a competency that is loaded.
 * @returns {Array} The words.
 */
export const keptWords = (labels: Labels, all: number, there: number): Words => inTurn([
    there > 0 ? [{text: fillCount(labels, 'hubv2_sim_kept', there), name: false}] : null,
    all > there ? [{text: fillCount(labels, 'hubv2_sim_keptaway', all - there), name: false}] : null,
]);

/**
 * What to do while nothing is marked.
 *
 * @param {object} labels The labels.
 * @param {string|null} name What the current competency is called, when it is one with a rule: its children are what to mark.
 * @param {boolean} keys Whether the person uses the keys.
 * @returns {Array} The words.
 */
export const hintWords = (labels: Labels, name: string | null, keys: boolean): Words => {
    if (name === null) {
        return [{text: keys ? labels.hubv2_sim_startkeys : labels.hubv2_sim_start, name: false}];
    }
    return compose(keys ? labels.hubv2_sim_startofkeys : labels.hubv2_sim_startof, {name: named(name)});
};

/** What a card says first of its rule, once that did something or can do nothing: the end of its line is what is cut. */
const LEADS: Record<Exclude<State, 'waits' | 'weak'>, string> = {
    completes: 'hubv2_sim_card_complete', review: 'hubv2_sim_card_review', evidence: 'hubv2_sim_card_evidence',
    nothing: 'hubv2_sim_card_nothing', never: 'hubv2_lens_rule_cannotfire', unjudged: 'hubv2_sim_card_unknown',
};

/**
 * What came of a rule, in the fewest words.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @returns {string} The words, '' while it waits for more children or points.
 */
const leadOf = (labels: Labels, standing: Standing): string => {
    const {state, value} = standing;
    if (state === 'waits') {
        return isLacking(standing) ? labels.hubv2_sim_card_lacks : '';
    }
    return state === 'weak' ? fill(labels.hubv2_sim_card_weak, value) : labels[LEADS[state]];
};

/** What a card and a row say of a competency's own rule: the line, in parts; what of it gives way on a row, and what stays. */
export type CardWords = {line: string[], lead: string, kept: string};

/**
 * What a card and a row say of a competency's own rule. Over one the person marked it is how far that is alone, with who marked it:
 * the mark would hide that the rule was not met.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @returns {object} The words.
 */
export const cardWords = (labels: Labels, standing: Standing): CardWords => {
    const {state, of, have, need, marked} = standing;
    const counts = state !== 'unjudged' && need > 0;
    const count = counts ? countOf(labels, standing) : '';
    const lead = marked ? labels.hubv2_sim_card_marked : leadOf(labels, standing);
    const kept = of === 'points' ? fill(labels.hubv2_sim_pointsunit, `${have}/${need}`) : `${have}/${need}`;
    const far = of === 'points' && lead === '' ? fill(labels.hubv2_sim_card_sofar, count) : count;
    const own = marked ? fill(labels.hubv2_sim_card_rule, count) : far;
    return {line: [lead, count === '' ? '' : own].filter((part) => part !== ''), lead, kept: counts ? kept : ''};
};

/**
 * What an item's name says of its own rule, after what the item is.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @returns {Array} The words.
 */
export const stateWords = (labels: Labels, standing: Standing): string[] => {
    const {line, lead} = cardWords(labels, standing);
    return standing.marked || standing.state === 'completes' ? line.filter((part) => part !== lead) : line;
};

/** How many required children are named at the most: of more, how many they are says enough. */
const NAMED = 5;

/**
 * What is said of one competency's rule where the competency itself is named beside it: in the list of what follows, and in the
 * panel. The required children that are missing are named, where that sentence does not name them.
 *
 * @param {object} labels The labels.
 * @param {object} standing The standing.
 * @param {Function} nameOf What a competency is called.
 * @returns {Array} The words.
 */
export const itsWords = (labels: Labels, standing: Standing, nameOf: NameOf): Words => {
    const names = standing.missing.map(nameOf);
    const told = names.length === 1 && isLacking(standing);
    // Some of them alone would read as all there are.
    const list = names.length > 0 && names.length <= NAMED && !names.includes('') && !told && standing.state !== 'nothing';
    return inTurn([
        compose(labels.hubv2_sim_its, {does: doesOf(labels, standing, nameOf)}),
        list ? compose(labels.hubv2_sim_lacking, {names: names.flatMap((name, at): Words =>
            [...at === 0 ? [] : [{text: ', ', name: false}], {text: `“${name}”`, name: true}])}) : null,
    ]);
};
