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
 * Tests for what the map's toolbar holds, and for how the map is framed over its foot.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Labels} from '../../src/hubv2/strings';
import {ZOOM, fitOptions, mapTools} from '../../src/hubv2/toolgroups';
import type {ToolFacts} from '../../src/hubv2/toolgroups';

const labels = new Proxy({'hubv2_zoomnow': '{$a}%. Back to 100%', 'hubv2_zoomtip': '{$a} (wheel)'} as Labels,
    {get: (words, key) => words[key as string] ?? String(key)});
const FACTS: ToolFacts = {percent: 90, minimap: false, alone: true, expand: 'enabled', collapse: 'enabled'};

/**
 * The ids of the groups.
 *
 * @param {object} extra Facts to override.
 * @returns {Array} The ids by group.
 */
const groups = (extra: Partial<ToolFacts> = {}): string[][] =>
    mapTools(labels, {...FACTS, ...extra}).map((group) => group.map((tool) => tool.id));

/**
 * One tool.
 *
 * @param {string} id The tool.
 * @param {object} extra Facts to override.
 * @returns {object} The tool.
 */
const tool = (id: string, extra: Partial<ToolFacts> = {}) =>
    mapTools(labels, {...FACTS, ...extra}).flat().find((one) => one.id === id);

describe('the map\'s tools', () => {
    it('are the zoom, the view and, with the map alone, the whole tree', () => {
        const view = [['zoomout', 'percent', 'zoomin'], ['fit', 'minimap']];
        expect(groups()).toEqual([...view, ['expandall', 'collapseall']]);
        // The tree's own head has the two beside the map.
        expect(groups({alone: false})).toEqual(view);
    });

    it('have picking by area after the overview map, where it is offered', () => {
        expect(groups({area: {on: false, usable: true}})[1]).toEqual(['fit', 'minimap', 'pickarea']);
        expect(groups({area: null})[1]).toEqual(['fit', 'minimap']);
        expect(tool('pickarea', {area: {on: true, usable: true}})).toMatchObject({pressed: true, disabled: false});
        // While a new parent is being picked it stays where it is, and does nothing.
        expect(tool('pickarea', {area: {on: false, usable: false}})).toMatchObject({pressed: false, disabled: true});
    });

    it('leave out a group with nothing in it: a separator would part nothing', () => {
        expect(groups({expand: 'hidden', collapse: 'hidden'})).toHaveLength(2);
        expect(groups({expand: 'hidden'})[2]).toEqual(['collapseall']);
    });

    it('say the zoom, and how else it changes', () => {
        expect(tool('percent')).toMatchObject({text: '90%', name: '90%. Back to 100%', tip: 'hubv2_zoomreset'});
        expect(tool('zoomin')).toMatchObject({name: 'hubv2_zoomin', tip: 'hubv2_zoomin (wheel)'});
        expect(tool('minimap', {minimap: true})?.pressed).toBe(true);
        expect(tool('fit')?.pressed).toBeUndefined();
    });

    it('do nothing at the ends of the zoom, nor "Expand all" while it runs', () => {
        const ends = [ZOOM.min * 100, ZOOM.max * 100];
        expect(ends.map((percent) => tool('zoomout', {percent})?.disabled)).toEqual([true, false]);
        expect(ends.map((percent) => tool('zoomin', {percent})?.disabled)).toEqual([false, true]);
        expect(tool('expandall', {expand: 'disabled'})?.disabled).toBe(true);
        expect(tool('expandall')?.disabled).toBe(false);
    });
});

describe('the map\'s framing', () => {
    it('leaves the room of what stands at its foot, and never enlarges', () => {
        expect(fitOptions(40)).toEqual({padding: {top: '56px', right: '32px', bottom: '72px', left: '32px'}, maxZoom: 1});
        expect(fitOptions(192).padding).toMatchObject({bottom: '224px'});
    });

    it('leaves past the last column what the widest line takes there at the zoom it comes to, on the tree\'s growing side', () => {
        // Two columns of 532 and an arc 83 past them, in a map 312 wide: at 44 % the arc takes 37 of its pixels, and 8 are left.
        const beside = {width: 312, cards: 532, over: 83, rtl: false};
        const right = parseInt(String((fitOptions(40, beside).padding as {right: string}).right), 10);
        expect(fitOptions(40, beside).padding).toEqual({top: '56px', right: '45px', bottom: '72px', left: '32px'});
        const zoom = (312 - 32 - right) / 532;
        expect(right).toBeGreaterThanOrEqual(83 * zoom + 8);
        expect(fitOptions(40, {...beside, rtl: true}).padding).toEqual({top: '56px', right: '32px', bottom: '72px', left: '45px'});
        // Never enlarged, so no more than the arc itself; and nothing where the margin holds it, or before the map is measured.
        expect(fitOptions(40, {...beside, width: 4000}).padding).toMatchObject({right: '91px'});
        [{over: 0}, {over: 20}, {width: 0, cards: 0, over: 0}].forEach((less) =>
            expect(fitOptions(40, {...beside, ...less}).padding).toMatchObject({right: '32px', left: '32px'}));
    });
});
