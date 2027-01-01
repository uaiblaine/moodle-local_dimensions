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
 * Structures with rules, for the tests of what is said and shown of a simulation.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ROOT, createTree, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {ScaleValue, StructureNode} from '../../src/hubv2/types';
import {ALL, pointsRule} from './fakerule';

/** Core's outcomes, by what they are called. */
export const OUTCOME = {none: 0, evidence: 1, complete: 2, recommend: 3};

/**
 * A rule of every child.
 *
 * @param {number} ruleoutcome What it does.
 * @returns {object} The rule, for a competency.
 */
export const every = (ruleoutcome: number = OUTCOME.complete): Partial<StructureNode> =>
    ({ruletype: ALL, ruleoutcome, ruleconfig: null});

/** A rule of another plugin. */
export const HOUSE: Partial<StructureNode> = {ruletype: 'local_house\\competency_rule_house', ruleoutcome: 2, ruleconfig: null};

/**
 * A rule of points, which are all needed but one.
 *
 * @param {number} needed How many are.
 * @param {Array} children [id, points, required] of each child.
 * @param {number} outcome What it does.
 * @returns {object} The rule, for a competency.
 */
export const points = (needed: number, children: [number, number, number][], outcome: number = OUTCOME.complete
): Partial<StructureNode> => pointsRule(needed, children, outcome);

/**
 * A scale, whose first value is the one completing gives.
 *
 * @param {string} first What that is called.
 * @param {boolean} proficient Whether it is proficient.
 * @returns {Array} The values.
 */
export const scaleOf = (first: string = 'Yes', proficient: boolean = true): ScaleValue[] =>
    [{id: 1, name: first, isdefault: true, proficient}, {id: 2, name: 'Best', isdefault: false, proficient: true}];

/**
 * A structure read whole: G (1) at the top, over P (2) and Q (3), P over A, B and C (11 to 13).
 *
 * @param {object} rules What each has besides, by its id.
 * @returns {object} The tree.
 */
export const planted = (rules: Record<number, Partial<StructureNode>> = {}): Tree => {
    const names: Record<number, string> = {'1': 'G', '2': 'P', '3': 'Q', '11': 'A', '12': 'B', '13': 'C'};
    const node = (id: number, parentid: number, childcount: number = 0): StructureNode => ({id, parentid, childcount,
        haschildren: childcount > 0, shortname: names[id], rulelabel: '', ruletype: null, scalevalues: [], ...rules[id],
    } as StructureNode);
    const top = createTree({items: [node(1, ROOT, 2)], total: 1});
    return insertChildren(insertChildren(top, 1, {items: [node(2, 1, 3), node(3, 1)], total: 2}), 2,
        {items: [11, 12, 13].map((id) => node(id, 2)), total: 3});
};
