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
 * course or an activity does on its completion can still complete it. Nor is one said to be completed by a rule that gives a value
 * which is not proficient.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readRule} from './rulefacts';
import {weakDefault} from './scalefacts';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import type {InsightRule, ScaleValue, StructureNode} from './types';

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
 * A competency's rule read from its own configuration.
 *
 * @param {object} node The competency.
 * @returns {object} The rule.
 */
const ownRule = (node: StructureNode): Rule => {
    const {type, outcome, needed, listed} = readRule(node);
    return {
        type, outcome: OUTCOMES[outcome] ?? '', required: needed,
        available: listed.reduce((sum, child) => sum + child.points, 0),
        requiredchildren: listed.filter((child) => child.required).length,
    };
};

/**
 * How a competency is completed.
 *
 * @param {object} labels The labels.
 * @param {object} node The competency.
 * @param {object|null} known Its rule in the framework's insights, null while they are not read.
 * @param {Array} values The values of its scale.
 * @returns {object} What to say.
 */
export const completionOf = (labels: Labels, node: StructureNode, known: InsightRule | null, values: ScaleValue[]): Completion => {
    if (!node.ruletype) {
        return {main: labels.managecompetencies_norule, more: node.haschildren ? [labels.hubv2_done_norule] : [], never: false};
    }
    const rule: Rule = known ?? ownRule(node);
    const weak = rule.outcome === 'complete' ? weakDefault(values) : null;
    const outcome = weak === null ? labels[OUTCOME_LABELS[rule.outcome] ?? ''] ?? '' : fill(labels.hubv2_rule_notproficient, weak);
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
