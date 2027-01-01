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
 * Tests for the line drawn between two cards as numbers: how near a card counts as the card, where the line leaves the one it began
 * on, how the map moves near an edge, and stops, and on which side of a card what a press on it does is told.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    EDGE_STEP, ROUND, WORDS, cardNear, edgePoint, edgeStep, jointOf, spreadOf, wordsBack, wordsOver,
} from '../../src/hubv2/connector';
import {CARD} from '../../src/hubv2/graph';
import {boxesAt} from './boxes';

// Two cards of a column, 28 px apart as the map has them, and one of the next.
const CARDS = boxesAt({c1: {x: 0, y: 0}, c2: {x: 0, y: CARD.height + 28}, c3: {x: CARD.width + 68, y: 0}});

describe('the card under a point', () => {
    it.each<[string, [number, number], string | null]>([
        ['inside it', [100, 30], 'c1'],
        ['on the half of the dot that stands outside', [CARD.width + 7, CARD.height / 2], 'c1'],
        ['as far beside it as counts', [CARD.width + ROUND, 0], 'c1'],
        ['one pixel further', [CARD.width + ROUND + 1, 0], null],
        ['over it', [10, -ROUND], 'c1'],
        ['between two of a column', [10, CARD.height + 14], null],
        ['beside the next one', [CARD.width + 68 - 6, 20], 'c3'],
    ])('is found %s', (name, [x, y], key) => {
        expect(cardNear({x, y}, CARDS)).toBe(key);
    });

    it('is the nearer of two whose round meets', () => {
        const close = boxesAt({one: {x: 0, y: 0}, other: {x: 0, y: CARD.height + 10}});
        expect(cardNear({x: 5, y: CARD.height + 3}, close)).toBe('one');
        expect(cardNear({x: 5, y: CARD.height + 7}, close)).toBe('other');
    });

    it('is found by its own size', () => {
        const small = boxesAt({low: {x: 0, y: 0, width: 100, height: 40}});
        expect([cardNear({x: 100 + ROUND, y: 20}, small), cardNear({x: 101 + ROUND, y: 20}, small)]).toEqual(['low', null]);
        expect([cardNear({x: 50, y: 40 + ROUND}, small), cardNear({x: 50, y: 41 + ROUND}, small)]).toEqual(['low', null]);
    });
});

describe('where the line leaves its card', () => {
    const box = {x: 100, y: 100, width: 200, height: 100};
    it.each<[string, [number, number], [number, number]]>([
        ['its end side', [500, 150], [300, 150]], ['its other side', [0, 150], [100, 150]],
        ['its foot', [200, 900], [200, 200]], ['its head', [200, -100], [200, 100]],
        ['a corner', [400, 250], [300, 200]],
    ])('is on %s, straight from its middle', (name, [x, y], [atx, aty]) => {
        const at = edgePoint(box, {x, y});
        expect([at?.x, at?.y]).toEqual([expect.closeTo(atx), expect.closeTo(aty)]);
    });

    it('is nowhere for a point inside it', () => {
        expect(edgePoint(box, {x: 200, y: 150})).toBeNull();
        expect(edgePoint(box, {x: 299, y: 150})).toBeNull();
    });
});

