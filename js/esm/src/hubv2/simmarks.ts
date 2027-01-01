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
 * What each item shows while a rule is simulated, in the place of what the rules lens says of it: a sign (SimSign.tsx), a look, and
 * how far its own rule is; what the legend counts; and what a press on it does, by the pointer.
 *
 * What a child gives is read from the rule its parent is judged by (simulation.partOf()) and not from the lens's answer: with two
 * readings a card could say three points where its parent counted two.
 *
 * The chain stops at a parent only once something of it is done: one that is set to do nothing stops it from the start, but there
 * is no chain there yet.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {LegendEntry} from './legendview';
import {MARK_CLASSES, MARK_REACH, childLine, givenWords} from './lenses';
import type {ItemMark, SimSign} from './lenses';
import type {LinkLook} from './linkmode';
import {cardWords, isLacking, stateWords} from './simwords';
import type {Part, Simulation, Standing} from './simulation';
import {fill, fillObject} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';

/** What the marks are made from besides the simulation. */
export type SimContext = {
    labels: Labels,
    // A competency's name, '' while nobody told, and its parent, null at the top level.
    nameOf: (id: number) => string,
    parentOf: (id: number) => number | null,
};

/**
 * Where the chain stops: what a competency is, or null.
 *
 * @param {object} sim What follows from the marks.
 * @returns {Set} The competencies.
 */
export const stopsIn = (sim: Pick<Simulation, 'touched' | 'standingOf'>): ReadonlySet<number> =>
    new Set(sim.touched.filter((id) => sim.standingOf(id)?.stops));

/**
 * The sign of an item.
 *
 * @param {object} sim What follows from the marks.
 * @param {boolean} stops Whether the chain stops there.
 * @param {number} id The competency.
 * @returns {string} The sign.
 */
const signIn = (sim: Simulation, stops: boolean, id: number): SimSign => {
    if (sim.marked.has(id)) {
        return 'marked';
    }
    if (sim.byrule.has(id)) {
        return 'byrule';
    }
    const standing = sim.standingOf(id);
    const waits = standing !== null && isLacking(standing) ? 'lacks' : 'open';
    return stops ? 'stops' : waits;
};

/**
 * What an item is in a simulation.
 *
 * @param {object} sim What follows from the marks.
 * @param {number} id The competency.
 * @returns {string} The sign.
 */
export const signOf = (sim: Simulation, id: number): SimSign =>
    signIn(sim, sim.touched.includes(id) && sim.standingOf(id)?.stops === true, id);

/**
 * The look of an item, which tells besides the sign.
 *
 * @param {string} sign Its sign.
 * @param {object|null} standing How far its rule is, null without one.
 * @param {object|null} part What it gives its parent's rule, null when that does not count it.
 * @returns {string} A key of MARK_CLASSES.
 */
const lookOf = (sign: SimSign, standing: Standing | null, part: Part | null): keyof typeof MARK_CLASSES => {
    if (sign === 'marked' || sign === 'byrule') {
        return 'done';
    }
    if (sign === 'stops') {
        return 'stops';
    }
    if (standing) {
        return standing.state === 'never' ? 'cannotfire' : 'ruled';
    }
    return part ? 'counted' : 'quiet';
};

/** What each sign says first in an item's name: what it is, before any number. One that waits is told by its rule. */
const STATES: Record<SimSign, string> = {marked: 'hubv2_sim_ismarked', byrule: 'hubv2_sim_isdone', stops: 'hubv2_sim_stopshere',
    lacks: '', open: ''};

/**
 * What a competency gives its parent's rule, in its name.
 *
 * @param {object} context What the marks are made from.
 * @param {object} part It.
 * @param {number} id The competency.
 * @returns {string} The words.
 */
const givenSaid = ({labels, nameOf, parentOf}: SimContext, {points, required}: Part, id: number): string => {
    const name = nameOf(parentOf(id) ?? ROOT);
    return points === null ? fill(labels.hubv2_lens_rule_countedsaid, name)
        : fillObject(labels.hubv2_lens_rule_childsaid, {points: childLine(labels, {points, required}), name});
};

/**
 * What one competency shows.
 *
 * @param {object} context What the marks are made from.
 * @param {object} sim What follows from the marks.
 * @param {boolean} stops Whether the chain stops there.
 * @param {number} id The competency.
 * @returns {object} The mark.
 */
