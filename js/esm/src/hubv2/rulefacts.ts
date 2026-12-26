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
 * What a competency's rule says of its children, as core stores it and as a person changes it.
 *
 * The three fields core keeps go together: the rule's class, what it does when it is met, and for the points rule the points each
 * child gives and how many are needed. Core refuses numbers that are none and points nobody can reach, in one sentence that names
 * no field: what it would refuse is told here, field by field. What it takes without a word is a list with a child missing, so the
 * list is always made of every child, and compared with the children there are.
 *
 * A number is judged from the text that was typed: only an empty one is 0. What was typed for one rule is kept while another is
 * chosen, and never sent with it.
 *
 * tests/fixtures/core_rule_cases.json holds what core takes, run against core by core_rule_facts_test.php and against faults() by
 * Jest.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/rulefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** A competency's rule as core stores it: no class for no rule. */
export type RuleConfig = {ruletype: string | null, ruleoutcome: number, ruleconfig: string | null};

/** A child, as far as a rule names it. */
export type Child = {id: number, shortname: string};

/** Core's points rule, by its class. */
export const POINTS = 'core_competency\\competency_rule_points';

/** What a rule does when it is met (core_competency\competency::OUTCOME_*). A link's outcomes have other numbers. */
export const OUTCOME = {none: 0, evidence: 1, complete: 2, recommend: 3} as const;

/** No rule, as it is stored. */
export const NO_RULE: RuleConfig = {ruletype: null, ruleoutcome: OUTCOME.none, ruleconfig: null};

/** What a stored rule says. */
export type ReadRule = {
    // 'all' or 'points', core's two; another rule class's short name; '' for no rule.
    type: string,
    outcome: number,
    // The points it asks and what each child it lists gives: 0 and none for a rule without points, or whose configuration
    // does not read.
    needed: number,
    listed: {id: number, points: number, required: boolean}[],
};

/**
 * A rule as the window has it: the texts of its fields, and for each child what was typed, whatever rule is chosen.
 */
export type Draft = {
    // The rule's class, '' for none.
    rule: string,
    outcome: number,
    needed: string,
    points: Record<number, string>,
    required: Record<number, boolean>,
};

/**
 * What is wrong with a draft: of the points needed, no whole number over 0 or more than the children give; and the children whose
 * points are no whole number.
 */
export type Faults = {needed: 'needed' | 'short' | null, points: number[]};

/**
 * A whole number of a configuration, or 0.
 *
 * @param {*} value The value.
 * @returns {number} The number.
 */
const whole = (value: unknown): number => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.trunc(number) : 0;
};

/**
 * Read a stored rule.
 *
 * @param {object} stored The rule's fields.
 * @returns {object} What it says.
 */
export const readRule = ({ruletype, ruleoutcome, ruleconfig}: RuleConfig): ReadRule => {
    const name = (ruletype ?? '').split('\\').pop() ?? '';
    // The names the insights give core's two rules.
    const type = name.replace(/^competency_rule_(?=(?:all|points)$)/, '');
    let read: {base?: {points?: unknown} | null, competencies?: unknown} | null = null;
    try {
        read = type === 'points' ? JSON.parse(ruleconfig || 'null') : null;
    } catch {
        // Nothing to say of it: the rule is still named.
    }
    const listed: unknown[] = Array.isArray(read?.competencies) ? read.competencies : [];
    return {
        type,
        outcome: ruleoutcome,
        needed: whole(read?.base?.points),
        listed: listed.filter((child): child is Record<string, unknown> => typeof child === 'object' && child !== null)
            .map((child) => ({id: whole(child.id), points: whole(child.points), required: whole(child.required) !== 0})),
    };
};

/**
 * The rule of a competency the server told of.
 *
 * @param {object} node The competency.
 * @returns {object} The rule's fields alone.
 */
export const ruleOf = ({ruletype, ruleoutcome, ruleconfig}: RuleConfig): RuleConfig =>
    (ruletype ? {ruletype, ruleoutcome, ruleconfig: ruleconfig || null} : NO_RULE);

