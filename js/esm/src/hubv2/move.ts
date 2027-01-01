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
 * The words of a move: which rules core erases on the way, and how it ended.
 *
 * core_competency\api::set_parent_competency() resets the rule of the competency's current parent
 * and of its new parent, whatever the rule was. "Move to" names each one that has a rule today, before
 * its button and as the question of a move that somebody else's door asked for, as the delete
 * confirmation names the parent's; with neither, it says nothing about rules. The competency's form says
 * the same sentences (amd/src/central/rule_reset.js): keep the two in step.
 *
 * How it ended is said twice in one voice: a short line in the message under the tree, which has the row
 * beside it, and the whole sentence, with the name, in the live region. The place in them is the one the
 * server gave. Every value is plain text, drawn by React and never as markup.
 *
 * @module     local_dimensions/hubv2/move
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ErasedRule, MoveAsk, MoveOutcome} from './moves';
import type {Stand} from './movesteps';
import type {NodeAnswer} from './repository';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';
import type {Placed} from './tree';

/**
 * The parents that lose a rule when competencies move, from what was just read of them.
 *
 * @param {Array} oldparents The parents the competencies leave.
 * @param {object|null} newparent The parent they join, or null for the top level.
 * @returns {Array} Those that have a rule, the ones left first; none for a move inside one parent.
 */
export const rulesLost = (oldparents: NodeAnswer[], newparent: NodeAnswer | null): ErasedRule[] => {
    const sides = [...oldparents.map((answer) => ({answer, side: 'old' as const})), {answer: newparent, side: 'new' as const}];
    return sides.flatMap(({answer, side}) =>
        (answer?.node?.ruletype ? [{id: answer.node.id, shortname: answer.node.shortname, side}] : []));
};

/**
 * The sentences naming each rule core erases on the way.
 *
 * @param {object} labels The labels.
 * @param {Array} rules The parents that have one.
 * @returns {Array} The sentences, none when none does.
 */
export const ruleNotes = (labels: Labels, rules: ErasedRule[]): string[] => rules.map(({shortname, side}) =>
    fill(side === 'old' ? labels.hubv2_moverule_oldparent : labels.hubv2_moverule_newparent, shortname));

/**
 * Where a competency stands in what was read of it.
 *
 * @param {object} placed What was read.
 * @returns {object|null} The stand, without its neighbours; null when its parent's children do not name it.
 */
export const standOf = (placed: Placed): Pick<Stand, 'parent' | 'index' | 'total'> | null => {
    const {node, branches} = placed;
    const page = branches.find(({parent}) => parent === node.parentid)?.page;
    const index = page?.items.findIndex((item) => item.id === node.id) ?? -1;
    return page && index >= 0 ? {parent: node.parentid, index, total: page.total} : null;
};

/**
 * How a move is told: the line in the message, the sentence said, and whether it stays until it is closed. The tail is the end
 * of the line that is drawn whole when a long name before it is cut: the position. The parts are the line once more, when it names
 * two: where it has one line alone the names are cut, and what became of them is not.
 */
export type MoveWords = {text: string, said: string, failed: boolean, tail?: string, whole?: boolean, parts?: WordsPart[]};

/** A part of a line: some words, or a name. */
export type WordsPart = {text: string, name: boolean};

/**
 * A sentence in its parts: the names it has, and the words between them.
 *
 * @param {string} template The sentence, as the language has it.
 * @param {object} names The names, by what stands for each in it.
 * @param {object} values What else it is filled with.
 * @returns {Array} The parts, in their order.
 */
export const partsOf = (template: string, names: Record<string, string>, values: Record<string, string> = {}): WordsPart[] => {
    // What stands for each name until the sentence is taken apart: no name has it.
    const marks = Object.keys(names).map((key, index) => ({key, mark: String.fromCharCode(index + 1)}));
    const held = fillObject(template, {...values, ...Object.fromEntries(marks.map(({key, mark}) => [key, mark]))});
    return held.split(new RegExp(`([${marks.map(({mark}) => mark).join('')}])`)).filter((part) => part !== '').map((part) => {
        const found = marks.find(({mark}) => mark === part);
        return {text: found ? names[found.key] : part, name: found !== undefined};
    });
};

/**
 * What follows the parent's name in a line, without the comma between them.
 *
 * @param {string} template The line's words, as the language has them.
 * @param {object} values What they are filled with.
 * @returns {string} The end of the line; empty when it names no parent, or ends with it.
 */
const tailOf = (template: string, values: Record<string, string>): string =>
    fillObject(template.split('{$a->parent}')[1] ?? '', values).replace(/^[\s,;:]+/, '');

/**
 * The sentence for a competency that is where it was.
 *
 * @param {object} labels The labels.
 * @param {string} name The competency's name.
 * @param {string} reason Why, empty when that is not known.
 * @returns {string} The sentence.
 */
const notMoved = (labels: Labels, name: string, reason: string): string => (reason === '' ? fill(labels.hubv2_move_not, name)
    : fillObject(labels.hubv2_bulk_move_refused, {name: `"${name}"`, reason}));

/**
 * The sentence for a move that ended somewhere else than asked: where it is, and why when that is known.
 *
 * @param {object} labels The labels.
 * @param {string} name The competency's name.
 * @param {object} at Where it stands.
 * @param {string} parentname Its parent's name, empty at the top level.
 * @param {string} reason Why, empty when nothing failed.
 * @returns {string} The sentence.
 */
