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
 * What the appearance window decides of what was chosen in it: what is sent, what each competency has now, what a choice writes
 * over, and the colours that are measured.
 *
 * Only what was changed is sent (bulk.appearancePayload()), so a field nobody touched keeps the value each competency has, one
 * that somebody else gives it meanwhile too. Of one competency, a field that says again what it has is no change either.
 *
 * What is measured is each competency as it would be saved. All of it comes from the tree's own nodes, so nothing is asked of the
 * server.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearancechoice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {APPEARANCE_FIELDS, COLOUR_FIELDS, appearancePayload} from './bulk';
import type {AppearanceName, Choice, FieldEntry} from './bulk';
import {contrastRatio, normalise} from './contrast';
import type {ColourPair, ColourPart} from './contrast';
import type {AppearanceOptions, StructureNode} from './types';

/** The choice of every field. */
export type Choices = Record<AppearanceName, Choice>;

/** The fields that are selects. */
export type SelectName = keyof AppearanceOptions;

/** Every field left as it is. */
export const KEEP_ALL = Object.fromEntries(APPEARANCE_FIELDS.map((name) => [name, {mode: 'keep'}])) as Choices;

/** The field each colour of a pair is. */
export const PART_FIELDS: Record<ColourPart, AppearanceName> = {background: 'bgcolor', text: 'textcolor'};

/**
 * A field's value as it is compared and shown: a colour as the server stores it, a select's option by its label.
 *
 * @param {object} node The competency.
 * @param {string} name The field.
 * @returns {string} The value, '' for none.
 */
export const valueOf = (node: StructureNode, name: AppearanceName): string =>
    (COLOUR_FIELDS.includes(name) ? normalise(node[name]) : node[name]);

/**
 * The value a choice gives.
 *
 * @param {string} name The field.
 * @param {object} choice The choice.
 * @param {object} options The selects' options.
 * @returns {string|null} The value, '' for none; null when it leaves the field as it is, or is no colour.
 */
export const chosenValue = (name: AppearanceName, choice: Choice, options: AppearanceOptions): string | null => {
    if (choice.mode === 'set') {
        return COLOUR_FIELDS.includes(name)
            ? normalise(choice.value) || null : options[name as SelectName][Number(choice.value) - 1] ?? null;
    }
    return choice.mode === 'clear' ? '' : null;
};

/**
 * What is sent. Of one competency, without the fields that would be given what they have.
 *
 * @param {object} choices The choices.
 * @param {object|null} node The one competency; null for several.
 * @param {object} options The selects' options.
 * @returns {Array|null} The entries, none when nothing changes; null while a colour is no colour.
 */
export const changesOf = (choices: Choices, node: StructureNode | null, options: AppearanceOptions): FieldEntry[] | null => {
    const entries = appearancePayload(choices);
    return node && entries
        ? entries.filter(({name}) => {
            const [value, known] = [chosenValue(name, choices[name], options), valueOf(node, name)];
            return COLOUR_FIELDS.includes(name) ? value?.toLowerCase() !== known.toLowerCase() : value !== known;
        }) : entries;
};

/** What several have in a field: each value with how many have it, the most common first, and how many have none. */
export type Now = {values: {value: string, count: number}[], none: number};

/**
 * What several have in a field now.
 *
 * @param {Array} nodes The competencies.
 * @param {string} name The field.
 * @returns {object} The values.
 */
export const nowOf = (nodes: StructureNode[], name: AppearanceName): Now => {
    const counts = new Map<string, number>();
    nodes.forEach((node) => {
        const value = valueOf(node, name);
        counts.set(value, (counts.get(value) ?? 0) + 1);
    });
    const none = counts.get('') ?? 0;
    counts.delete('');
    const values = [...counts].map(([value, count]) => ({value, count}));
    return {values: values.sort((a, b) => b.count - a.count), none};
};

/**
 * How many lose a value of their own to a choice.
 *
 * @param {Array} nodes The competencies.
 * @param {string} name The field.
 * @param {string|null} value The value given, '' for none; null when the field is left as it is.
 * @returns {number} The number.
 */
export const writesOver = (nodes: StructureNode[], name: AppearanceName, value: string | null): number => (value === null ? 0
    : nodes.filter((node) => {
        const known = valueOf(node, name);
        return known !== '' && known.toLowerCase() !== value.toLowerCase();
    }).length);

/** A competency with the two colours it would have. */
export type Coloured = {node: StructureNode, pair: ColourPair};

/**
 * What is measured: each competency as it would be saved, those that lack a colour apart.
 *
 * @param {Array} nodes The competencies.
 * @param {object} given What each colour is given: '' for none, null to leave what each has.
 * @returns {object} Those with both colours, and those without.
 */
export const measuredOf = (
    nodes: StructureNode[],
    given: Record<ColourPart, string | null>,
): {measured: Coloured[], unmeasured: StructureNode[]} => {
    const measured: Coloured[] = [];
    const unmeasured: StructureNode[] = [];
    nodes.forEach((node) => {
        const pair = {background: given.background ?? valueOf(node, 'bgcolor'), text: given.text ?? valueOf(node, 'textcolor')};
        if (pair.background && pair.text) {
            measured.push({node, pair});
        } else {
            unmeasured.push(node);
        }
    });
    return {measured, unmeasured};
};

/**
 * The competencies in the order they are listed: the least readable first. The order is asked for when the window opens and when a
 * colour is settled, never while one is being dragged: the name somebody watches would move.
 *
 * @param {Array} measured Those with both colours.
 * @returns {Array} Their ids.
 */
export const orderOf = (measured: Coloured[]): number[] => measured
    .map(({node, pair}) => ({id: node.id, ratio: contrastRatio(pair.background, pair.text) ?? 0}))
    .sort((a, b) => a.ratio - b.ratio)
    .map(({id}) => id);

/**
 * Those measured now in the order that was settled, one that came since at the end.
 *
 * @param {Array} measured Those with both colours.
 * @param {Array} order The ids as they were settled.
 * @returns {Array} The same, in order.
 */
export const inOrder = (measured: Coloured[], order: number[]): Coloured[] => {
    const places = new Map(order.map((id, index) => [id, index]));
    return [...measured].sort((a, b) => (places.get(a.node.id) ?? order.length) - (places.get(b.node.id) ?? order.length));
};

/** One entry of a select: what it is told by, and what it says. */
export type OptionEntry = {key: string, label: string};

/**
 * The entries of one competency's select: what it has now first, which changes nothing; none, when it has something; then the
 * other options, each by its position. One that reads as what it has is left out.
 *
 * @param {Array} options The options' labels.
 * @param {string} known What it has, '' for nothing.
 * @param {string} nothing The word for nothing.
 * @returns {Array} The entries.
 */
export const optionsOfOne = (options: string[], known: string, nothing: string): OptionEntry[] => [
    {key: 'keep', label: known || nothing},
    ...(known ? [{key: 'clear', label: nothing}] : []),
    ...options.map((label, index) => ({key: `o${index + 1}`, label})).filter(({label}) => label !== known),
];