const markOf = (context: SimContext, sim: Simulation, stops: boolean, id: number): ItemMark => {
    const {labels} = context;
    const [standing, part, sign] = [sim.standingOf(id), sim.partOf(id), signIn(sim, stops, id)];
    const look = lookOf(sign, standing, part);
    const own = standing && cardWords(labels, standing);
    const given = part && givenWords(labels, part.points === null ? undefined : {points: part.points, required: part.required},
        standing !== null);
    const line = [...own?.line ?? [], ...given?.line ?? []].join(' · ');
    const state = STATES[sign] === '' ? [] : [labels[STATES[sign]]];
    return {
        className: MARK_CLASSES[look], reach: MARK_REACH[look], icon: '', line,
        full: [...own?.line ?? [], ...given?.full ?? []].join(' · '),
        // Whoever goes down a branch to see what is marked hears that before the numbers.
        said: [...state, ...standing ? stateWords(labels, standing) : [], ...part ? [givenSaid(context, part, id)] : []].join(', '),
        meta: {text: (own ? own.lead : line), icon: '', dashed: false, sign, kept: own?.kept ?? ''},
        ...standing ? {ruled: true} : {},
    };
};

/**
 * What every drawn competency shows.
 *
 * @param {object} context What the marks are made from.
 * @param {object} sim What follows from the marks.
 * @param {Array} ids The competencies drawn.
 * @returns {Map} The marks, by competency.
 */
export const simMarks = (context: SimContext, sim: Simulation, ids: number[]): Map<number, ItemMark> => {
    const stops = stopsIn(sim);
    return new Map(ids.map((id) => [id, markOf(context, sim, stops.has(id), id)]));
};

/**
 * Whether what is done of a competency flows on to its parent: the line between the two is the way.
 *
 * @param {object} sim What follows from the marks.
 * @param {number} id The competency.
 * @returns {boolean} Whether it does.
 */
export const flowsUp = (sim: Simulation, id: number): boolean => sim.isDone(id) && sim.partOf(id) !== null;

/**
 * What the legend has in the place of the lens's entries: what follows, told whole, since what is not read has no mark. The two
 * that warn of something are there while anybody has them: far away no words are left on the map to tell them.
 *
 * @param {object} labels The labels.
 * @param {object} sim What follows from the marks.
 * @param {number} never How many rules can never be met, but those of whoever is marked.
 * @returns {Array} The entries.
 */
export const simEntries = (labels: Labels, sim: Simulation, never: number): LegendEntry[] => {
    const lacks = sim.touched.map(sim.standingOf).filter((standing) => standing && !standing.marked && isLacking(standing)).length;
    const signs = [
        ['marked', labels.hubv2_sim_entry_marked, sim.marked.size],
        ['byrule', labels.hubv2_sim_entry_byrule, sim.byrule.size],
        ['stops', labels.hubv2_sim_entry_stops, stopsIn(sim).size],
        ...lacks > 0 ? [['lacks', labels.hubv2_sim_card_lacks, lacks] as const] : [],
    ] as const;
    return [
        ...signs.map(([sign, label, count]): LegendEntry =>
            ({key: sign, swatch: '', reach: 0, line: null, label, count, row: null, sign})),
        // It has no sign of its own: it is told by its card, as in the lens.
        ...never > 0 ? [{key: 'cannotfire', swatch: MARK_CLASSES.cannotfire, reach: MARK_REACH.cannotfire, line: null,
            label: labels.hubv2_lens_rule_cannotfire, count: never, row: null}] : [],
    ];
};

/**
 * What a press on each item does.
 *
 * @param {object} labels The labels.
 * @param {object} sim What follows from the marks.
 * @returns {Function} Tells it of an item, ROOT for the structure. Each look is one object for every item that has it.
 */
export const simLooks = (labels: Labels, {marked, byrule}: Pick<Simulation, 'marked' | 'byrule'>): ((id: number) => LinkLook) => {
    const refused: LinkLook = {look: 'refused', words: labels.hubv2_sim_structure, said: labels.hubv2_sim_structure};
    const open: LinkLook = {look: 'open', words: labels.hubv2_sim_press, said: ''};
    const taken: LinkLook = {look: 'told', words: labels.hubv2_sim_unpress, said: ''};
    const completed: LinkLook = {look: 'told', words: labels.hubv2_sim_already, said: ''};
    return (id) => {
        if (id === ROOT) {
            return refused;
        }
        if (marked.has(id)) {
            return taken;
        }
        return byrule.has(id) ? completed : open;
    };
};