export const partlyWords = (
    labels: Labels,
    name: string,
    at: Pick<Stand, 'parent' | 'index' | 'total'>,
    parentname: string,
    reason: string,
): string => {
    const values = {name, parent: parentname, position: String(at.index + 1), total: String(at.total)};
    const where = fillObject(at.parent === ROOT ? labels.hubv2_move_partlytop : labels.hubv2_move_partly, values);
    return reason === '' ? where : `${where} ${fill(labels.hubv2_move_reason, reason)}`;
};

/**
 * The words of a move that reached its place.
 *
 * @param {object} labels The labels.
 * @param {object} ask The move.
 * @param {string} name The competency's name.
 * @param {object} at Where it stands now.
 * @param {string} parentname Its parent's name, empty at the top level.
 * @param {boolean} named Whether the line names the competency too: whoever reads it is on another one.
 * @returns {object} The words.
 */
const movedWords = (
    labels: Labels,
    ask: MoveAsk,
    name: string,
    at: Pick<Stand, 'parent' | 'index' | 'total'>,
    parentname: string,
    named: boolean,
): MoveWords => {
    const values = {name, parent: parentname, position: String(at.index + 1), total: String(at.total)};
    const attop = at.parent === ROOT;
    let text: string;
    let said: string;
    if (ask.back) {
        text = attop ? labels.hubv2_movedshort_backtop : labels.hubv2_movedshort_back;
        said = attop ? labels.hubv2_moved_backtop : labels.hubv2_moved_back;
    } else if (ask.from === at.parent) {
        text = labels.hubv2_movedshort_within;
        said = labels.hubv2_moved_within;
    } else {
        text = attop ? labels.hubv2_movedshort_totop : labels.hubv2_movedshort_to;
        said = attop ? labels.hubv2_moved_totop : labels.hubv2_moved_to;
    }
    const whole = fillObject(said, values);
    return named ? {text: whole, said: whole, failed: false, whole: true, parts: partsOf(said, {name, parent: parentname}, values)}
        : {text: fillObject(text, values), said: whole, failed: false, tail: tailOf(text, values)};
};

/**
 * What is told of a competency that was created and then asked to go to its place. That it exists comes first: it is never
 * told as refused, or it would be created twice.
 *
 * @param {object} labels The labels.
 * @param {string} name Its name.
 * @param {object} outcome How its move ended.
 * @param {Function} nameOf A competency's name as the workspace knows it.
 * @returns {object} The words; they stay until they are closed when it is not where it was asked to be.
 */
export const createdWords = (labels: Labels, name: string, outcome: MoveOutcome, nameOf: (id: number) => string): MoveWords => {
    const added = fill(labels.hubv2_editor_created, name);
    if (outcome.kind === 'moved' || outcome.kind === 'same') {
        return {text: added, said: added, failed: false};
    }
    const at = 'placed' in outcome && outcome.placed ? standOf(outcome.placed) : null;
    const where = at
        ? partlyWords(labels, name, at, at.parent === ROOT ? '' : nameOf(at.parent), 'reason' in outcome ? outcome.reason : '')
        : labels.hubv2_editor_placeunknown;
    return {text: `${added} ${where}`, said: `${added} ${where}`, failed: true};
};

/**
 * How a move is told, from how it ended.
 *
 * @param {object} labels The labels.
 * @param {object} ask The move.
 * @param {object} outcome How it ended.
 * @param {boolean} wrote Whether anything had been sent.
 * @param {Function} nameOf A competency's name as the workspace knows it.
 * @param {boolean} named Whether the line about one that moved names it.
 * @returns {object|null} The words, null when there is nothing to say: a question, a place it was in already, a page left.
 */
export const outcomeWords = (
    labels: Labels,
    ask: MoveAsk,
    outcome: MoveOutcome,
    wrote: boolean,
    nameOf: (id: number) => string,
    named: boolean = false,
): MoveWords | null => {
    if (ask.created !== undefined) {
        return createdWords(labels, ask.created, outcome, nameOf);
    }
    const name = nameOf(ask.id);
    /**
     * One sentence, the same for the eye and the ear, that stays until it is closed.
     *
     * @param {string} words The sentence.
     * @returns {object} The words.
     */
    const failure = (words: string): MoveWords => ({text: words, said: words, failed: true});
    switch (outcome.kind) {
        case 'moved':
            return movedWords(labels, ask, name, outcome.at, outcome.at.parent === ROOT ? '' : nameOf(outcome.at.parent),
                named);
        case 'partly':
            return failure(partlyWords(
                labels, name, outcome.at, outcome.at.parent === ROOT ? '' : nameOf(outcome.at.parent), outcome.reason
            ));
        case 'not':
            return failure(notMoved(labels, name, outcome.reason));
        case 'unknown':
            return failure(fill(labels.hubv2_move_unknown, name));
        case 'gone':
            return failure(fill(
                wrote ? labels.hubv2_move_goneafter : labels.hubv2_move_gone,
                outcome.what === 'parent' ? nameOf(ask.place.parent) : name
            ));
        case 'elsewhere':
            return failure(fill(labels.hubv2_move_elsewhere, name));
        case 'lost':
            return failure(fill(labels.hubv2_move_lost, name));
        case 'inside':
            return failure(labels.hubv2_moveinvalid);
        case 'same': {
            const at = ask.back && outcome.placed ? standOf(outcome.placed) : null;
            return at ? movedWords(labels, ask, name, at, at.parent === ROOT ? '' : nameOf(at.parent), named) : null;
        }
        default:
            return null;
    }
};