describe('how a child is joined to a parent', () => {
    const box = (x: number, y: number) => ({x, y, ...CARD});
    const corners = (path: string): number[][] =>
        [...path.matchAll(/Q(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
    const [half, wide] = [CARD.height / 2, CARD.width];

    it.each<[string, [number, number], [number, number], boolean, number[][]]>([
        // From the child's near side to the parent's far one, half way between.
        ['in the next column, as the hierarchy has it', [wide + 68, 200], [0, 0], false,
            [[wide + 34, 200 + half], [wide + 34, half]]],
        // Round the child: out of its side, between the two, and in at the parent's.
        ['of the same column', [0, 200], [0, 0], false,
            [[-20, 200 + half], [-20, 100 + half], [wide + 20, 100 + half], [wide + 20, half]]],
        ['beside it on the wrong side, under both', [0, 0], [wide + 68, 0], false, [[-20, half], [-20, CARD.height + 10],
            [2 * wide + 88, CARD.height + 10], [2 * wide + 88, half]]],
        ['on a map that grows to the left', [-wide - 68, 200], [0, 0], true, [[-34, 200 + half], [-34, half]]],
    ])('%s', (name, child, parent, rtl, turns) => {
        const joint = jointOf(box(...child), box(...parent), rtl, 1);
        expect(corners(joint.path)).toEqual(turns);
        expect(joint.from).toEqual({x: child[0] + (rtl ? wide : 0), y: child[1] + half});
        expect(joint.to).toEqual({x: parent[0] + (rtl ? 0 : wide), y: parent[1] + half});
    });

    it('goes out and turns as far as the map is drawn large', () => {
        const small = jointOf({x: 0, y: 100, width: 116, height: 36}, {x: 0, y: 0, width: 116, height: 36}, false, 0.5);
        expect(corners(small.path)[0]).toEqual([-10, 118]);
    });
});

describe('the map near an edge of what is seen of it', () => {
    const seen = {left: 0, right: 1000, top: 100, bottom: 700};
    // Cards on every side of it.
    const around = {left: -900, right: 1900, top: -900, bottom: 1900};
    const none = {x: 0, y: 0};

    it('moves the faster the nearer the pointer is, towards what is hidden there', () => {
        expect(edgeStep({x: 500, y: 400}, seen, around)).toEqual(none);
        expect(edgeStep({x: 960, y: 400}, seen, around)).toEqual(none);
        expect(edgeStep({x: 980, y: 400}, seen, around)).toEqual({x: -EDGE_STEP / 2, y: 0});
        expect(edgeStep({x: 1000, y: 400}, seen, around)).toEqual({x: -EDGE_STEP, y: 0});
        expect(edgeStep({x: 10, y: 690}, seen, around)).toEqual({x: EDGE_STEP * 0.75, y: -EDGE_STEP * 0.75});
        expect(edgeStep({x: 500, y: 100}, seen, around)).toEqual({x: 0, y: EDGE_STEP});
    });

    it('moves for no pointer that has left it', () => {
        [{x: 1001, y: 400}, {x: -1, y: 690}, {x: 990, y: 99}].forEach((pointer) =>
            expect(edgeStep(pointer, seen, around)).toEqual(none));
    });

    it('stops once the last card that way is in sight, with some ground after it', () => {
        const cards = {left: 100, right: 955, top: 200, bottom: 600};
        expect(edgeStep({x: 1000, y: 700}, seen, cards)).toEqual({x: -3, y: 0});
        expect(edgeStep({x: 1000, y: 700}, seen, {...cards, right: 952})).toEqual(none);
        expect(edgeStep({x: 0, y: 100}, seen, cards)).toEqual(none);
        expect(edgeStep({x: 0, y: 400}, seen, {...cards, left: 40})).toEqual({x: 8, y: 0});
    });
});

it('takes the cards together as the window has them', () => {
    expect(spreadOf(CARDS, {x: 10, y: 20, zoom: 0.5}, {x: 100, y: 200})).toEqual({
        left: 110, right: 110 + (2 * CARD.width + 68) / 2, top: 220, bottom: 220 + (2 * CARD.height + 28) / 2,
    });
    // One that is larger ends further out.
    expect(spreadOf({...CARDS, ...boxesAt({c4: {x: 0, y: 0, width: 900, height: 700}})}, {x: 0, y: 0, zoom: 1}, {x: 0, y: 0}))
        .toEqual({left: 0, right: 900, top: 0, bottom: 700});
});

describe('what a press on a card does is told', () => {
    const view = {width: 1000, height: 600};
    const tools = {x: 20, y: 540, width: 400, height: 40};
    // A card whose foot leaves the words exactly the room they ask for over the tools.
    const card = {x: 100, y: 540 - WORDS.high - 80, width: 240, height: 80};
    const over = (at: object, more: object = {}, obstacles = [tools], rtl = false): boolean =>
        wordsOver({...card, ...at}, {view: {...view, ...more}, obstacles}, rtl);

    it('under it where there is room, and over it where the map\'s tools stand there', () => {
        expect([over({}), over({y: card.y + 1})]).toEqual([false, true]);
        // Beside the tools there is room to the map's foot, by the side the words begin at.
        expect([over({x: 420, y: card.y + 1}), over({x: 419, y: card.y + 1})]).toEqual([false, true]);
        expect([over({x: 420, y: card.y + 1}, {}, [tools], true), over({x: 484, y: card.y + 1}, {}, [tools], true)])
            .toEqual([true, false]);
    });

    it('up to the card\'s far side where the map ends before the words may, and there is more room that way', () => {
        const back = (x: number, rtl = false): boolean => wordsBack({...card, x}, view.width, rtl);
        expect([back(1000 - WORDS.wide), back(1001 - WORDS.wide)]).toEqual([false, true]);
        expect([back(WORDS.wide - card.width, true), back(WORDS.wide - card.width - 1, true)]).toEqual([false, true]);
        // A map that has no room for them either way.
        expect(wordsBack({x: 10, y: 0, width: 100, height: 40}, 290, false)).toBe(false);
        // What stands in their way is asked of where they are then: a tool under the near side alone, or under the far one.
        const [near, far] = [{x: 960, y: 540, width: 40, height: 40}, {x: 700, y: 540, width: 40, height: 40}];
        expect([over({x: 720, y: card.y + 1}, {}, [near]), over({x: 720, y: card.y + 1}, {}, [far])]).toEqual([false, true]);
    });

    it('over it where what is seen of the map ends', () => {
        expect([over({}, {to: 540}, []), over({}, {to: 539}, [])]).toEqual([false, true]);
    });

    it('on the side with more room where neither has enough', () => {
        // The capsule over the map, and the headings.
        const capsule = {x: 0, y: 40, width: 1000, height: 50};
        const low = {height: 260, to: 260};
        expect(over({y: 100}, low, [capsule])).toBe(false);
        expect(over({y: 150}, low, [capsule])).toBe(true);
        expect(over({y: 110}, {...low, from: 60}, [])).toBe(false);
    });
});