/**
 * Whether two stored rules do the same. A child that gives nothing and is not required counts as one that is not listed, and the
 * order of the list says nothing.
 *
 * @param {object} one A rule.
 * @param {object} other Another.
 * @returns {boolean} Whether they do.
 */
export const isSameRule = (one: RuleConfig, other: RuleConfig): boolean => {
    const [a, b] = [ruleOf(one), ruleOf(other)];
    if (a.ruletype !== b.ruletype || a.ruleoutcome !== b.ruleoutcome) {
        return false;
    }
    if (a.ruletype !== POINTS) {
        return a.ruleconfig === b.ruleconfig;
    }
    const [asks, gives] = [a, b].map((rule) => {
        const {needed, listed} = readRule(rule);
        return [needed, ...listed.filter(({points, required}) => points !== 0 || required)
            .map(({id, points, required}) => `${id}:${points}:${required}`).sort()].join();
    });
    return asks === gives;
};

/**
 * Whether two readings have the same children, in whatever order.
 *
 * @param {Array} one The children.
 * @param {Array} other The children of another.
 * @returns {boolean} Whether they have.
 */
export const isSameChildren = (one: Child[], other: Child[]): boolean => {
    const ids = new Set(one.map(({id}) => id));
    return other.length === ids.size && other.every(({id}) => ids.has(id));
};

/**
 * The draft a window opens with. A competency without a rule starts with what most want of one, to be completed.
 *
 * @param {object} stored The rule there is.
 * @param {Array} children The children there are.
 * @returns {object} The draft.
 */
export const openDraft = (stored: RuleConfig, children: Child[]): Draft => {
    const {needed, listed} = readRule(stored);
    const given = new Map(listed.map((child) => [child.id, child]));
    return {
        rule: stored.ruletype ?? '',
        outcome: stored.ruletype ? stored.ruleoutcome : OUTCOME.complete,
        needed: String(needed || 1),
        points: Object.fromEntries(children.map(({id}) => [id, String(given.get(id)?.points ?? 0)])),
        required: Object.fromEntries(children.map(({id}) => [id, given.get(id)?.required ?? false])),
    };
};

/**
 * The children a points rule does not list: a file can bring one, and saved without a word it would never count.
 *
 * @param {object} stored The rule.
 * @param {Array} children The children there are.
 * @returns {Array} Their ids, none for a rule without points.
 */
export const unlisted = (stored: RuleConfig, children: Child[]): number[] => {
    const {type, listed} = readRule(stored);
    const known = new Set(listed.map(({id}) => id));
    return type === 'points' ? children.map(({id}) => id).filter((id) => !known.has(id)) : [];
};

/**
 * A draft over the children there are by now: what was typed for those that stay is kept, and one that came gives nothing yet.
 *
 * @param {object} draft The draft.
 * @param {Array} before The children it was made over.
 * @param {Array} now The children there are.
 * @returns {object} The draft, the ids of those that came, and those that went.
 */
export const carryDraft = (draft: Draft, before: Child[], now: Child[]): {draft: Draft, came: number[], went: Child[]} => {
    const here = new Set(now.map(({id}) => id));
    const known = new Set(before.map(({id}) => id));
    return {
        draft: {
            ...draft,
            points: Object.fromEntries(now.map(({id}) => [id, draft.points[id] ?? '0'])),
            required: Object.fromEntries(now.map(({id}) => [id, draft.required[id] ?? false])),
        },
        came: now.map(({id}) => id).filter((id) => !known.has(id)),
        went: before.filter(({id}) => !here.has(id)),
    };
};

/**
 * The number a field holds.
 *
 * @param {string} text What was typed.
 * @returns {number|null} The number, 0 for an empty field, null for what is no whole number of 0 or more.
 */
export const numberOf = (text: string): number | null => {
    const typed = text.trim();
    const number = Number(typed);
    return /^\d*$/.test(typed) && Number.isSafeInteger(number) ? number : null;
};

/**
 * What the children give and what is needed.
 *
 * @param {object} draft The draft.
 * @returns {object|null} The two numbers, null while a field holds none.
 */
