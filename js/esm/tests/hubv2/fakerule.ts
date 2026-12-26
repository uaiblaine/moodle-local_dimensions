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
 * A server with one competency's rule, for the tests of the rule's window and of what drives it. It keeps what core keeps: a child
 * that comes or goes empties the rule, and a list with a child missing is taken.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Children} from '../../src/hubv2/repository';
import {NO_RULE, POINTS} from '../../src/hubv2/rulefacts';
import type {Child, RuleConfig} from '../../src/hubv2/rulefacts';
import type {StructureNode} from '../../src/hubv2/types';

/** Core's other rule. */
export const ALL = 'core_competency\\competency_rule_all';

/** What core/ajax rejects with when nobody answered. */
export const LOST = new Error('HTTP 504: Gateway Timeout');

/**
 * A points rule as it is stored.
 *
 * @param {number} needed The points needed.
 * @param {Array} children [id, points, required] of each child.
 * @param {number} ruleoutcome What it does.
 * @returns {object} The rule.
 */
export const pointsRule = (needed: number, children: [number, number, number][], ruleoutcome: number = 2): RuleConfig => ({
    ruletype: POINTS, ruleoutcome,
    ruleconfig: JSON.stringify({
        base: {points: needed}, competencies: children.map(([id, points, required]) => ({id, points, required})),
    }),
});

/** The server, and what a test asks of it. */
export type RuleServer = ReturnType<typeof ruleServer>;

/**
 * Build it: competency 5 with three children, 14 that gives 3 and is required, 15 and 16 that give 2, of which 5 are needed.
 *
 * @returns {object} The server.
 */
export const ruleServer = () => {
    const state = {
        rule: pointsRule(5, [[14, 3, 1], [15, 2, 0], [16, 2, 0]]),
        children: [{id: 14, shortname: 'Judges'}, {id: 15, shortname: 'Checks'}, {id: 16, shortname: 'Considers'}] as Child[],
        node: {id: 5, parentid: 2, shortname: 'Selecting', scalevalues: [], rulelabel: ''} as unknown as StructureNode,
        found: true,
        readable: true,
        // What a reading or a write rejects with; null for none.
        unread: null as unknown,
        refusal: null as unknown,
        // How long each waits for its answer.
        reading: null as Promise<void> | null,
        writing: null as Promise<void> | null,
        // What somebody does right before the write; whether a lost one is stored all the same.
        meantime: null as (() => void) | null,
        lost: null as 'before' | 'after' | null,
    };
    const sent: [number, RuleConfig][] = [];
    let reads = 0;
    return {
        state, sent,
        /** How many readings it answered. */
        reads: () => reads,
        childrenOf: async(): Promise<Children> => {
            reads++;
            await state.reading;
            if (state.unread) {
                throw state.unread;
            }
            const there = state.found && state.readable;
            return {
                answer: there ? {found: true, node: {...state.node, ...state.rule}} : {found: false},
                children: there ? state.children.map((child) => ({...child})) : [], readable: state.readable,
            };
        },
        updateRule: async(id: number, config: RuleConfig): Promise<boolean> => {
            sent.push([id, config]);
            await state.writing;
            state.meantime?.();
            if (state.refusal) {
                throw state.refusal;
            }
            if (state.lost !== 'before') {
                state.rule = config;
            }
            if (state.lost) {
                throw LOST;
            }
            return true;
        },
        /** Somebody adds a child, or deletes one. */
        add: (id: number, shortname: string): void => {
            state.children = [...state.children, {id, shortname}];
            state.rule = NO_RULE;
        },
        remove: (id: number): void => {
            state.children = state.children.filter((child) => child.id !== id);
            state.rule = NO_RULE;
        },
    };
};
