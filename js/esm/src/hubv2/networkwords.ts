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
 * What is written on the map of who is not on the network of relations, and why, and what stands in its place where there is none:
 * nobody is related, the relations are being read, or they could not be. "None" is said of an answer alone.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/networkwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MapNote} from './boardnote';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';

/**
 * How the network is: its cards are drawn; the relations, or the competencies that have some, are being read, or could not be; or
 * nobody is related to another.
 */
export type NetworkStage = 'drawn' | 'reading' | 'lost' | 'none';

/** Why the current competency has no card: it has no relation, it is not of the branch, or it is not among the nearest. */
export type Missing = 'unrelated' | 'outside' | 'far';

/** What decides what is written. */
export type NetworkFacts = {
    // How many are drawn of how many, and the name of whom they are the nearest to, null where they are all there.
    shown: number,
    total: number,
    centre: string | null,
    // The current one where it has no card, null where it has, and for the structure.
    missing: {name: string, why: Missing} | null,
    // What reads again what could not be read of some of them, null where all were.
    retry: (() => void) | null,
};

/** What is said of each reason. */
const WHY: Record<Missing, 'hubv2_network_nothere' | 'hubv2_branch_nothere' | 'hubv2_network_notnear'> = {
    unrelated: 'hubv2_network_nothere', outside: 'hubv2_branch_nothere', far: 'hubv2_network_notnear',
};

/**
 * What is written at the map's foot.
 *
 * @param {object} labels The labels.
 * @param {object} facts What decides it.
 * @returns {object|null} The note, null for nothing.
 */
export const networkNote = (labels: Labels, {shown, total, centre, missing, retry}: NetworkFacts): MapNote | null => {
    const some = centre === null ? null : {shown: String(shown), total: String(total), name: centre};
    const parts = [
        ...some ? [fillObject(labels.hubv2_network_some, some)] : [],
        ...missing ? [fill(labels[WHY[missing.why]], missing.name)] : [],
        ...retry ? [labels.hubv2_network_somelost] : [],
    ];
    if (parts.length === 0) {
        return null;
    }
    return {
        text: parts.join(' '),
        // Folded it says the nearest thing to what the person just did.
        brief: retry ? '' : (missing && labels.hubv2_network_nothere_short)
            || (some ? fillObject(labels.hubv2_board_some_short, some) : ''),
        waits: false,
        ...retry ? {again: {words: labels.hubv2_insights_retry, run: retry}} : {},
    };
};

/**
 * What stands in the place of the cards.
 *
 * @param {object} labels The labels.
 * @param {string} stage How the network is, `off` on another map.
 * @param {boolean} alone Whether one branch stands alone.
 * @returns {string} The words, '' while it has cards.
 */
export const stageWords = (labels: Labels, stage: NetworkStage | 'off', alone: boolean): string => ({
    off: '',
    drawn: '', reading: labels.hubv2_network_reading, lost: labels.hubv2_network_failed,
    none: alone ? labels.hubv2_network_nonehere : labels.hubv2_network_none,
})[stage];

/**
 * The same as what is said of it: of a wait for as long as it lasts, and of the rest once.
 *
 * @param {string} words The words, '' for none yet.
 * @param {string} stage How the network is.
 * @returns {object|null} The note, null for nothing.
 */
export const stageNote = (words: string, stage: NetworkStage | 'off'): MapNote | null =>
    (words === '' ? null : {text: words, brief: '', waits: stage === 'reading'});
