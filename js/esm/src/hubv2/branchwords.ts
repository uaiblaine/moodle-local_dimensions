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
 * What is told of one branch that stands alone on the map: on it while it does, and as it ends, with the way back.
 *
 * Every way out of it is told here, in one sentence, whoever took it: what ends with a view of its own says so by the same rule
 * (mapview.viewFor() answers what gave way). What is told on the map is said as well.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MapView} from './mapview';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';

/** How it ended: by somebody who wanted the whole again, for one who was led out of it, or with its competency. */
export type Ended = 'left' | 'led' | 'gone';

/** What ended, and the view there was: whoever goes back has it again. */
export type Left = {
    how: Ended,
    // The branch, and the view it stood alone in.
    id: number,
    name: string,
    view: MapView,
    // The name of whom it ended for, '' for nobody, and for the structure itself.
    whom: string,
};

/** What is told of it: the sentence, and the words of the way back, null where there is none. */
export type LeftWords = {text: string, back: string | null};

/**
 * What is told as one branch alone ends.
 *
 * @param {object} labels The labels.
 * @param {object} left What ended.
 * @returns {object} The words.
 */
export const leftWords = (labels: Labels, {how, name, whom}: Left): LeftWords => {
    if (how === 'gone') {
        return {text: fill(labels.hubv2_branch_gone, name), back: null};
    }
    return {
        text: how === 'led' && whom !== '' ? fill(labels.hubv2_branch_led, whom) : labels.hubv2_branch_left,
        back: fill(labels.hubv2_branch_again, name),
    };
};

/** What decides what is written under the branch's name. */
export type NoteFacts = {
    // The current competency's name where it is outside the branch, '' where it is in it, or is the structure.
    outside: string,
    // The branch's name where it could not be read, '' where it was.
    lost: string,
    // While the findings are walked, how many of them are in the branch and how many there are; null otherwise, or not known.
    findings: {here: number, total: number} | null,
};

/**
 * What is written under the branch's name: why the map has less than the person may look for.
 *
 * @param {object} labels The labels.
 * @param {object} facts What decides it.
 * @returns {string} The words, '' for none.
 */
export const aloneNote = (labels: Labels, {outside, lost, findings}: NoteFacts): string => {
    if (lost !== '') {
        return fill(labels.hubv2_branch_failed, lost);
    }
    if (outside !== '') {
        return fill(labels.hubv2_branch_nothere, outside);
    }
    return findings ? findingsHere(labels, findings) : '';
};

/**
 * How many of the findings are in the branch.
 *
 * @param {object} labels The labels.
 * @param {object} findings How many, and of how many.
 * @returns {string} The words.
 */
export const findingsHere = (labels: Labels, {here, total}: {here: number, total: number}): string =>
    fillObject(labels.hubv2_branch_findings, {here: String(here), total: String(total)});
