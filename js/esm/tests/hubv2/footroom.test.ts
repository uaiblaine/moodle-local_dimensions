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
 * Tests for the room the current card's toolbar will take at the foot of a map framed small.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FAR_TIGHT, FAR_WIDTH, comingRoom, footHeight, isPastMap, peekRoom, wholeZoom} from '../../src/hubv2/footroom';
import type {FarFacts} from '../../src/hubv2/footroom';
import {boxesAt} from './boxes';

const FACTS: FarFacts = {comes: true, away: false, opens: false, stacked: false, low: false, coarse: false};

/**
 * A map with its foot, each part of it as wide as told.
 *
 * @param {number} width How wide the map is.
 * @param {Array} parts How wide each thing at the foot is.
 * @param {number} tall How tall each is.
 * @returns {HTMLElement} The map.
 */
const mapOf = (width: number, parts: number[], tall = 40): HTMLElement => {
    const canvas = document.createElement('div');
    canvas.innerHTML = `<div class="local-dimensions-hubv2-mapfoot">${parts.map(() => '<div></div>').join('')}</div>`;
    const foot = canvas.firstElementChild as HTMLElement;
    const sizes: [HTMLElement, number, number][] = [[canvas, width, 540], [foot, width - 32, 40]];
    sizes.forEach(([element, wide, high]) => {
        Object.defineProperty(element, 'clientWidth', {value: wide});
        Object.defineProperty(element, 'clientHeight', {value: high});
    });
    parts.forEach((wide, index) => {
        (foot.children[index] as HTMLElement).getBoundingClientRect = () => ({width: wide, height: tall} as DOMRect);
    });
    return canvas;
};

/** A column so tall that all of it is seen at 40 per cent of the map above, and one that is at 80. */
const TALL = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 1000}});
const LOW = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 400}});

it('is taken by the folded sheet, but of a map in a low window, whose tools it stands beside', () => {
    expect([peekRoom(70, false, true), peekRoom(70, true, false), peekRoom(70, true, true)]).toEqual([70, 70, 0]);
});

it('is past the map what the least zoom does not hold, told once the map stands at that', () => {
    const map = {width: 1000, height: 540, foot: 40};
    const tall = (height: number): {x: number, y: number, width: number, height: number}[] => [{x: 0, y: 0, width: 232, height}];
    // 436 px between the margins, and a board has no headings.
    const [holds, over] = [tall(436 / 0.2), tall(436 / 0.2 + 10)];
    expect([isPastMap(0.2, over, map), isPastMap(0.2, holds, map)]).toEqual([true, false]);
    // Nearer it is a part of the board that is looked at, which nobody takes for all of it.
    expect(isPastMap(0.21, over, map)).toBe(false);
});

describe('the zoom at which all is seen', () => {
    it('is the lesser of what the two sides give, and 1 at the most', () => {
        expect(wholeZoom(Object.values(TALL), {width: 1000, height: 540, foot: 40})).toBeCloseTo((540 - 56 - 72) / 1072);
        const wide = Object.values(boxesAt({f: {x: 0, y: 0}, c1: {x: 2700, y: 0}}));
        expect(wholeZoom(wide, {width: 1000, height: 540, foot: 40})).toBeCloseTo((1000 - 64) / 2932);
        expect(wholeZoom([TALL.f], {width: 1000, height: 540, foot: 40})).toBe(1);
        expect(wholeZoom([], {width: 1000, height: 540, foot: 40})).toBe(1);
    });
});

it('fills one line after another, each as tall as the tallest on it', () => {
    const tall = (...sizes: [number, number][]): number => footHeight(sizes.map(([width, height]) => ({width, height})), 1000);
    expect([tall([400, 40], [300, 34], [284, 48]), tall([400, 40], [300, 34], [285, 48]), tall([1200, 40]), tall()])
        .toEqual([48, 40 + 8 + 48, 40, 0]);
});

