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
 * A competency's appearance as the panel's folded row says it: how readable its two colours are together, the one colour
 * it has, or its tags and type; and what the row lists when it is opened, only what is set.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearance
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {contrastRatio, normalise, ratioText, verdictOf} from './contrast';
import {fillObject} from './strings';
import type {Labels} from './strings';
import type {StructureNode} from './types';

/**
 * The field the whole form is opened at from the appearance window: the first of the two colours, constants::CFIELD_CUSTOMBGCOLOR
 * as core names its field.
 */
export const FORM_SECTION = 'customfield_local_dimensions_custombgcolor';

/** One line of the opened row: its label, its value and, for a colour, the colour. */
export type AppearanceLine = {key: string, label: string, value: string, colour: string};

/** What the panel says of an appearance. */
export type Appearance = {
    // The folded row's value, '' when nothing is set.
    value: string,
    // Whether the value is written left to right in every language: a colour's code.
    code: boolean,
    // The colour of the swatch beside it, '' for none.
    colour: string,
    lines: AppearanceLine[],
};

/**
 * What the panel says of a competency's appearance.
 *
 * @param {object} labels The labels.
 * @param {object} node The competency.
 * @returns {object} What to say; no line when nothing is set.
 */
export const appearanceOf = (labels: Labels, node: StructureNode): Appearance => {
    const background = normalise(node.bgcolor);
    const text = normalise(node.textcolor);
    const ratio = background && text ? contrastRatio(background, text) : null;
    const contrast = ratio === null ? '' : fillObject(labels.hubv2_appearance_contrast, {
        verdict: labels[`contrast_${verdictOf(ratio)}`],
        ratio: ratioText(ratio, 2, labels['core_langconfig:decsep']),
    });
    const lines: AppearanceLine[] = [
        {key: 'background', label: labels.custombgcolor, value: background, colour: background},
        {key: 'text', label: labels.customtextcolor, value: text, colour: text},
        {key: 'contrast', label: labels.contrast_ratio, value: contrast, colour: ''},
        {key: 'tag1', label: labels.hubv2_tag1, value: node.tag1, colour: ''},
        {key: 'tag2', label: labels.hubv2_tag2, value: node.tag2, colour: ''},
        {key: 'type', label: labels.hubv2_type, value: node.type, colour: ''},
    ].filter((line) => line.value !== '');
    const words = lines.filter((line) => line.key === 'tag1' || line.key === 'tag2' || line.key === 'type');
    const colour = background || text;
    return {
        value: contrast || colour || words.map((line) => line.value).join(', '),
        code: contrast === '' && colour !== '',
        colour,
        lines,
    };
};
