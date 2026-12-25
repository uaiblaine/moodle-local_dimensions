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
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is read from the framework's insights once they are there, since they know which children still exist, and
 * from the competency's own configuration before. A competency without a rule is not said to be assessed by hand: what a
 * course or an activity does on its completion can still complete it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fillCount} from './strings';
import type {Labels} from './strings';
import type {InsightRule, StructureNode} from './types';

/** What the panel says. */
export type Completion = {
    main: string,
    // What stands under it, a sentence each.
    more: string[],
    // The rule can never be met as it stands.
    never: boolean,
};

/** What a rule does when it is met, by core's number (core_competency\competency::OUTCOME_*). */
const OUTCOMES = ['none', 'evidence', 'complete', 'recommend'];

/** The sentence of each outcome. */
const OUTCOME_LABELS: Record<string, string> = {
    none: 'hubv2_done_nothing',
    evidence: 'hubv2_done_evidence',
    complete: 'hubv2_done_complete',
    recommend: 'hubv2_done_recommend',
};

/** A rule, whichever source it was read from. */
type Rule = Pick<InsightRule, 'type' | 'outcome' | 'required' | 'available' | 'requiredchildren'>;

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
 * The points a points rule's configuration names (core's competency_rule_points): what it asks, what its children give
 * and how many of them are required; none for one that does not read.
 *
 * @param {string|null} config The configuration, JSON.
 * @returns {object} The numbers.
 */
const pointsOf = (config: string | null): Pick<Rule, 'required' | 'available' | 'requiredchildren'> => {
    let read: {base?: {points?: unknown} | null, competencies?: unknown} | null = null;
    try {
        read = JSON.parse(config || 'null');
    } catch {
        // Nothing to say of it: the rule is still named.
    }
    const listed = Array.isArray(read?.competencies) ? read.competencies : [];
    const children = listed.filter((child) => typeof child === 'object' && child !== null);
    return {
        required: whole(read?.base?.points),
        available: children.reduce((sum, child) => sum + whole(child.points), 0),
        requiredchildren: children.filter((child) => whole(child.required) !== 0).length,
    };
};

/**
 * A competency's rule read from its own configuration.
 *
 * @param {object} node The competency.
 * @returns {object} The rule.
 */
const ownRule = (node: StructureNode): Rule => {
    const name = (node.ruletype ?? '').split('\\').pop() ?? '';
    // The names the insights give core's two rules: "all" and "points".
    const type = name.replace(/^competency_rule_(?=(?:all|points)$)/, '');
    const none = {required: 0, available: 0, requiredchildren: 0};
    return {type, outcome: OUTCOMES[node.ruleoutcome] ?? '', ...(type === 'points' ? pointsOf(node.ruleconfig) : none)};
};

/**
 * How a competency is completed.
 *
 * @param {object} labels The labels.
 * @param {object} node The competency.
 * @param {object|null} known Its rule in the framework's insights, null while they are not read.
 * @returns {object} What to say.
 */
export const completionOf = (labels: Labels, node: StructureNode, known: InsightRule | null): Completion => {
    if (!node.ruletype) {
        return {main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false};
    }
    const rule: Rule = known ?? ownRule(node);
    const outcome = labels[OUTCOME_LABELS[rule.outcome] ?? ''] ?? '';
    const never = known !== null && !known.canfire;
    if (rule.type === 'points') {
        return {
            main: fillCount(labels, 'hubv2_done_points', rule.required),
            more: [
                fillCount(labels, 'hubv2_done_available', rule.available),
                rule.requiredchildren > 0 ? fillCount(labels, 'hubv2_done_required', rule.requiredchildren) : '',
                outcome,
            ].filter((line) => line !== ''),
            never,
        };
    }
    return {
        main: rule.type === 'all' ? labels.hubv2_done_all : node.rulelabel,
        more: outcome === '' ? [] : [outcome],
        never,
    };
};
