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
 * What is said of a deletion, of a competency or of a structure: what goes with it, and why core refuses it.
 *
 * Core deletes every descendant of a competency with it, and refuses, answering false with no reason, when
 * the competency or any of them is in use (competency::can_all_be_deleted(): a template, a plan, a course, a
 * user's record or rating, a badge criterion). local_dimensions_competency_delete_check answers the same
 * decision with its reasons; the counts in it are exact only for a site-level manager, and otherwise say
 * which reasons apply. Of a structure the server says yes or no, and how many competencies go with it.
 *
 * Plain words, a name in them as it is: React draws them as text (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/deletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Measure} from './insights';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import type {DeleteCheck, StructureCheck, UsageKind} from './types';

/** What is deleted. */
export type DeletionKind = 'competency' | 'structure';

/** What a deletion involves as the server has it. */
export type Involved = {
    // Whether core would delete it.
    candelete: boolean,
    // How many competencies go with it: those below a competency, or those of a structure.
    below: number,
    // Whether the parent has a rule, which core resets.
    parentrule: boolean,
    // Where they are used; null for a structure, of which the server says no more.
    uses: DeleteCheck | null,
};

/** Why it is not deleted: a sentence, the reasons it announces, and what can be done. */
export type Refusal = {lead: string, reasons: string[], advice: string[]};

/** What shows where it is used: the window that lists it, or the lens that marks it. */
export type SeeUse = {by: 'window', kind: UsageKind} | {by: 'lens', measure: Measure};

/**
 * What deleting a competency involves.
 *
 * @param {object} check The server's answer.
 * @returns {object} The same for either kind.
 */
export const involvedOf = (check: DeleteCheck): Involved =>
    ({candelete: check.candelete, below: check.descendants, parentrule: check.parenthasrule, uses: check});

/**
 * What deleting a structure involves.
 *
 * @param {object} check The server's answer.
 * @returns {object} The same for either kind.
 */
export const involvedOfStructure = ({candelete, competencycount}: StructureCheck): Involved =>
    ({candelete, below: competencycount, parentrule: false, uses: null});

/**
 * Whether a deletion involves what it did when the person was asked: what goes, the rule that is erased, and that core allows it.
 *
 * @param {object} asked What the question said.
 * @param {object} now What the server has now.
 * @returns {boolean} Whether it is the same.
 */
export const isSameDeletion = (asked: Involved, now: Involved): boolean =>
    asked.candelete === now.candelete && asked.below === now.below && asked.parentrule === now.parentrule;

/**
 * Why core will refuse a deletion, one reason per kind of use: counted for a site-level manager, otherwise which
 * reasons apply, without a number. The bulk dock's confirmation lists them per competency too.
 *
 * @param {object} labels The labels.
 * @param {object} check The server's answer.
 * @returns {Array} The reasons, plain text, none when core would delete.
 */
export const blockedReasons = (labels: Labels, check: DeleteCheck): string[] => {
    /**
     * One reason: counted for a site-level manager, otherwise which reason applies, without a number.
     *
     * @param {string} kind The reason's kind: templates, plans, courses or users.
     * @param {number} count The count.
     * @returns {string} The reason.
     */
    const reason = (kind: string, count: number): string => (check.exact
        ? fillCount(labels, `hubv2_delete_blocked_${kind}`, count)
        : labels[`hubv2_delete_blocked_${kind}_some`]);
    return [
        check.templates > 0 ? reason('templates', check.templates) : '',
        check.plans > 0 ? reason('plans', check.plans) : '',
        check.courses > 0 ? reason('courses', check.courses) : '',
        check.users > 0 ? reason('users', check.users) : '',
        check.badges ? labels.hubv2_delete_blocked_badges : '',
    ].filter((reason) => reason !== '');
};

/**
 * What is lost.
 *
 * @param {object} labels The labels.
 * @param {string} kind What is deleted.
 * @param {number} below How many competencies go with it.
 * @returns {string} The words.
 */
export const lossWords = (labels: Labels, kind: DeletionKind, below: number): string => {
    const structure = kind === 'structure';
    if (below === 0) {
        return structure ? labels.hubv2_fw_delete_empty : labels.hubv2_delete_confirm_leaf;
    }
    return fillCount(labels, structure ? 'hubv2_fw_delete_with' : 'hubv2_delete_confirm_tree', below);
};

/**
 * What the button that deletes says: how many competencies go, when there is more than the one named.
 *
 * @param {object} labels The labels.
 * @param {string} kind What is deleted.
 * @param {number} below How many competencies go with it.
 * @returns {string} The words.
 */
export const commitWords = (labels: Labels, kind: DeletionKind, below: number): string => {
    if (kind === 'structure') {
        return labels.hubv2_fw_delete;
    }
    return below === 0 ? labels.hubv2_delete : fill(labels.hubv2_delete_commit, String(below + 1));
};

/**
 * What is told of a competency that was deleted.
 *
 * @param {object} labels The labels.
 * @param {string} name Its name.
 * @param {number} below How many went with it.
 * @returns {string} The words.
 */
export const doneWords = (labels: Labels, name: string, below: number): string => {
    if (below > 1) {
        return fillObject(labels.hubv2_delete_done_tree, {name, count: String(below)});
    }
    return fill(below === 1 ? labels.hubv2_delete_done_tree_one : labels.hubv2_delete_done, name);
};

/**
 * What announces the reasons core has for keeping a competency.
 *
 * @param {object} labels The labels.
 * @param {number} below How many competencies are below it, which are counted with it.
 * @returns {string} The words.
 */
const introWords = (labels: Labels, below: number): string =>
    (below === 0 ? labels.hubv2_delete_blocked_intro : fillCount(labels, 'hubv2_delete_blocked_intro_tree', below));

/**
 * Why it is not deleted. What the check has no reason for changed since: core refused what the check allowed.
 *
 * @param {object} labels The labels.
 * @param {string} kind What is deleted.
 * @param {object|null} involved What the server says of it; null when that is not known.
 * @returns {object} The sentence, the reasons and what can be done, but for hiding the structure.
 */
export const refusalOf = (labels: Labels, kind: DeletionKind, involved: Involved | null): Refusal => {
    const changed = {lead: labels.hubv2_delete_blocked_changed, reasons: [], advice: []};
    if (!involved || involved.candelete) {
        return changed;
    }
    if (kind === 'structure') {
        return {lead: labels.hubv2_fw_delete_blocked, reasons: [], advice: []};
    }
    const {uses} = involved;
    const reasons = uses ? blockedReasons(labels, uses) : [];
    if (!uses || reasons.length === 0) {
        return changed;
    }
    // Links can be removed, a person's record cannot.
    const links = uses.templates > 0 || uses.plans > 0 || uses.courses > 0 || uses.badges;
    return {
        lead: introWords(labels, involved.below), reasons,
        advice: [
            links ? labels.hubv2_delete_blocked_closing_links : '',
            uses.users > 0 ? labels.hubv2_delete_blocked_closing_users : '',
        ].filter((line) => line !== ''),
    };
};

/**
 * Whether hiding the structure is a way out: it takes every competency of it out of linking, so it is offered for a competency only
 * when people have records of it, which nobody can remove.
 *
 * @param {string} kind What is deleted.
 * @param {object|null} involved What the server says of it.
 * @param {boolean} visible Whether the structure is visible.
 * @returns {boolean} Whether to offer it.
 */
export const helpsToHide = (kind: DeletionKind, involved: Involved | null, visible: boolean): boolean =>
    visible && involved !== null && !involved.candelete && (kind === 'structure' || (involved.uses?.users ?? 0) > 0);

/**
 * What shows where a competency that core keeps is used: the window that lists the uses of one with none below it, and for a branch
 * the lens that marks them, on the measure in use when that is one of the reasons. Nothing when neither has anything of it.
 *
 * @param {object|null} involved What the server says of it.
 * @param {Array} offered The kinds of use the viewer is told of.
 * @param {string} measure What the lens counts now.
 * @returns {object|null} What shows it.
 */
export const seeUseOf = (involved: Involved | null, offered: UsageKind[], measure: Measure): SeeUse | null => {
    const uses = involved?.candelete === false ? involved.uses : null;
    if (!involved || !uses) {
        return null;
    }
    if (involved.below === 0) {
        const kind = offered.find((one) => (one === 'courses' || one === 'templates') && uses[one] > 0);
        return kind ? {by: 'window', kind} : null;
    }
    const used = (['courses', 'templates', 'plans'] as const).filter((one) => uses[one] > 0);
    const counted = used.find((one) => one === measure) ?? used[0];
    return counted ? {by: 'lens', measure: counted} : null;
};
