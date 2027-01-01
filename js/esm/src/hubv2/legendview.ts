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
 * What the legend of a lens says, on the map or at the tree's foot, and what is announced once a lens is on.
 *
 * Every total is of the whole framework. An entry without one explains a look and counts nothing: the answer names the children
 * a points rule counts and not those of a rule of all children.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/legendview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {lensAction, specOf} from './commands';
import type {InsightsIndex, InsightsState, Lens, Measure} from './insights';
import {
    BUCKET_CLASSES, BUCKET_LABELS, BUCKET_REACH, LENS_LABELS, MARK_CLASSES, MARK_REACH, MEASURE_LABELS, relationsLegend,
    rulesLegend, usageLegend, usageNotice,
} from './lenses';
import type {Reach, SimSign} from './lenses';
import type {Drawn} from './mapview';
import {fill} from './strings';
import type {Labels} from './strings';

/** One entry: a look, its words and how many have it. */
export type LegendEntry = {
    key: string,
    // The mark's own class on the map, empty for none, and the line beside it.
    swatch: string,
    // The strip a card with it has from far away.
    reach: Reach,
    line: 'solid' | 'dashed' | 'dotted' | null,
    label: string,
    // Null for an entry that counts nothing.
    count: number | null,
    // The sign the tree's rows use, neither for one whose rows show a number; null for what the tree does not draw.
    row: {icon: string, dashed: boolean} | null,
    // The sign of a simulation, the same on the map and in the tree, in the place of the rest.
    sign?: SimSign,
};

/** The legend. */
export type LegendView = {
    title: string,
    // What the title leaves out, for its description.
    about: string,
    entries: LegendEntry[],
    notice: string,
    status: 'reading' | 'failed' | 'ready',
    // The button that lists what the lens is about, and the list's title; null with nothing to list.
    list: {label: string, title: string, count: number} | null,
};

/** What a lens's legend says once there is an answer. */
type Body = Pick<LegendView, 'entries' | 'notice' | 'list'>;

/** The row's sign of an entry whose rows show a number. */
const NUMBER = {icon: '', dashed: false};

/** Each lens's words for its list: the button's and the title's. */
const LIST_LABELS = {
    usage: ['hubv2_lens_list_usage', 'hubv2_lens_unusedlist'],
    rules: ['hubv2_lens_list_rules', 'hubv2_lens_rulelist'],
    relations: ['hubv2_lens_list_relations', 'hubv2_lens_pairs'],
} as const;

/**
 * What a lens's list is called.
 *
 * @param {object} labels The labels.
 * @param {string} lens The lens.
 * @param {number} count How many it is about.
 * @returns {object} The button's name, the title and the count.
 */
const listing = (labels: Labels, lens: Exclude<Lens, 'none'>, count: number): NonNullable<LegendView['list']> => {
    const [button, title] = LIST_LABELS[lens];
    return {label: labels[button], title: fill(labels[title], String(count)), count};
};

/**
 * The usage lens's legend.
 *
 * @param {object} labels The labels.
 * @param {object} index The insights.
 * @param {string} measure The measure.
 * @returns {object} Its body.
 */
const usageBody = (labels: Labels, index: InsightsIndex, measure: Measure): Body => {
    const lines = usageLegend(index, measure);
    const unused = lines.find((line) => line.bucket === 'unused')?.count ?? 0;
    return {
        entries: lines.map(({bucket, count}) => ({
            key: bucket, swatch: BUCKET_CLASSES[bucket], reach: BUCKET_REACH[bucket], line: null,
            label: labels[BUCKET_LABELS[bucket]], count,
            row: bucket === 'unused' ? {icon: '', dashed: true} : NUMBER,
        })),
        notice: usageNotice(labels, index.answer.usagelevel),
        list: unused > 0 ? listing(labels, 'usage', unused) : null,
    };
};

/**
 * The rules lens's legend.
 *
 * @param {object} labels The labels.
 * @param {object} index The insights.
 * @param {string} drawn How the map is drawn: in Columns alone there is a line of the hierarchy.
 * @returns {object} Its body.
 */
const rulesBody = (labels: Labels, index: InsightsIndex, drawn: Drawn): Body => {
    const total = index.answer.rules.length;
    if (total === 0) {
        return {entries: [], notice: labels.hubv2_lens_rules_empty, list: null};
    }
    const counts = rulesLegend(index);
    return {
        entries: [
            {key: 'fire', swatch: MARK_CLASSES.ruled, reach: MARK_REACH.ruled, line: null, label: labels.hubv2_lens_rule_with,
                count: counts.fire, row: {icon: 'fa-diagram-project', dashed: false}},
            {key: 'cannotfire', swatch: MARK_CLASSES.cannotfire, reach: MARK_REACH.cannotfire, line: null,
                label: labels.hubv2_lens_rule_cannotfire, count: counts.cannotfire,
                row: {icon: 'fa-triangle-exclamation', dashed: false}},
            {key: 'counted', swatch: MARK_CLASSES.counted, reach: MARK_REACH.counted, line: drawn === 'columns' ? 'solid' : null,
                label: labels.hubv2_lens_rule_counts, count: null, row: null},
            {key: 'without', swatch: MARK_CLASSES.quiet, reach: MARK_REACH.quiet, line: null,
                label: labels.hubv2_lens_rule_without, count: counts.without, row: NUMBER},
        ],
        notice: '',
        list: listing(labels, 'rules', total),
    };
};

