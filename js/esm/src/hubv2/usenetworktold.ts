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
 * What is told of the network of relations, on the map and aloud: who is not on it and why, and how it is where it has no card.
 *
 * @module     local_dimensions/hubv2/usenetworktold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {MapNote} from './boardnote';
import {networkNote, stageNote, stageWords} from './networkwords';
import type {Labels} from './strings';
import type {NetworkMap} from './usenetworkmap';
import {useSlowly} from './useslowly';

/** What it is told of. */
export type ToldFacts = {
    // Whether one branch stands alone; the current competency, null for the structure; and what one is called.
    alone: boolean,
    current: number | null,
    nameOf: (id: number) => string,
};

/** What is told. */
export type NetworkTold = {
    // What stands in the place of the cards, '' for nothing yet; and what is written at the map's foot, null for nothing.
    state: string,
    note: MapNote | null,
    // What is said after the arrangement was chosen, null for nothing.
    said: MapNote | null,
};

/**
 * What is told of the network.
 *
 * @param {object} labels The labels.
 * @param {object} network The network.
 * @param {object} facts What it is told of.
 * @returns {object} It, with nothing on another map.
 */
export const useNetworkTold = (labels: Labels, network: NetworkMap, {alone, current, nameOf}: ToldFacts): NetworkTold => {
    const {stage, shown, total, centre, missing, retry} = network;
    const words = stageWords(labels, stage, alone);
    // A wait is told once it has lasted.
    const slow = useSlowly(stage === 'reading' ? words : '');
    if (stage !== 'drawn') {
        const state = stage === 'reading' ? slow : words;
        return {state, note: null, said: stageNote(state, stage)};
    }
    const why = current === null ? null : missing(current);
    const note = networkNote(labels, {
        shown, total, centre: centre === null ? null : nameOf(centre), retry,
        missing: current !== null && why ? {name: nameOf(current), why} : null,
    });
    return {state: '', note, said: note};
};
