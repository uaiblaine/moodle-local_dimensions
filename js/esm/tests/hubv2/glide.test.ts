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
 * Tests for where the cards of the map and its view are on their way: how each card starts, what is held on the screen, and what
 * goes on being held once that card is there no more.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {anchorOf, between, eased, heirOf, heldView, movedBetween, samePlaces, startsOf, viewBetween} from '../../src/hubv2/glide';
import type {Viewport} from '../../src/hubv2/keynav';
import {boxesAt} from './boxes';

/** A chain: c12 under c1, c121 under c12, all under the structure's card. */
const PARENTS: Record<string, string> = {c1: 'f', c2: 'f', c12: 'c1', c121: 'c12'};
const parentOf = (key: string): string | null => PARENTS[key] ?? null;

describe('the start of each card', () => {
    it('is where it was, and for one that comes where the nearest over it was', () => {
        const to = boxesAt({f: {x: 0, y: 50}, c1: {x: 300, y: 0}, c12: {x: 600, y: 0}, c121: {x: 900, y: 0}, c2: {x: 300, y: 100}});
        expect(startsOf({f: {x: 0, y: 5}, c1: {x: 300, y: 7}, c2: {x: 300, y: 70}}, to, parentOf)).toEqual({
            f: {x: 0, y: 5}, c1: {x: 300, y: 7}, c12: {x: 300, y: 7}, c121: {x: 300, y: 7}, c2: {x: 300, y: 70},
        });
    });

    it('is its own place for one that hangs from nothing that was drawn', () => {
        expect(startsOf({c2: {x: 1, y: 1}}, boxesAt({c1: {x: 300, y: 0}, c2: {x: 300, y: 100}}), () => null))
            .toEqual({c1: {x: 300, y: 0}, c2: {x: 1, y: 1}});
    });

    it('is nothing where every card is at its place, as when one only went away', () => {
        const to = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}});
        expect(startsOf({...to, c2: {x: 300, y: 100}}, to, parentOf)).toBeNull();
        expect(startsOf({...to, c1: {x: 300, y: 1}}, to, parentOf)).not.toBeNull();
    });
});

it('tells the same places from others, by the cards there are too', () => {
    const places = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}});
    expect(samePlaces(places, boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}}))).toBe(true);
    expect(samePlaces(places, boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 1}}))).toBe(false);
    expect(samePlaces(places, boxesAt({f: {x: 0, y: 0}}))).toBe(false);
    expect(samePlaces(boxesAt({f: {x: 0, y: 0}}), places)).toBe(false);
});

it('starts fast, arrives slowly and is where it goes at the end', () => {
    expect([eased(0), eased(1)]).toEqual([0, 1]);
    expect(eased(0.5)).toBeGreaterThan(0.8);
    expect(between({c1: {x: 0, y: 0}}, {c1: {x: 100, y: -40}}, 0.25)).toEqual({c1: {x: 25, y: -10}});
});

describe('the view', () => {
    const seen = ({x, y, zoom}: Viewport, at: {x: number, y: number}): number[] => [x + at.x * zoom, y + at.y * zoom];
    const from: Viewport = {x: 40, y: 10, zoom: 1};

    it('takes back what the held card moves by, at every moment', () => {
        const [start, end] = [{x: 300, y: 100}, {x: 300, y: 900}];
        const to = heldView(from, start, end);
        expect(to).toEqual({x: 40, y: -790, zoom: 1});
        [0, 0.1, 0.5, 0.93, 1].forEach((at) => {
            const now = between({c1: start}, {c1: end}, at).c1;
            expect(seen(viewBetween(from, to, at, {from: start, now, to: end}), now)).toEqual(seen(from, start));
        });
    });

    it('goes its own way besides, on which that card goes straight to where it will be', () => {
        const [start, end, to] = [{x: 300, y: 100}, {x: 300, y: 900}, {x: -60, y: -300, zoom: 0.5}];
        const held = (at: number) => ({from: start, now: between({c1: start}, {c1: end}, at).c1, to: end});
        const last = viewBetween(from, to, 1, held(1));
        [last.x, last.y, last.zoom].forEach((value, index) => expect(value).toBeCloseTo([-60, -300, 0.5][index]));
        // It is there before the card is, which goes on to where it will be seen.
        const early = {...held(1), now: held(0.5).now};
        seen(viewBetween(from, to, 1, early), early.now).forEach((value, index) => expect(value).toBeCloseTo(seen(to, end)[index]));
        // Between the two, and no detour by what the card moved: 800 pixels down.
        const half = seen(viewBetween(from, to, 0.5, held(0.5)), held(0.5).now)[1];
        expect(half).toBeGreaterThan(90);
        expect(half).toBeLessThan(160);
        expect(viewBetween(from, to, 0.5, null)).toEqual({x: -10, y: -145, zoom: 0.75});
    });

    it('ends at the very view it was sent to, which the sum of its parts is a hair from', () => {
        const to = {x: 16, y: 37.6, zoom: 0.2};
        expect(1 + (to.zoom - 1)).not.toBe(0.2);
        expect(viewBetween({x: 30, y: 26, zoom: 1}, to, 1, null)).toEqual(to);
    });
});

