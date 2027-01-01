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
 * What the second line of a competency's card holds: at rest its ID number and the marks of what it has, a rule and related
 * competencies; under a lens that speaks of it, the lens's words in their place; and its findings at the end while the checker
 * is open. Never the level's name, which the column's heading says once.
 *
 * The words come first and are cut where the card has no room; the marks and the findings are not. What is cut is whole in the
 * line's title and in the card's accessible name (keynav.nodeName).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ItemMark} from './lenses';
import type {StructureNode} from './types';

/** A mark of what a competency has, drawn as an icon. */
export type CardMark = 'rule' | 'relations';

/** The line: a lens's icon, the words and the same words whole, the marks, and how many findings. */
export type CardLine = {icon: string, words: string, title: string, marks: CardMark[], findings: number};

/**
 * What a card of the network says under its name: the ID number and the domain in words, since a colour there is one somebody
 * chose for a competency and never its domain's. From farther off it is the domain alone.
 *
 * @param {object} node The competency.
 * @param {string} domain The domain, '' for a competency that is one.
 * @param {boolean} whole Whether the card is whole.
 * @returns {string} The words, '' for none.
 */
export const networkLine = ({idnumber}: StructureNode, domain: string, whole: boolean): string =>
    (whole ? [idnumber, domain] : [domain]).filter((part) => part !== '').join(' · ');

/** Each mark's icon, the outline's own two. */
export const MARK_ICONS: Record<CardMark, string> = {
    rule: 'fa-diagram-project',
    relations: 'fa-share-nodes',
};

/**
 * What a card's second line holds.
 *
 * @param {object} node The competency.
 * @param {object|null} mark What the lens shown puts on it.
 * @param {number} relations How many competencies it is related to; 0 until that was read, and under the lens that says it.
 * @param {number} findings How many findings it has while the checker is open, 0 otherwise.
 * @returns {object|null} The line, null when it would hold nothing.
 */
export const cardLine = (node: StructureNode, mark: ItemMark | null, relations: number, findings: number): CardLine | null => {
    if (mark && mark.line) {
        return {icon: mark.icon, words: mark.line, title: mark.full, marks: [], findings};
    }
    const marks: CardMark[] = [];
    if (node.ruletype) {
        marks.push('rule');
    }
    if (relations > 0) {
        marks.push('relations');
    }
    if (!node.idnumber && marks.length === 0 && findings <= 0) {
        return null;
    }
    return {icon: '', words: node.idnumber, title: node.idnumber, marks, findings};
};
