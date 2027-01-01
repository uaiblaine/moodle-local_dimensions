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
 * The cards as the library takes them: measured by it, or in a large map told their size beforehand.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CardStep} from '../../src/hubv2/cardstep';
import {CARD} from '../../src/hubv2/graph';
import type {CanvasNode} from '../../src/hubv2/graph';
import {farNodes, sameNodes, sizedNodes, toldNodes} from '../../src/hubv2/mapnodes';
import {MANY} from '../../src/hubv2/mapsize';

/**
 * Some cards, the first the structure's and the last a "load more" one.
 *
 * @param {number} count How many.
 * @returns {Array} The cards.
 */
const cards = (count: number): CanvasNode[] => Array.from({length: count}, (nothing, index) => ({
    id: `c${index}`, type: 'competency', position: {x: 0, y: index * 100}, ...CARD, ariaLabel: `Card ${index}`,
    data: {kind: index === 0 ? 'framework' : (index === count - 1 && 'more') || 'competency'},
    domAttributes: {tabIndex: -1},
}) as unknown as CanvasNode);

const NONE = new Set<string>();
const LIFTED: ReadonlyMap<string, CardStep> = new Map();

describe('cards that are built anew', () => {
    it('are the very objects they were where they say the same, and the same array where all do', () => {
        const before = sizedNodes(cards(3), {}, false);
        expect(sameNodes(cards(3), before)).toBe(before);
        const now = cards(3);
        now[1] = {...now[1], data: {...now[1].data, mark: {line: 'six'}}} as unknown as CanvasNode;
        const next = sameNodes(now, before);
        expect(next.map((node, at) => node === before[at])).toEqual([true, false, true]);
        // What is further down in it counts as well, and what is there no more.
        const again = cards(3);
        again[1] = {...again[1], data: {...again[1].data, mark: {line: 'six'}}} as unknown as CanvasNode;
        expect(sameNodes(again, next)).toBe(next);
        again[1] = {...again[1], data: {...again[1].data, mark: {line: 'two'}}} as unknown as CanvasNode;
        expect(sameNodes(again, next)[1]).toBe(again[1]);
        expect(sameNodes(cards(3), next)[1]).not.toBe(next[1]);
    });

    it('are as they are now where one came, left or moved', () => {
        const before = cards(3);
        expect(sameNodes(cards(3).slice(1), before)).toEqual(before.slice(1));
        const moved = cards(3).map((node) => (node.id === 'c0' ? {...node, position: {x: 9, y: 0}} : node));
        expect(sameNodes(moved, before)[0].position.x).toBe(9);
        expect(sameNodes([before[1], before[0], before[2]], before).map(({id}) => id)).toEqual(['c1', 'c0', 'c2']);
    });
});

describe('a map of two hundred cards', () => {
    const few = cards(MANY);

    it('leaves each to the library to measure, and hands back what it measured', () => {
        const sized = sizedNodes(few, {c3: {width: 232, height: 72}}, false);
        expect(sized[3]).toEqual({...few[3], measured: {width: 232, height: 72}});
        sized.forEach((node, index) => {
            expect(node).not.toHaveProperty('handles');
            expect(node === few[index]).toBe(index !== 3);
        });
    });

    it('has those that stay told already, for the drawing in which one more makes it a large one', () => {
        const told = toldNodes(few, {stop: 'c2', standing: false, kept: new Set(['c2', 'c5']), fingers: LIFTED});
        expect(told.filter(({dragging}) => dragging).map(({id}) => id)).toEqual(['c2', 'c5']);
    });

    it('has the one under a finger told what it showed as that came down, and no other', () => {
        const fingers = new Map<string, CardStep>([['c5', 'whole']]);
        const told = toldNodes(few, {stop: 'c2', standing: false, kept: new Set(['c2', 'c5']), fingers});
        expect(told.filter(({data}) => data.held).map(({id, data}) => [id, data.held])).toEqual([['c5', 'whole']]);
        expect(few[5].data).not.toHaveProperty('held');
    });
});

