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
 * Undoing the last move: what is kept of it, when it is offered, and when the offer ends.
 *
 * What is kept is what the server said, never what the tree showed: where the competency stood just before the move, and
 * where it stood just after. An Undo is a move like any other, and it is sent only while the competency still stands where
 * that move left it; otherwise somebody moved it since, and the Undo would undo theirs.
 *
 * A relation made or undone is given back the same way: there is one offer, and it is of the last thing done, whichever it was.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/undo
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {indexIn} from './movesteps';
import type {Siblings, Stand} from './movesteps';

/** One move that can be undone: the competency, where it stood before, and where the move left it. */
export type UndoRecord = {id: number, was: Stand, at: Stand};

/** One relation that can be given back: the two, whether it was made or undone, and what the two were called. */
export type RelationUndo = {a: number, b: number, made: boolean, names?: Record<number, string>};

/** What is on offer to be undone. */
export type Offer = UndoRecord | RelationUndo;

/**
 * Whether an offer is of a relation.
 *
 * @param {object} offer The offer.
 * @returns {boolean} Whether it is, and not of a move.
 */
export const isRelation = (offer: Offer): offer is RelationUndo => 'made' in offer;

/**
 * Whether a competency stands where it stood: under the same parent, with at least one of the same neighbours. An end of
 * the branch is a neighbour: the first stays the first. Others may have come or gone around it.
 *
 * @param {object} then Where it stood.
 * @param {object} now Where it stands.
 * @returns {boolean} Whether nobody moved it.
 */
export const standsStill = (then: Stand, now: Stand): boolean =>
    then.parent === now.parent && (then.after === now.after || then.before === now.before);

/**
 * The place an Undo gives back, among the siblings without the competency.
 *
 * Between the two old neighbours while they stand together; beside the one that is left when the other is gone; else the old
 * number, held to what the branch has. A neighbour that was itself moved away is not followed. The ends count as
 * neighbours that are always there.
 *
 * @param {object} was Where the competency stood before the move.
 * @param {object} others The siblings of its old branch without it, as far as they were read.
 * @returns {number|null} The place, or null while a neighbour may be among those not read.
 */
export const placeBack = (was: Stand, others: Siblings): number | null => {
    const complete = Object.keys(others.at).length >= others.total;
    const after = was.after === null ? -1 : indexIn(others, was.after);
    const before = was.before === null ? others.total : indexIn(others, was.before);
    const aftergone = was.after !== null && after < 0;
    const beforegone = was.before !== null && before < 0;
    if ((aftergone || beforegone) && !complete) {
        return null;
    }
    if (aftergone !== beforegone) {
        return aftergone ? before : after + 1;
    }
    return !aftergone && before === after + 1 ? before : Math.min(was.index, others.total);
};

/**
 * Where the focus is when the key is pressed: one of the panes, the list of the relations a line stands for, the message with the
 * button, nothing at all, a field, or another place of the page.
 */
export type FocusPlace = 'tree' | 'map' | 'list' | 'toast' | 'nothing' | 'field' | 'elsewhere';

/**
 * Whether Ctrl+Z (Cmd+Z) is the workspace's to take. Otherwise the browser keeps it.
 *
 * @param {object|null} offer What is on offer.
 * @param {string} focus Where the focus is.
 * @param {boolean} layeropen Whether a dialogue, a window or a menu is open.
 * @returns {boolean} Whether to undo it.
 */
export const takesUndoKey = (offer: Offer | null, focus: FocusPlace, layeropen: boolean): boolean =>
    offer !== null && !layeropen && ['tree', 'map', 'list', 'toast', 'nothing'].includes(focus);

/**
 * What the offer hears of: a move or a relation that wrote, with what it can give back (null for an Undo, for a move that erased
 * a rule and for one whose end is not known); any other write of this workspace, whatever its kind; the tab drawn again or for
 * another framework; a move that ended with nothing written, and whether it was the Undo itself; a question about a rule, which
 * nobody has answered yet.
 */
export type OfferEvent = {kind: 'moved', undo: Offer | null} | {kind: 'wrote'} | {kind: 'redrawn'}
    | {kind: 'refused', undoing: boolean} | {kind: 'asked'};

/**
 * The offer after something happened. Only the last thing done can be undone, and only while nothing was written since: a person
 * who renames a competency and presses Ctrl+Z means the name.
 *
 * @param {object|null} offer The offer so far.
 * @param {object} event What happened.
 * @returns {object|null} The offer now.
 */
export const offerAfter = (offer: Offer | null, event: OfferEvent): Offer | null => {
    if (event.kind === 'moved') {
        return event.undo;
    }
    return event.kind === 'asked' || (event.kind === 'refused' && !event.undoing) ? offer : null;
};
