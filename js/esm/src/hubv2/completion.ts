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
 * The rule is the one of the newest reading (ruleAt()), for the panel and for whatever else says something of it.
 *
 * A competency without a rule is not said to be assessed by hand: what a course or an activity does on its completion can still
 * complete it. Nor is one said to be completed by a rule that gives a value which is not proficient.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {InsightsIndex} from './insights';
import {readRule} from './rulefacts';
import {weakDefault} from './scalefacts';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {ScaleValue, StructureNode} from './types';

/** What the panel says. */
export type Completion = {
    main: string,
    // What stands under it, a sentence each.
    more: string[],
    // The rule can never be met as it stands.
    never: boolean,
};

/** What a rule does when it is met, by core's number (core_competency\competency::OUTCOME_*). */
const OUTCOMES = ['none', 'evidence', 'complete', 'recommend'] as const;

/** One of them. */
export type Outcome = typeof OUTCOMES[number];

/** The sentence of each outcome. */
const OUTCOME_LABELS: Record<Outcome, string> = {
    none: 'hubv2_done_nothing',
    evidence: 'hubv2_done_evidence',
    complete: 'hubv2_done_complete',
    recommend: 'hubv2_done_recommend',
};

/** A competency's rule, whichever reading it came from. */
export type RuleAt = {
    // 'all' or 'points', core's two; another rule class's short name.
    type: string,
    // Its name, plain text.
    label: string,
    outcome: Outcome,
    // The points it asks and those its children give, 0 for a rule without points.
    needed: number,
    available: number,
    // What each child gives, for a rule of points.
    listed: {id: number, points: number, required: boolean}[],
    // It can never be met as it stands.
    never: boolean,
};

/**
 * An outcome as core's list has it: any other, which core knows nothing of, does nothing.
 *
 * @param {string|undefined} name The name.
 * @returns {string} The outcome.
 */
const outcomeOf = (name: string | undefined): Outcome => OUTCOMES.find((outcome) => outcome === name) ?? 'none';

/**
 * A competency's rule read from its own configuration.
 *
 * @param {object} node The competency.
 * @returns {object|null} The rule, null for none.
 */
const ownRule = (node: StructureNode): RuleAt | null => {
    if (!node.ruletype) {
        return null;
    }
    const {type, outcome, needed, listed} = readRule(node);
    const available = listed.reduce((sum, child) => sum + child.points, 0);
    return {
        type, label: node.rulelabel, outcome: outcomeOf(OUTCOMES[outcome]), needed, available, listed,
        never: (type === 'points' && (listed.length === 0 || available < needed)) || (type === 'all' && !node.haschildren),
    };
};

/**
 * A competency's rule by the newest reading there is: whoever says something of a rule asks here. The insights know which children
 * still exist, and a competency they name no rule for has none, whatever it had when it was read itself. One read after they were
 * asked for is newer (`readat`), and before they are read there is nothing else.
 *
 * @param {object} node The competency.
 * @param {object|null} index The framework's insights, null while they are not read.
 * @returns {object|null} The rule, null for none.
 */
export const ruleAt = (node: StructureNode, index: Pick<InsightsIndex, 'answer' | 'rules'> | null): RuleAt | null => {
    if (index === null || (node.readat ?? 0) > (index.answer.readat ?? 0)) {
        return ownRule(node);
    }
    const known = index.rules.get(node.id);
    return known ? {
        type: known.type, label: known.label, outcome: outcomeOf(known.outcome), needed: known.required, available: known.available,
        listed: known.children, never: !known.canfire,
    } : null;
};

/**
 * How a competency is completed.
 *
 * @param {object} labels The labels.
 * @param {object} node The competency.
 * @param {object|null} rule Its rule (ruleAt()), null for none.
 * @param {Array} values The values of its scale.
 * @returns {object} What to say.
 */
export const completionOf = (labels: Labels, node: StructureNode, rule: RuleAt | null, values: ScaleValue[]): Completion => {
    if (rule === null) {
        return {main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false};
    }
    const weak = rule.outcome === 'complete' ? weakDefault(values) : null;
    const outcome = weak === null ? labels[OUTCOME_LABELS[rule.outcome]] ?? '' : fill(labels.hubv2_rule_notproficient, weak);
    const {never} = rule;
    const required = rule.listed.filter((child) => child.required).length;
    if (rule.type === 'points') {
        return {
            main: fillCount(labels, 'hubv2_done_points', rule.needed),
            more: [
                fillCount(labels, 'hubv2_done_available', rule.available),
                required > 0 ? fillCount(labels, 'hubv2_done_required', required) : '',
                outcome,
            ].filter((line) => line !== ''),
            never,
        };
    }
    return {
        main: rule.type === 'all' ? labels.hubv2_done_all : rule.label,
        more: outcome === '' ? [] : [outcome],
        never,
    };
};
