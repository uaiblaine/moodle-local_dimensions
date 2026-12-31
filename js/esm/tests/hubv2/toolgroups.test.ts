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
import {WHOLE_FROM, opensOnCard, stepOf} from '../../src/hubv2/cardstep';
import {TOOLS_ZOOM, TOOLS_ZOOM_WIDE, ZOOM, farRoom, fitOptions, mapTools, toolbarRoom, toolsAway,
    wholeView} from '../../src/hubv2/toolgroups';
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
        // While a press links two it stays where it is, and does nothing.
        expect(tool('pickarea', {area: {on: false, usable: false}})).toMatchObject({pressed: false, disabled: true});
    });

    it('have relating in a group of its own, at the end, with its word where there is room for it, for a manager', () => {
        const relate = {on: false, usable: true, worded: true};
        expect(groups({relate})[3]).toEqual(['relate']);
        expect(groups({relate: null})).toHaveLength(3);
        expect(tool('relate', {relate})).toMatchObject({name: 'hubv2_relate', word: 'hubv2_relate_short', pressed: false,
            disabled: false});
        expect(tool('relate', {relate: {on: true, usable: false, worded: false}}))
            .toMatchObject({word: undefined, pressed: true, disabled: true});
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

describe('the map\'s tools on a narrow workspace', () => {
    const narrow: Partial<ToolFacts> = {stacked: true, minimap: true};

    it('are three buttons, one of which zooms in without a second finger, and the area\'s where there is a mouse', () => {
        expect(groups(narrow)).toEqual([['zoomout', 'zoomin', 'fit']]);
        expect(groups({...narrow, area: {on: false, usable: true}})).toEqual([['zoomout', 'zoomin', 'fit', 'pickarea']]);
        const relate = {on: false, usable: true, worded: true};
        expect(groups({...narrow, relate})).toEqual([['zoomout', 'zoomin', 'fit', 'relate']]);
        expect(tool('relate', {...narrow, relate})?.word).toBeUndefined();
        expect(tool('zoomin', {...narrow, percent: ZOOM.max * 100})?.disabled).toBe(true);
    });

    it('lead back from the whole tree by the button that led to it', () => {
        expect(tool('fit', narrow)).toMatchObject({name: 'hubv2_fitview', icon: 'fa-maximize'});
        expect(tool('fit', {...narrow, whole: true})).toMatchObject({name: 'hubv2_fitback', icon: 'fa-crosshairs'});
        // On a wide one the per cent and the overview map lead there.
        expect(tool('fit', {whole: true})?.name).toBe('hubv2_fitview');
    });
});

describe('an item\'s toolbar on a map drawn small', () => {
    it('leaves its card where the cards are too small to carry it, sooner on a narrow map than on a wide one', () => {
        expect([TOOLS_ZOOM - 0.01, TOOLS_ZOOM, 1].map((zoom) => toolsAway(zoom, true, false))).toEqual([true, false, false]);
        expect([TOOLS_ZOOM_WIDE - 0.01, TOOLS_ZOOM_WIDE, TOOLS_ZOOM - 0.01].map((zoom) => toolsAway(zoom, false, false)))
            .toEqual([true, false, false]);
    });

    it('is at the foot, on a wide map too, wherever a finger has no button on the card to open it by', () => {
        const zooms = Array.from({length: 81}, (none, index) => (index + 20) / 100);
        const without = zooms.filter((zoom) => !opensOnCard(stepOf(zoom), true));
        expect(without[without.length - 1]).toBeCloseTo(WHOLE_FROM - 0.01);
        expect(without.filter((zoom) => !toolsAway(zoom, false, true))).toEqual([]);
        expect([toolsAway(TOOLS_ZOOM, false, true), toolsAway(0.55, false, false)]).toEqual([false, false]);
    });

    it('has its room over the card, at the size it keeps, and none once it has left it', () => {
        expect([toolbarRoom(1, true, true), toolbarRoom(1, false, false), toolbarRoom(0.5, false, false)]).toEqual([48, 32, 64]);
        expect([toolbarRoom(TOOLS_ZOOM - 0.01, true, true), toolbarRoom(TOOLS_ZOOM_WIDE - 0.01, false, false)]).toEqual([0, 0]);
    });

    it('is given its room before it comes, but where it stands beside the map\'s own, and a mouse\'s takes less', () => {
        expect([farRoom(true, false), farRoom(true, true), farRoom(false, false)]).toEqual([60, 0, 0]);
        expect(farRoom(true, false, false)).toBe(42);
    });
});

describe('the map\'s framing', () => {
    it('leaves the room of what stands at its foot, and never enlarges', () => {
        expect(fitOptions(40)).toEqual({padding: {top: '56px', right: '32px', bottom: '72px', left: '32px'}, maxZoom: 1});
        expect(fitOptions(192).padding).toMatchObject({bottom: '224px'});
        expect(fitOptions(40, null, 16).padding).toEqual({top: '40px', right: '16px', bottom: '56px', left: '16px'});
        // And of what stands under the headings.
        expect(fitOptions(40, null, undefined, 50).padding).toMatchObject({top: '106px', bottom: '72px'});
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

    it('has both on a narrow map: its own margin, and past the last column the widest line with no pixel of it over', () => {
        const beside = {width: 374, cards: 532, over: 100, rtl: false};
        const side = (options: ReturnType<typeof fitOptions>, name: string): number =>
            parseInt((options.padding as Record<string, string>)[name], 10);
        [false, true].forEach((rtl) => {
            const options = fitOptions(40, {...beside, rtl}, 16);
            const [start, end] = [side(options, rtl ? 'right' : 'left'), side(options, rtl ? 'left' : 'right')];
            const zoom = (374 - start - end) / 532;
            expect([start, side(options, 'top'), side(options, 'bottom')]).toEqual([16, 40, 56]);
            expect(end).toBeGreaterThanOrEqual(100 * zoom + 8);
            expect(end - 100 * zoom).toBeLessThan(16);
        });
    });
});

describe('a board', () => {
    it('has the toolbar of the current one at its foot at every zoom, a mouse\'s too, and no room for one over a card', () => {
        [0.2, 0.5, 0.75, 1, 1.5].forEach((zoom) => {
            expect(toolsAway(zoom, false, false, true)).toBe(true);
            expect(toolbarRoom(zoom, false, false, true)).toBe(0);
        });
        // The control: in Columns a card carries it from 50 per cent.
        expect([toolsAway(1, false, false), toolbarRoom(1, false, false)]).toEqual([false, 32]);
    });

    it('is framed with no room for headings, which it has not', () => {
        const top = (heads: boolean): unknown => (fitOptions(40, null, 32, 10, heads).padding as {top: string}).top;
        expect([top(true), top(false)]).toEqual(['66px', '42px']);
    });
});

describe('the view of the whole tree, for the places the cards are going to', () => {
    const cards = (width: number, height: number) => [{x: 0, y: 0, width: 232, height: 72}, {x: width - 232, y: height - 72,
        width: 232, height: 72}];

    // Read off React Flow's own getViewportForBounds() with the same numbers (@xyflow/system 1.0.2).
    it('is the one React Flow frames them in', () => {
        const options = fitOptions(40);
        // By the height: 772 of 900 pixels, in the middle of what the head and the foot leave.
        expect(wholeView(cards(1000, 1544), {width: 1440, height: 900}, options)).toEqual({x: 470, y: 56, zoom: 0.5});
        // Never larger than life, and as far as the map goes at the most.
        expect(wholeView(cards(500, 300), {width: 1440, height: 900}, options)).toEqual({x: 470, y: 300, zoom: 1});
        expect(wholeView(cards(500, 90000), {width: 1440, height: 900}, options).zoom).toBe(ZOOM.min);
    });
});