/**
 * The relations lens's legend.
 *
 * @param {object} labels The labels.
 * @param {object} index The insights.
 * @param {boolean} away Whether a line leads to what is not drawn.
 * @param {string} drawn How the map is drawn: a board draws the current one's lines alone.
 * @returns {object} Its body.
 */
const relationsBody = (labels: Labels, index: InsightsIndex, away: boolean, drawn: Drawn): Body => {
    const total = index.answer.pairs.length;
    if (total === 0) {
        return {entries: [], notice: labels.hubv2_lens_pairs_empty, list: null};
    }
    const counts = relationsLegend(index);
    return {
        entries: [
            {key: 'related', swatch: MARK_CLASSES.related, reach: MARK_REACH.related, line: null,
                label: labels.hubv2_lens_related, count: counts.related, row: {icon: 'fa-share-nodes', dashed: false}},
            {key: 'pairs', swatch: '', reach: 0, line: 'dashed', label: labels.hubv2_lens_pairline, count: total, row: null},
            // How many lines that is says nothing: one may stand for several pairs.
            ...(away ? [{key: 'away', swatch: '', reach: 0 as const, line: 'dotted' as const, label: labels.hubv2_lens_pairaway,
                count: null, row: null}] : []),
            {key: 'unrelated', swatch: MARK_CLASSES.quiet, reach: MARK_REACH.quiet, line: null,
                label: labels.hubv2_lens_unrelated, count: counts.unrelated, row: NUMBER},
        ],
        notice: drawn === 'board' ? labels.hubv2_board_lines : '',
        list: listing(labels, 'relations', total),
    };
};

/** A legend before there is an answer. */
const NOTHING: Body = {entries: [], notice: '', list: null};

/**
 * What a lens's legend says once there is an answer.
 *
 * @param {object} labels The labels.
 * @param {string} lens The lens.
 * @param {object} index The insights.
 * @param {string} measure The measure.
 * @param {boolean} away Whether a line of the relations leads to what is not drawn.
 * @param {string} drawn How the map is drawn.
 * @returns {object} Its body.
 */
const bodyOf = (labels: Labels, lens: Lens, index: InsightsIndex, measure: Measure, away: boolean, drawn: Drawn): Body => {
    if (lens === 'usage') {
        return usageBody(labels, index, measure);
    }
    return lens === 'rules' ? rulesBody(labels, index, drawn) : relationsBody(labels, index, away, drawn);
};

/**
 * Whether the legend has something to say, or why not: an answer kept is shown while a newer one is read.
 *
 * @param {object} state The insights.
 * @returns {string} The status.
 */
const statusOf = (state: InsightsState): LegendView['status'] => {
    if (state.status === 'failed') {
        return 'failed';
    }
    return state.index ? 'ready' : 'reading';
};

/**
 * The legend of a lens.
 *
 * @param {object} labels The labels.
 * @param {string} lens The lens.
 * @param {object} state The insights.
 * @param {string} measure What the usage lens counts.
 * @param {boolean} away Whether a line of the relations leads to what is not drawn.
 * @param {string} drawn How the map is drawn.
 * @returns {object|null} The legend, or null without a lens.
 */
export const lensLegend = (labels: Labels, lens: Lens, state: InsightsState, measure: Measure,
    away: boolean = false, drawn: Drawn = 'columns'): LegendView | null => {
    if (lens === 'none') {
        return null;
    }
    // Whoever is told no usage is told of no measure either.
    const measured = lens === 'usage' && state.index?.answer.usagelevel !== 'none';
    const title = labels[measured ? MEASURE_LABELS[measure] : LENS_LABELS[lens]];
    return {
        title,
        about: measured ? fill(labels.hubv2_lens_usageof, title) : '',
        ...(state.index ? bodyOf(labels, lens, state.index, measure, away, drawn) : NOTHING),
        status: statusOf(state),
    };
};

/**
 * Whether there is an answer and it leaves a lens nothing to list, no lens included.
 *
 * @param {object|null} index The insights, null before the first answer.
 * @param {object|null} view The legend.
 * @returns {boolean} Whether it does.
 */
export const listsNothing = (index: InsightsIndex | null, view: LegendView | null): boolean => index !== null && !view?.list;

/**
 * What is announced of a lens: its name, what is counted, each entry with its total, and the notice.
 *
 * @param {object} labels The labels.
 * @param {string} lens The lens.
 * @param {object|null} view Its legend, null without a lens.
 * @returns {string} The words.
 */
export const legendSaid = (labels: Labels, lens: Lens, view: LegendView | null): string => {
    const entries = (view?.entries ?? []).filter((entry) => entry.count !== null)
        .map((entry) => `${entry.label}: ${entry.count}`).join(', ');
    return [labels[specOf(lensAction(lens)).label], view?.about ?? '', entries, view?.notice ?? '']
        .filter((part) => part !== '').join('. ');
};
