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
 * What lies over what on the map.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID, buildGraph} from '../../src/hubv2/graph';
import {LAYERS} from '../../src/hubv2/maplayers';
import {createTree} from '../../src/hubv2/tree';
import type {Framework, StructureNode} from '../../src/hubv2/types';

it('has the frames lowest, then the tree\'s lines, the crowd and the lines of their own', () => {
    const {frames, tree, crowd, lines} = LAYERS;
    expect(frames).toBeLessThan(tree);
    expect(tree).toBeLessThan(crowd);
    expect(crowd).toBeLessThan(lines);
    // The marks and the cards, which come after them in the page, have no number of their own.
    expect(lines).toBe(0);
});

it('is the number of each of the tree\'s lines, that to what is not read too', () => {
    const {edges} = buildGraph({
        tree: createTree({items: [{id: 1, parentid: 0, shortname: 'A'} as StructureNode], total: 2}),
        framework: {id: 1, shortname: 'F'} as Framework, selected: null, related: [],
        labels: {roledescription: '', more: () => ({state: 'more', line: '', action: '', name: ''})},
    });
    expect(edges.map(({source, target, zIndex}) => [source, target, zIndex]))
        .toEqual([[FRAMEWORK_ID, 'c1', LAYERS.tree], [FRAMEWORK_ID, 'm0', LAYERS.tree]]);
});