describe('a map of one more', () => {
    const many = cards(MANY + 1);
    const ends = (rtl: boolean, index: number) =>
        sizedNodes(many, {}, rtl)[index].handles?.map(({type, position, x, y}) => [type, position, x, y]);

    it('is told the size of each, and where its lines end: the parent\'s side first, the other for its children\'s', () => {
        expect(sizedNodes(many, {}, false)[7].measured).toEqual(CARD);
        // Where the library finds them by itself: a pixel wide, centred on the side.
        expect(ends(false, 7)).toEqual([['target', 'left', -0.5, 35.5], ['source', 'right', 231.5, 35.5]]);
        expect(ends(true, 7)).toEqual([['target', 'right', 231.5, 35.5], ['source', 'left', -0.5, 35.5]]);
    });

    it('has a line to the structure\'s card as well, and none from what stands for children that are not read', () => {
        expect(ends(false, 0)).toHaveLength(2);
        expect(ends(false, MANY)).toEqual([['target', 'left', -0.5, 35.5]]);
        expect(ends(true, MANY)).toEqual([['target', 'right', 231.5, 35.5]]);
    });

    it('goes by each card\'s own size', () => {
        const [node] = sizedNodes([{...many[1], width: 196, height: 48}, ...many], {}, false);
        expect(node.measured).toEqual({width: 196, height: 48});
        expect(node.handles?.[1]).toMatchObject({x: 195.5, y: 23.5});
    });

    it('keeps the ones it is told, wherever the map stands, and no other', () => {
        const told = toldNodes(many, {stop: 'c2', standing: false, kept: new Set(['c2', 'c5']), fingers: LIFTED});
        expect(told.filter(({dragging}) => dragging).map(({id}) => id)).toEqual(['c2', 'c5']);
    });
});

describe('the Tab stop', () => {
    const [few, enter] = [cards(5), {...cards(5)[2], data: {kind: 'competency', link: {enter: 'Enter does this'}}}];

    it('is one card\'s, whose object alone changes with it', () => {
        const told = toldNodes(few, {stop: 'c3', standing: false, kept: NONE, fingers: LIFTED});
        expect(told.map(({domAttributes}) => domAttributes?.tabIndex)).toEqual([-1, -1, -1, 0, -1]);
        expect(told.map((node, index) => node === few[index])).toEqual([true, true, true, false, true]);
    });

    it('is told that the keyboard is on it only while it is, and says what Enter does', () => {
        const two = [few[0], enter as unknown as CanvasNode];
        const at = (standing: boolean) => toldNodes(two, {stop: 'c2', standing, kept: NONE, fingers: LIFTED})[1];
        expect(at(true).data).toHaveProperty('standing', true);
        expect(at(false).data).not.toHaveProperty('standing');
        expect(at(false).ariaLabel).toBe('Card 2, Enter does this');
    });
});

describe('the cards from furthest off', () => {
    const data = (depth: number): CanvasNode => ({...cards(3)[1], data: {kind: 'competency', depth}}) as unknown as CanvasNode;
    const all = [cards(3)[0], data(1), data(2), cards(3)[2]];

    it('have those of the first level marked, whose own ring the focus has: they are larger than their boxes', () => {
        expect(farNodes(all, 'blocks').map(({className}) => className ?? null))
            .toEqual([null, 'local-dimensions-hubv2-nodefar', null, null]);
        // The box is the same: it is what everything else measures by.
        expect(farNodes(all, 'blocks')[1]).toMatchObject({position: all[1].position, width: all[1].width, height: all[1].height});
    });

    it('are the same ones at every other step', () => {
        expect([farNodes(all, 'names') === all, farNodes(all, 'whole') === all]).toEqual([true, true]);
    });
});

it('says of a card that was measured how large it is now, and not as it was before the map was arranged in another way', () => {
    const row = {id: 'c1', position: {x: 0, y: 0}, width: 214, height: 48, data: {kind: 'more'}} as unknown as CanvasNode;
    expect(sizedNodes([row], {c1: {width: 232, height: 72}}, false)[0].measured).toEqual({width: 214, height: 48});
    // One the library has not measured is left to it.
    expect(sizedNodes([row], {}, false)[0]).toBe(row);
});
