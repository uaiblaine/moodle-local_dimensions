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
 * What is being written of one link: made, given another outcome, or removed.
 *
 * One request at a time for a link, so that two answers never cross. What is asked meanwhile waits, and only the last of it is
 * sent: a browser that changes a select at each press of an arrow sends two requests and not five. A removal takes the place of the
 * outcome that waited, and nothing is taken after it.
 *
 * A request nobody answered may still be carried out, over what is written after it. So what is stored is read before anything is
 * said of it, and once more after every later write of the same link (`doubt`).
 *
 * Pure: Jest pins it without a server.
 *
 * @module     local_dimensions/hubv2/rowwrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** What can be asked of a link. */
export type Command = {kind: 'link'} | {kind: 'outcome', value: number} | {kind: 'remove'};

/** How the last of it ended, for the row to say; null while nothing is to be said. */
export type Told =
    | {kind: 'saved'}
    | {kind: 'refused', words: string}
    // Nobody answered. `read` says whether what is stored could be read since: the row then shows that, else what was chosen.
    | {kind: 'unknown', command: Command, read: boolean}
    // It was not there any more.
    | {kind: 'gone'};

/** The writes of one link. */
export type Writes = {
    out: Command | null,
    next: Command | null,
    told: Told | null,
    // Whether a request of it was never answered, and may still be carried out.
    doubt: boolean,
};

/** How a request ended. */
export type End =
    | {kind: 'stored'}
    | {kind: 'gone'}
    // `isfault` says whether core took it for a mistake in the program, whose words tell a person nothing.
    | {kind: 'refused', words: string, isfault?: boolean}
    | {kind: 'lost', read: boolean};

/** What the server has of a link, as it was read after a write. */
export type Found = {linked: boolean, outcome: number};

/** Nothing written. */
export const IDLE: Writes = {out: null, next: null, told: null, doubt: false};

/**
 * Whether two commands are the same.
 *
 * @param {object} one One.
 * @param {object} other Another.
 * @returns {boolean} Whether they are.
 */
const isSame = (one: Command, other: Command): boolean =>
    one.kind === other.kind && (one.kind !== 'outcome' || one.value === (other as {value: number}).value);

/**
 * Ask something of a link.
 *
 * @param {object} writes Its writes.
 * @param {object} command What is asked.
 * @returns {object} The next ones; `out` is what is to be sent when it was null.
 */
export const ask = (writes: Writes, command: Command): Writes => {
    if (writes.out === null) {
        return {...writes, out: command, told: null};
    }
    if (writes.out.kind === 'remove' || writes.next?.kind === 'remove') {
        return writes;
    }
    // Back to what is on its way: there is nothing to send after it.
    return {...writes, next: isSame(writes.out, command) ? null : command, told: null};
};

/**
 * What the end of a request says once what is stored was read, for one that nobody answered or that follows such a one.
 *
 * @param {object} command What was sent.
 * @param {object} end How it ended.
 * @param {object|null} found What is stored, null when it could not be read.
 * @returns {object} The end to tell.
 */
export const judge = (command: Command, end: End, found: Found | null): End => {
    if (command.kind === 'remove' && end.kind === 'gone') {
        // The one before it, which nobody answered, removed it.
        return {kind: 'stored'};
    }
    if (end.kind === 'refused' || end.kind === 'gone') {
        return end;
    }
    if (!found) {
        return end.kind === 'stored' ? end : {kind: 'lost', read: false};
    }
    const islinked = found.linked;
    switch (command.kind) {
        case 'link':
            return islinked ? {kind: 'stored'} : {kind: 'lost', read: true};
        case 'remove':
            return islinked ? {kind: 'lost', read: true} : {kind: 'stored'};
        default:
            if (!islinked) {
                return {kind: 'gone'};
            }
            return found.outcome === command.value ? {kind: 'stored'} : {kind: 'lost', read: true};
    }
};

/**
 * What the row says of an end.
 *
 * @param {object} command What was sent.
 * @param {object} end How it ended.
 * @returns {object|null} The words' kind, null for nothing.
 */
const toldOf = (command: Command, end: End): Told | null => {
    switch (end.kind) {
        case 'refused':
            return {kind: 'refused', words: end.words};
        case 'lost':
            return {kind: 'unknown', command, read: end.read};
        case 'gone':
            return {kind: 'gone'};
        default:
            // A link that was made is seen as one, and one that was removed not at all.
            return command.kind === 'outcome' ? {kind: 'saved'} : null;
    }
};

/**
 * Take the end of a request. What waited goes out, unless there is no link any more for it to be of.
 *
 * @param {object} writes The writes.
 * @param {object} end How the one that was out ended.
 * @returns {object} The next ones; `out` is what is to be sent, null for nothing.
 */
export const ended = (writes: Writes, end: End): Writes => {
    const command = writes.out as Command;
    const doubt = writes.doubt || end.kind === 'lost';
    const isover = end.kind === 'gone' || (end.kind === 'stored' && command.kind === 'remove')
        || (end.kind === 'refused' && command.kind === 'link');
    return writes.next && !isover
        ? {out: writes.next, next: null, told: null, doubt}
        : {out: null, next: null, told: toldOf(command, end), doubt};
};

/**
 * The outcome a select shows: the last one chosen until it is known what became of it, else what is stored.
 *
 * @param {object} writes The writes.
 * @param {number} stored What is stored.
 * @returns {number} The value.
 */
export const shownOutcome = ({out, next, told}: Writes, stored: number): number => {
    const unread = told?.kind === 'unknown' && !told.read ? told.command : null;
    const last = [next, out, unread].find((command) => command?.kind === 'outcome');
    return last?.kind === 'outcome' ? last.value : stored;
};

/**
 * Whether it is not known what became of what was asked, or something still waits to be sent: a window is not closed over it
 * without a question.
 *
 * @param {object} writes The writes.
 * @returns {boolean} Whether it is so.
 */
export const isUnsettled = ({next, told}: Writes): boolean => next !== null || told?.kind === 'unknown';