export const sumOf = (draft: Draft): {gives: number, needed: number} | null => {
    const points = Object.values(draft.points).map(numberOf);
    const needed = numberOf(draft.needed);
    return needed === null || points.includes(null) ? null
        : {gives: points.reduce<number>((sum, value) => sum + (value ?? 0), 0), needed};
};

/**
 * What is wrong with a draft, by its fields.
 *
 * @param {object} draft The draft.
 * @returns {object} What is; of a rule without points, nothing.
 */
export const faults = (draft: Draft): Faults => {
    if (draft.rule !== POINTS) {
        return {needed: null, points: []};
    }
    const sum = sumOf(draft);
    const short = sum !== null && sum.gives < sum.needed;
    return {
        needed: (numberOf(draft.needed) ?? 0) < 1 ? 'needed' : (short && 'short') || null,
        points: Object.keys(draft.points).map(Number).filter((id) => numberOf(draft.points[id]) === null),
    };
};

/**
 * What is sent of a draft: the fields of the rule chosen and nothing of another. Another plugin's rule keeps what it has.
 *
 * @param {object} draft The draft, without a fault.
 * @param {Array} children The children, all of which it lists, in their order.
 * @param {object} stored The rule there is.
 * @returns {object} The three fields.
 */
export const configOf = (draft: Draft, children: Child[], stored: RuleConfig): RuleConfig => {
    if (draft.rule === '') {
        return NO_RULE;
    }
    const ruleconfig = draft.rule === POINTS ? JSON.stringify({
        base: {points: numberOf(draft.needed)},
        competencies: children.map(({id}) => ({
            id, points: numberOf(draft.points[id] ?? ''), required: draft.required[id] ? 1 : 0,
        })),
    }) : null;
    return {
        ruletype: draft.rule, ruleoutcome: draft.outcome,
        ruleconfig: draft.rule !== POINTS && draft.rule === stored.ruletype ? stored.ruleconfig : ruleconfig,
    };
};

/**
 * Whether saving a draft would change the rule there is, or only say what is wrong with it.
 *
 * @param {object} draft The draft.
 * @param {Array} children The children.
 * @param {object} stored The rule there is.
 * @returns {boolean} Whether there is something to press "Save changes" for.
 */
export const changesRule = (draft: Draft, children: Child[], stored: RuleConfig): boolean => {
    const {needed, points} = faults(draft);
    return needed !== null || points.length > 0 || !isSameRule(configOf(draft, children, stored), stored);
};

/**
 * Whether closing the window would lose something: another choice, or points that were typed, whatever rule is chosen now.
 *
 * @param {object} opened The draft the window opened with.
 * @param {object} draft The draft now.
 * @returns {boolean} Whether it would.
 */
export const isEdited = (opened: Draft, draft: Draft): boolean => {
    /**
     * Whether two texts are another number, or one of them is none.
     *
     * @param {string} one A text.
     * @param {string} other Another.
     * @returns {boolean} Whether they are.
     */
    const differs = (one: string, other: string): boolean => one !== other && (numberOf(one) ?? one) !== (numberOf(other) ?? other);
    return draft.rule !== opened.rule || (draft.rule !== '' && draft.outcome !== opened.outcome)
        || differs(draft.needed, opened.needed)
        || Object.keys(draft.points).map(Number).some((id) => differs(draft.points[id], opened.points[id] ?? '0')
            || draft.required[id] !== (opened.required[id] ?? false));
};

/**
 * What saving a draft takes away for good.
 *
 * @param {object} draft The draft.
 * @param {object} stored The rule there is.
 * @returns {string|null} 'rule' for all of it, 'points' for the points of a rule that gives way to another, null for nothing.
 */
export const erases = (draft: Draft, stored: RuleConfig): 'rule' | 'points' | null => {
    if (!stored.ruletype || draft.rule === stored.ruletype) {
        return null;
    }
    if (draft.rule !== '' && stored.ruletype === POINTS) {
        return 'points';
    }
    return draft.rule === '' || stored.ruleconfig ? 'rule' : null;
};
