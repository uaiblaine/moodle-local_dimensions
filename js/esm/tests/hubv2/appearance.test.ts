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
 * Tests for what the panel says of a competency's appearance, folded and opened.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {appearanceOf} from '../../src/hubv2/appearance';
import type {Labels} from '../../src/hubv2/strings';
import type {StructureNode} from '../../src/hubv2/types';

const labels: Labels = {
    'hubv2_appearance_contrast': '{$a->verdict}, {$a->ratio}:1',
    'contrast_excellent': 'Excellent',
    'contrast_pass': 'Pass',
    'contrast_attention': 'Needs attention',
    'contrast_fail': 'Fail',
    'core_langconfig:decsep': ',',
};

/**
 * A competency.
 *
 * @param {object} fields What differs from a plain one.
 * @returns {object} The node.
 */
const node = (fields: Partial<StructureNode> = {}): StructureNode => ({
    id: 1, parentid: 0, shortname: 'Selecting', idnumber: 'C-1', taxonomy: 'Competency', scale: 'Default', scalevalues: [],
    description: '', coursecount: 0, activitycount: null, templatecount: 0, depth: 0, indent: 0, haschildren: false,
    canmanage: true, ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '',
    bgcolor: '', textcolor: '', ...fields,
});

describe('the appearance', () => {
    it('is nothing when nothing is set, and lists only what is', () => {
        expect(appearanceOf(labels, node())).toEqual({value: '', code: false, colour: '', lines: []});
        expect(appearanceOf(labels, node({tag1: 'Year 1', bgcolor: '#1b7a4b'})).lines.map((line) => line.key))
            .toEqual(['background', 'tag1']);
    });

    it('says how readable two colours are together, in the language\'s own number', () => {
        const said = appearanceOf(labels, node({bgcolor: '#1b7a4b', textcolor: '#ffffff', tag1: 'Year 1'}));
        expect(said.value).toBe('Pass, 5,34:1');
        expect([said.code, said.colour]).toEqual([false, '#1b7a4b']);
        expect(said.lines.map((line) => line.key)).toEqual(['background', 'text', 'contrast', 'tag1']);
    });

    it('gives the one colour there is, else the tags and the type', () => {
        const one = appearanceOf(labels, node({textcolor: '#ffffff', tag1: 'Year 1'}));
        expect([one.value, one.code, one.colour]).toEqual(['#ffffff', true, '#ffffff']);
        const words = appearanceOf(labels, node({tag1: 'Year 1', type: 'Module', bgcolor: 'red;x:url(y)'}));
        expect([words.value, words.code, words.colour]).toEqual(['Year 1, Module', false, '']);
    });
});