describe('the room of the toolbar that comes to the foot', () => {
    it('is none on a map that has it beside its own', () => {
        expect(comingRoom(mapOf(1000, [420]), TALL, FACTS)).toBe(0);
        expect(comingRoom(mapOf(400, [340]), TALL, FACTS)).toBe(42);
        // Its line is the map's own though the legend has another; and it may take the legend's, which goes over both.
        expect(comingRoom(mapOf(604, [343, 466]), TALL, FACTS)).toBe(0);
        expect(comingRoom(mapOf(604, [343, 200]), TALL, FACTS)).toBe(40 + 8);
    });

    it('is asked for as wide as it will be: with the button that opens the children only where the card has lost it', () => {
        // Between the two widths, a mouse's and a finger's.
        const wide = (kind: 'fine' | 'coarse'): number => 343 + 8 + FAR_WIDTH[kind].bare + 32;
        const far = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 1500}});
        const near = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 520}});
        const room = (boxes: typeof far, facts: Partial<FarFacts>): number =>
            comingRoom(mapOf(wide(facts.coarse ? 'coarse' : 'fine'), [343], facts.coarse ? 52 : 40), boxes, {...FACTS, ...facts});
        expect([room(TALL, {opens: true}), room(far, {opens: true}), room(far, {opens: false})]).toEqual([0, 42, 0]);
        expect([room(near, {opens: true, coarse: true}), room(TALL, {opens: true, coarse: true}), room(TALL, {coarse: true})])
            .toEqual([0, 60, 0]);
    });

    it('is none in a low window where both toolbars give way to one line, and as elsewhere where they do not', () => {
        // The map of a phone lying down beside the panel, whose own toolbar gave way: a finger's.
        const low = (width: number, own: number, facts: Partial<FarFacts> = {}): number =>
            comingRoom(mapOf(width, [own], 52), TALL, {...FACTS, coarse: true, low: true, opens: true, ...facts});
        expect([low(450, 246), low(450, 246, {low: false})]).toEqual([0, 60]);
        expect(FAR_TIGHT.coarse).toBeLessThan(FAR_WIDTH.coarse.bare);
    });

    it('is told alike by a second framing, once the toolbar stands there', () => {
        // The map of a page of 1366 pixels beside its tree, with the words in Portuguese; then with the toolbar that came.
        expect(comingRoom(mapOf(604, [343]), TALL, FACTS)).toBe(comingRoom(mapOf(604, [343, 200]), TALL, {...FACTS, away: true}));
    });

    it('is none for a map whose cards keep theirs once all of them are seen', () => {
        expect([comingRoom(mapOf(600, [420]), TALL, FACTS), comingRoom(mapOf(600, [420]), LOW, FACTS)]).toEqual([42, 0]);
        // A finger's leaves its card sooner: at 60 per cent this one's is on it for a mouse.
        const half = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 600}});
        expect([false, true].map((coarse) => comingRoom(mapOf(600, [420]), half, {...FACTS, coarse}))).toEqual([0, 60]);
    });

    it('is none for a card that has none, nor once it has come', () => {
        expect([{comes: false}, {away: true}].map((facts) => comingRoom(mapOf(600, [420]), TALL, {...FACTS, ...facts})))
            .toEqual([0, 0]);
    });

    it('is a finger\'s on a narrow workspace whatever the zoom, but for a low window', () => {
        const narrow = {...FACTS, stacked: true};
        expect([comingRoom(null, LOW, narrow), comingRoom(null, LOW, {...narrow, low: true})]).toEqual([60, 0]);
        expect(comingRoom(null, TALL, FACTS)).toBe(0);
    });
});

it('has the whole of a board nearer, which has no headings, and by what else is said of its map', () => {
    const boxes = [{x: 0, y: 0, width: 400, height: 900}];
    const zoom = (more: object): number => wholeZoom(boxes, {width: 1000, height: 540, foot: 40, ...more});
    expect([zoom({}), zoom({heads: false}), zoom({heads: false, margin: 16, head: 50})])
        .toEqual([(540 - 40 - 64 - 24) / 900, (540 - 40 - 64) / 900, (540 - 40 - 32 - 50) / 900]);
});