describe('the card held where nobody pressed one', () => {
    const boxes = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}, c2: {x: 300, y: 300}, c12: {x: 300, y: 900}});
    const sight = {x: 200, y: 0, width: 500, height: 600};

    const stays = () => false;

    it('is the current one in sight, and else the nearest to the middle of what is seen', () => {
        expect(anchorOf(boxes, sight, 'c1', stays)).toBe('c1');
        expect(anchorOf(boxes, sight, 'c12', stays)).toBe('c2');
        // Of the structure's card the end is seen, and not its middle.
        expect(anchorOf(boxes, sight, 'f', stays)).toBe('c2');
        expect(anchorOf(boxes, sight, null, stays)).toBe('c2');
        expect(anchorOf(boxes, {...sight, y: 5000}, 'c1', stays)).toBeNull();
    });

    it('is none that is moved elsewhere: the nearest of the others, or nobody', () => {
        expect(anchorOf(boxes, sight, 'c1', (key) => key === 'c1')).toBe('c2');
        expect(anchorOf(boxes, sight, null, (key) => key === 'c2')).toBe('c1');
        expect(anchorOf(boxes, sight, 'c1', () => true)).toBeNull();
    });

    it('is moved by another parent or another place beside the others, and with the one it is under', () => {
        const was: [string, string | null][] = [['f', null], ['c1', 'f'], ['c12', 'c1'], ['c121', 'c12'], ['c2', 'f'], ['c3', 'f']];
        const movedBy = (is: [string, string | null][]): string[] =>
            was.map(([key]) => key).filter(movedBetween(new Map(was), new Map(is)));
        const [f, c1, c12, c121, c2, c3] = was;
        expect(movedBy([f, c1, c2, ['c12', 'c2'], c121, c3])).toEqual(['c12', 'c121']);
        expect(movedBy([f, c2, c1, c12, c121, c3])).toEqual(['c1', 'c12', 'c121', 'c2']);
        // Nobody is, where others only come or go.
        expect(movedBy([f, c2, c3])).toEqual([]);
        expect(movedBy([f, ['c9', 'f'], c1, ['c11', 'c1'], c12, c121, c2, c3])).toEqual([]);
    });

    it('leaves it to the nearest over it that is still drawn, in its place unless that is in sight itself', () => {
        const now = boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 4000}, c12: {x: 600, y: 200}, c121: {x: 650, y: 100}});
        const wide = {...sight, width: 900};
        expect(heirOf('c121', now, now, parentOf, wide)).toEqual({key: 'c121', start: {x: 650, y: 100}});
        expect(heirOf('c121', now, boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}, c12: {x: 600, y: 0}}), parentOf, wide))
            .toEqual({key: 'c12', start: {x: 600, y: 200}});
        // Far above what is seen it would take the map there, and nothing would be in sight.
        expect(heirOf('c121', now, boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0}}), parentOf, wide))
            .toEqual({key: 'c1', start: {x: 650, y: 100}});
        expect(heirOf('c121', now, boxesAt({c2: {x: 0, y: 0}}), parentOf, wide)).toBeNull();
    });
});
