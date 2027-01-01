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
 * Tests for the mode that links two: each act on each verdict in each state, how many Escapes lead out of each, and who may.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {escapeUse} from '../../src/hubv2/escape';
import {aimWords, linkSays, lookOf, looksIn, pointedWay, quietAt, step, verdictOf} from '../../src/hubv2/linkmode';
import type {Does, LinkAct, LinkFacts, LinkLook, LinkMode} from '../../src/hubv2/linkmode';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import {ROOT} from '../../src/hubv2/tree';

const labels = {...Object.fromEntries(KEYS.map((key) => [key, key])), 'hubv2_relate_second': 'then {$a}',
    'hubv2_relate_secondkeys': 'Enter then {$a}', 'hubv2_reparent_second': 'parent of {$a}', 'hubv2_drag_into': 'under {$a}',
    'hubv2_reparent_secondkeys': 'Enter on the parent of {$a}', 'hubv2_reparent_child': 'child of {$a} already',
    'hubv2_reparent_enter': 'Enter: parent of {$a}', 'hubv2_reparent_entertop': 'Enter: {$a} to the top'} as unknown as Labels;

// 1 and 2 are related, 9 is on its way elsewhere; 1 and 3 are not related.
const FACTS: LinkFacts = {may: true, moving: (id) => id === 9,
    related: (a, b) => [a, b].sort((one, other) => one - other).join() === '1,2',
    // 1 and 2 at the top level, 3 in 1, 4 in 3 and 5 in 2; nobody told of 7.
    parentOf: (id) => new Map([[1, ROOT], [2, ROOT], [3, 1], [4, 3], [5, 2], [9, ROOT]]).get(id) ?? null,
    inside: (id, above) => id === above || [[3, 1], [4, 1], [4, 3], [5, 2]].some(([one, over]) => one === id && over === above)};
const nameOf = (id: number): string => `C${id}`;
const NOBODY: LinkMode = {kind: 'relate', first: null};
const ONE: LinkMode = {kind: 'relate', first: 1};
const OFF: LinkMode = null;

describe('an act', () => {
    // What each state is, what happens, who is chosen after it ('off' once the mode is over) and what the workspace does.
    it.each<[string, LinkMode, LinkAct, number | null | 'off', Does | null]>([
        ['begins with nobody', OFF, {act: 'begin', kind: 'relate', first: null}, null, {does: 'begun', first: null}],
        ['begins with one', OFF, {act: 'begin', kind: 'relate', first: 3}, 3, {does: 'begun', first: 3}],
        ['begins without one that is on its way', OFF, {act: 'begin', kind: 'relate', first: 9}, null,
            {does: 'begun', first: null}],
        ['begins again, with another', ONE, {act: 'begin', kind: 'relate', first: 3}, 3, {does: 'begun', first: 3}],
        ['press, while it is off, is nobody\'s', OFF, {act: 'press', id: 1}, 'off', null],
        // The first.
        ['press chooses the first', NOBODY, {act: 'press', id: 1}, 1, {does: 'choose', id: 1}],
        ['press refuses the structure as the first', NOBODY, {act: 'press', id: ROOT}, null,
            {does: 'refuse', why: 'structure', id: ROOT}],
        ['press refuses one on its way as the first', NOBODY, {act: 'press', id: 9}, null, {does: 'refuse', why: 'moving', id: 9}],
        // The second.
        ['press relates the two, and lets go of the first', ONE, {act: 'press', id: 3}, null, {does: 'write', a: 1, b: 3}],
        ['press on two related already opens their line, and keeps the first', ONE, {act: 'press', id: 2}, 1,
            {does: 'line', a: 1, b: 2}],
        ['press on the first lets go of it', ONE, {act: 'press', id: 1}, null, {does: 'letgo', id: 1}],
        ['press refuses the structure as the second, and keeps the first', ONE, {act: 'press', id: ROOT}, 1,
            {does: 'refuse', why: 'structure', id: ROOT}],
        ['press refuses one on its way as the second, and keeps the first', ONE, {act: 'press', id: 9}, 1,
            {does: 'refuse', why: 'moving', id: 9}],
        // The line.
        ['undoing the relation of the first lets go of it, as a success does', ONE, {act: 'undone', pair: [2, 1]}, null, null],
        ['undoing another relation keeps the first', ONE, {act: 'undone', pair: [2, 3]}, 1, null],
        ['undoing with nobody chosen changes nothing', NOBODY, {act: 'undone', pair: [2, 1]}, null, null],
        ['leaving the line keeps the first and says it again', ONE, {act: 'left'}, 1, {does: 'say'}],
        ['leaving a line with nobody chosen says nothing', NOBODY, {act: 'left'}, null, null],
        // What is gone.
        ['the first that is gone is let go of', ONE, {act: 'gone', ids: [7, 1]}, null, null],
        ['another that is gone is not', ONE, {act: 'gone', ids: [7]}, 1, null],
        // The ends.
        ['an Escape lets go of the first', ONE, {act: 'back'}, null, {does: 'letgo', id: 1}],
        ['an Escape with nobody chosen ends it', NOBODY, {act: 'back'}, 'off', {does: 'ended', kind: 'relate'}],
        ['the end is one with somebody chosen too', ONE, {act: 'end'}, 'off', {does: 'ended', kind: 'relate'}],
        ['the end of what is off is nothing', OFF, {act: 'end'}, 'off', null],
    ])('%s', (name, mode, act, first, does) => {
        const after = step(mode, act, FACTS);
        expect([after.mode === null ? 'off' : after.mode.first, after.does]).toEqual([first, does]);
    });

    it('of a reader begins nothing and relates nobody, where a manager\'s does', () => {
        const acts: LinkAct[] = [{act: 'begin', kind: 'relate', first: null}, {act: 'press', id: 1}, {act: 'press', id: 3}];
        /**
         * What the acts do, one after another.
         *
         * @param {boolean} may Whether the viewer manages the structure.
         * @returns {Array} What is done.
         */
        const run = (may: boolean): (Does | null)[] => {
            let mode: LinkMode = null;
            return acts.map((act) => {
                const after = step(mode, act, {...FACTS, may});
                mode = after.mode;
                return after.does;
            });
        };
        expect(run(true).map((does) => does?.does)).toEqual(['begun', 'choose', 'write']);
        expect(run(false)).toEqual([null, null, null]);
        // Nor with a mode that was on already.
        expect(step(ONE, {act: 'press', id: 3}, {...FACTS, may: false})).toEqual({mode: null, does: null});
    });
});

// A line drawn from 4 while 1 was chosen, and while nobody was; the search it was dropped into; and that of the button.
const DRAWN: LinkMode = {kind: 'relate', first: 4, before: 1};
const DRAWN_ALONE: LinkMode = {kind: 'relate', first: 4, before: null};
const DROPPED: LinkMode = {...DRAWN, search: true};
const SEARCHED: LinkMode = {...ONE, search: true};
const SEARCHED_ALONE: LinkMode = {...NOBODY, search: true};

describe('a line drawn from an item, or the search', () => {
    // Who is chosen after it, whom "Relate another" offers, whether the search is open, and what the workspace does.
    it.each<[string, LinkMode, LinkAct, [number | null, number | null, boolean], Does | null]>([
        // The line.
        ['a line drawn chooses whom it is drawn from', ONE, {act: 'draw', id: 4}, [4, null, false], {does: 'draw', id: 4}],
        ['none is drawn from the structure, which is refused', ONE, {act: 'draw', id: ROOT}, [1, null, false],
            {does: 'refuse', why: 'structure', id: ROOT}],
        ['nor from one on its way', NOBODY, {act: 'draw', id: 9}, [null, null, false], {does: 'refuse', why: 'moving', id: 9}],
        ['let go of on another relates the two', DRAWN, {act: 'drop', id: 3}, [null, 4, false], {does: 'write', a: 4, b: 3}],
        ['on one related to it opens their line, and keeps it', {...DRAWN, first: 2}, {act: 'drop', id: 1}, [2, null, false],
            {does: 'line', a: 2, b: 1}],
        ['on the structure is refused, and gives back who was chosen', DRAWN, {act: 'drop', id: ROOT}, [1, null, false],
            {does: 'refuse', why: 'structure', id: ROOT}],
        ['given up gives back who was chosen', DRAWN, {act: 'giveup'}, [1, null, false], {does: 'say'}],
        ['given up gives back that nobody was', DRAWN_ALONE, {act: 'giveup'}, [null, null, false], {does: 'letgo', id: 4}],
        ['a drop that no line was drawn for relates nobody', ONE, {act: 'drop', id: 3}, [1, null, false], null],
        // The search.
        ['let go of on nothing opens the search for it', DRAWN, {act: 'search'}, [4, null, true], {does: 'search'}],
        ['whose end gives back who was chosen', DROPPED, {act: 'closed'}, [1, null, false], {does: 'say'}],
        ['the search of the button keeps who is chosen', ONE, {act: 'search'}, [1, null, true], {does: 'search'}],
        ['and so does its end', SEARCHED, {act: 'closed'}, [1, null, false], null],
        ['a hit is the first while nobody is chosen, and the search stays', SEARCHED_ALONE, {act: 'hit', id: 3}, [3, null, true],
            {does: 'choose', id: 3}],
        ['a hit relates, and the first stays for the next one', SEARCHED, {act: 'hit', id: 3}, [1, 1, true],
            {does: 'write', a: 1, b: 3}],
        ['the end of a search that related lets go of it', {...SEARCHED, made: true, last: 1}, {act: 'closed'}, [null, 1, false],
            null],
        ['of the search of a line too', {...DROPPED, made: true, last: 4}, {act: 'closed'}, [null, 4, false], null],
        ['a hit that is related already opens the line, and closes the search', SEARCHED, {act: 'hit', id: 2}, [1, null, false],
            {does: 'line', a: 1, b: 2}],
        ['a hit on its way is refused, and the search stays', SEARCHED, {act: 'hit', id: 9}, [1, null, true],
            {does: 'refuse', why: 'moving', id: 9}],
        ['a hit of a search that is not open is nobody\'s', ONE, {act: 'hit', id: 3}, [1, null, false], null],
        ['an Escape ends the search first', DROPPED, {act: 'back'}, [1, null, false], {does: 'say'}],
        ['a press on an item meanwhile finds what the end of the search leaves', DROPPED, {act: 'press', id: 3}, [null, 1, false],
            {does: 'write', a: 1, b: 3}],
        // Another for the last one.
        ['a press that relates leaves the first to be offered again', ONE, {act: 'press', id: 3}, [null, 1, false],
            {does: 'write', a: 1, b: 3}],
        ['and so does one taken for related whose line nothing draws', ONE, {act: 'unlined', a: 1, b: 2}, [null, 1, false],
            {does: 'write', a: 1, b: 2}],
        ['and so does an undoing in its line', ONE, {act: 'undone', pair: [1, 2]}, [null, 1, false], null],
        ['another for the last one chooses it', {...NOBODY, last: 3}, {act: 'another'}, [3, 3, false], {does: 'choose', id: 3}],
        ['with no last one it is nothing', NOBODY, {act: 'another'}, [null, null, false], null],
        ['nor with somebody chosen', {...ONE, last: 3}, {act: 'another'}, [1, 3, false], null],
        // What is gone meanwhile.
        ['whom a line was drawn from, gone, ends its search', DROPPED, {act: 'gone', ids: [4]}, [null, null, false], null],
        ['the last one, gone, is not offered', {...NOBODY, last: 3}, {act: 'gone', ids: [3]}, [null, null, false], null],
    ])('%s', (name, mode, act, seen, does) => {
        const after = step(mode, act, FACTS);
        expect([after.mode?.first, after.mode?.last ?? null, after.mode?.search ?? false]).toEqual(seen);
        expect(after.does).toEqual(does);
    });

    it('gives back nobody who is gone by then', () => {
        const {mode} = step(DROPPED, {act: 'gone', ids: [1]}, FACTS);
        expect([mode?.first, mode?.search]).toEqual([4, true]);
        expect(step(mode, {act: 'closed'}, FACTS).mode?.first).toBeNull();
    });

    it.each<[string, LinkMode, LinkAct]>([
        ['line', DRAWN, {act: 'drop', id: 3}], ['line begun', NOBODY, {act: 'draw', id: 4}],
        ['hit', SEARCHED, {act: 'hit', id: 3}], ['search', ONE, {act: 'search'}],
        ['last one', {...NOBODY, last: 3}, {act: 'another'}],
    ])('of a reader does nothing, where a manager\'s does: the %s', (name, mode, act) => {
        expect(step(mode, act, FACTS).does).not.toBeNull();
        expect(step(mode, act, {...FACTS, may: false})).toEqual({mode: null, does: null});
    });
});

describe('the Escapes that lead out', () => {
    it.each<[string, LinkMode, boolean, string[]]>([
        ['with nobody chosen', NOBODY, false, ['mode']],
        ['with the first chosen', ONE, false, ['first', 'mode']],
        ['with the line of a pair open', ONE, true, ['line', 'first', 'mode']],
        ['with a line open and nobody chosen', NOBODY, true, ['line', 'mode']],
    ])('are one for each thing: %s', (name, start, open, uses) => {
        let [mode, line] = [start, open];
        const seen: (string | null)[] = [];
        while (mode !== null || line) {
            const use = escapeUse({layer: false, field: false, line, first: mode !== null && mode.first !== null,
                mode: mode !== null, area: false, picks: true, expanded: true});
            seen.push(use);
            if (use === 'line') {
                line = false;
                mode = step(mode, {act: 'left'}, FACTS).mode;
            } else {
                mode = step(mode, {act: 'back'}, FACTS).mode;
            }
        }
        expect(seen).toEqual(uses);
    });
});

describe('what is said', () => {
    it.each([
        ['nobody chosen', null, 'press', false, 'hubv2_relate_startpress'],
        ['nobody chosen, where a line can be drawn', null, 'draw', false, 'hubv2_relate_start'],
        ['nobody chosen, by the keys', null, 'keys', false, 'hubv2_relate_startkeys'],
        ['one chosen', 'A', 'press', false, 'then A'],
        ['one chosen, where a line can be drawn', 'A', 'draw', false, 'then A'],
        ['one chosen, by the keys', 'A', 'keys', false, 'Enter then A'],
        // Its Escape closes the search and lets go of nobody.
        ['one chosen, by the keys in the search', 'A', 'keys', true, 'then A'],
        ['nobody chosen, by the keys in the search', null, 'keys', true, 'hubv2_relate_startpress'],
        ['nobody chosen, with a mouse in the search', null, 'draw', true, 'hubv2_relate_start'],
    ] as const)('with %s', (name, first, way, searching, words) => {
        expect(linkSays(labels, 'relate', first, way, searching)).toBe(words);
    });

    it.each<[string, LinkMode, number, string | null, string, string]>([
        ['the one chosen', ONE, 1, 'first', '', 'hubv2_link_first, hubv2_link_chosen'],
        ['one that can be the second', ONE, 3, 'open', 'hubv2_relate_press', ''],
        ['one related already', ONE, 2, 'related', 'hubv2_relate_already', ''],
        ['the structure', ONE, ROOT, 'refused', 'hubv2_relate_structure', 'hubv2_relate_structure'],
        ['the structure, with nobody chosen', NOBODY, ROOT, 'refused', 'hubv2_relate_structure', 'hubv2_relate_structure'],
        ['one on its way', ONE, 9, 'refused', 'hubv2_moving', 'hubv2_moving'],
        ['any other, with nobody chosen', NOBODY, 3, null, '', ''],
    ])('of %s', (name, mode, id, look, words, said) => {
        const seen = lookOf(labels, mode as NonNullable<LinkMode>, id, FACTS, nameOf);
        expect([seen?.look ?? null, seen?.words ?? '', seen?.said ?? '']).toEqual([look, words, said]);
        // How it looks before the press is what the press does.
        const does = step(mode, {act: 'press', id}, FACTS).does?.does;
        expect(does).toBe({first: 'letgo', open: 'write', related: 'line', refused: 'refuse', none: 'choose'}[look ?? 'none']);
        expect(verdictOf(mode as NonNullable<LinkMode>, id, FACTS).kind === 'refused').toBe(look === 'refused');
    });
});

it.each([[true, true, 'draw'], [true, false, 'press'], [false, true, 'press']] as const)(
    'has a line to draw with a map and a mouse alone: %s, %s', (map, mouse, way) => {
        expect(pointedWay(map, mouse)).toBe(way);
    });

it('tells how every item looks from whom the one chosen is related to, and nothing while it is off', () => {
    const looks = looksIn(labels, ONE, FACTS, nameOf);
    expect([1, 2, 3, 9, ROOT].map((id) => looks?.(id)?.look)).toEqual(['first', 'related', 'open', 'refused', 'refused']);
    expect(looksIn(labels, OFF, FACTS, nameOf)).toBeNull();
});

// Changing parents: 3, which is in 1 and has 4, was chosen; one begun for a single move; and a line drawn from 5 meanwhile.
const UP: LinkMode = {kind: 'parent', first: null};
const CHILD: LinkMode = {kind: 'parent', first: 3};
const LONE: LinkMode = {...CHILD, once: true};
const TAKEN: LinkMode = {kind: 'parent', first: 5, before: 3};
const ASKING: LinkMode = {...CHILD, search: true};

describe('changing the parent', () => {
    // What a press on each item comes to: why it is refused, or what is done.
    it.each<[string, LinkMode, number, string | null, Does | null, string]>([
        ['a competency is the new parent', CHILD, 2, null, {does: 'move', id: 3, parent: 2}, 'under C2'],
        ['one that is the child\'s sibling\'s child too', CHILD, 5, null, {does: 'move', id: 3, parent: 5}, 'under C5'],
        ['the structure is the top level', CHILD, ROOT, null, {does: 'move', id: 3, parent: ROOT}, 'hubv2_drag_intotop'],
        ['one of the child\'s own branch is refused', CHILD, 4, 'inside', {does: 'refuse', why: 'inside', id: 4},
            'hubv2_drag_self'],
        ['the parent it has is refused, by its name', CHILD, 1, 'parent', {does: 'refuse', why: 'parent', id: 1},
            'child of C1 already'],
        ['the top level is refused to one that is there', {...CHILD, first: 1}, ROOT, 'attop',
            {does: 'refuse', why: 'attop', id: ROOT}, 'hubv2_reparent_attop'],
        ['one whose move is out is refused', CHILD, 9, 'moving', {does: 'refuse', why: 'moving', id: 9}, 'hubv2_moving'],
        ['and so is every one while the child\'s own is', {...CHILD, first: 9}, 2, 'moving',
            {does: 'refuse', why: 'moving', id: 2}, 'hubv2_moving'],
        ['the structure is no child', UP, ROOT, 'rootless', {does: 'refuse', why: 'rootless', id: ROOT}, 'hubv2_reparent_root'],
        ['nor is one whose move is out', UP, 9, 'moving', {does: 'refuse', why: 'moving', id: 9}, 'hubv2_moving'],
        ['any other is the child', UP, 3, null, {does: 'choose', id: 3}, 'under C3'],
        ['the child itself is let go of', CHILD, 3, null, {does: 'letgo', id: 3}, ''],
        // Whose child it is nobody here knows, so nobody knows what the move is from: the move above it may still be landing.
        ['one nobody told the parent of waits, whatever is pressed', {...CHILD, first: 7}, 2, 'moving',
            {does: 'refuse', why: 'moving', id: 2}, 'hubv2_moving'],
    ])('%s', (name, mode, id, why, does, words) => {
        const verdict = verdictOf(mode as NonNullable<LinkMode>, id, FACTS);
        expect(verdict.kind === 'refused' ? verdict.why : null).toBe(why);
        const after = step(mode, {act: 'press', id}, FACTS);
        expect(after.does).toEqual(does);
        expect(aimWords(labels, 'parent', verdict, {id, name: `C${id}`}, false)).toBe(words);
        // A refusal keeps the child: the next press is the correction.
        expect(after.mode?.first).toBe({refuse: mode?.first, choose: id}[does?.does as string] ?? null);
    });

    // Who is chosen after it ('off' once the mode is over), whether "Move to" has the person, and what the workspace does.
    it.each<[string, LinkMode, LinkAct, [number | null | 'off', boolean], Does | null]>([
        ['a move lets go of the child, and nobody is offered again', CHILD, {act: 'press', id: 2}, [null, false],
            {does: 'move', id: 3, parent: 2}],
        ['one that was begun for it alone ends with it', LONE, {act: 'press', id: 2}, ['off', false],
            {does: 'move', id: 3, parent: 2}],
        ['a refusal does not end that one', LONE, {act: 'press', id: 1}, [3, false], {does: 'refuse', why: 'parent', id: 1}],
        ['nor does letting go of the child', LONE, {act: 'press', id: 3}, [null, false], {does: 'letgo', id: 3}],
        ['begins for one alone', OFF, {act: 'begin', kind: 'parent', first: 3, once: true}, [3, false], {does: 'begun', first: 3}],
        // The line.
        ['a line begins on the child', CHILD, {act: 'draw', id: 5}, [5, false], {does: 'draw', id: 5}],
        ['none begins on the structure', CHILD, {act: 'draw', id: ROOT}, [3, false], {does: 'refuse', why: 'rootless', id: ROOT}],
        ['let go of on another gives it that parent', TAKEN, {act: 'drop', id: 1}, [null, false], {does: 'move', id: 5, parent: 1}],
        ['on the structure the top level', TAKEN, {act: 'drop', id: ROOT}, [null, false], {does: 'move', id: 5, parent: ROOT}],
        ['on its parent it is refused, and gives back who was chosen', TAKEN, {act: 'drop', id: 2}, [3, false],
            {does: 'refuse', why: 'parent', id: 2}],
        ['on nothing "Move to" is asked for it, and nothing is made', TAKEN, {act: 'search'}, [5, true], {does: 'places', id: 5}],
        ['whose end with nothing done gives back who was chosen', {...TAKEN, search: true}, {act: 'closed'}, [3, false],
            {does: 'say'}],
        ['and whose place given lets go of all', {...TAKEN, search: true}, {act: 'placed', id: 5}, [null, false], null],
        // "Move to" by its button.
        ['its button asks it for the child', CHILD, {act: 'search'}, [3, true], {does: 'places', id: 3}],
        ['and for nobody while nobody is chosen', UP, {act: 'search'}, [null, false], null],
        ['closed, the child is still chosen', ASKING, {act: 'closed'}, [3, false], null],
        ['a place given in it lets go of the child', ASKING, {act: 'placed', id: 3}, [null, false], null],
        ['and ends the one begun for it alone', {...LONE, search: true}, {act: 'placed', id: 3}, ['off', false], null],
        ['a place given to another keeps the child', CHILD, {act: 'placed', id: 5}, [3, false], null],
        ['from it the person goes back to the panes with the child', ASKING, {act: 'pick', id: 3}, [3, false], {does: 'say'}],
        ['and, after the question of a move, with that one', UP, {act: 'pick', id: 5}, [5, false], {does: 'say'}],
        ['an Escape beside it ends it alone', ASKING, {act: 'back'}, [3, false], null],
        // What is the other kind's alone.
        ['no relation is undone here', CHILD, {act: 'undone', pair: [3, 5]}, [3, false], null],
        ['no hit is taken', ASKING, {act: 'hit', id: 5}, [3, true], null],
        ['and no last one again', {...UP, last: 5}, {act: 'another'}, [null, false], null],
        // The ends.
        ['an Escape lets go of the child', CHILD, {act: 'back'}, [null, false], {does: 'letgo', id: 3}],
        ['and gives up at once what was begun for it alone', LONE, {act: 'back'}, ['off', false], {does: 'ended', kind: 'parent'}],
        ['the end says of which kind it was', UP, {act: 'end'}, ['off', false], {does: 'ended', kind: 'parent'}],
    ])('%s', (name, mode, act, seen, does) => {
        const after = step(mode, act, FACTS);
        expect([after.mode === null ? 'off' : after.mode.first, after.mode?.search ?? false]).toEqual(seen);
        expect(after.does).toEqual(does);
    });

    it('goes over from relating with nobody chosen, and back, and stays as it is for the kind it is of', () => {
        const over = step({...ONE, last: 3, search: true}, {act: 'kind', kind: 'parent'}, FACTS);
        expect(over).toEqual({mode: {kind: 'parent', first: null}, does: {does: 'begun', first: null}});
        expect(step(LONE, {act: 'kind', kind: 'relate'}, FACTS).mode).toEqual({kind: 'relate', first: null});
        expect(step(CHILD, {act: 'kind', kind: 'parent'}, FACTS)).toEqual({mode: CHILD, does: null});
    });

    it('of a reader moves nobody, by any of its ways, where a manager\'s does', () => {
        const ways: [LinkMode, LinkAct][] = [[CHILD, {act: 'press', id: 2}], [CHILD, {act: 'press', id: ROOT}],
            [TAKEN, {act: 'drop', id: 1}], [CHILD, {act: 'search'}], [UP, {act: 'pick', id: 5}],
            [ONE, {act: 'kind', kind: 'parent'}]];
        ways.forEach(([mode, act]) => {
            expect(step(mode, act, FACTS).does).not.toBeNull();
            expect(step(mode, act, {...FACTS, may: false})).toEqual({mode: null, does: null});
        });
    });

    it('says what to do in its own words, by the keys and without', () => {
        expect([linkSays(labels, 'parent', null, 'draw', false), linkSays(labels, 'parent', null, 'keys', false),
            linkSays(labels, 'parent', null, 'press', false), linkSays(labels, 'parent', 'A', 'press', false),
            linkSays(labels, 'parent', 'A', 'keys', false)]).toEqual(['hubv2_reparent_start', 'hubv2_reparent_startkeys',
            'hubv2_reparent_startpress', 'parent of A', 'Enter on the parent of A']);
    });

    it('has the child say that it is one, and each that can be its parent what Enter makes of it', () => {
        const looks = looksIn(labels, CHILD, FACTS, nameOf);
        expect(looks?.(3)).toEqual({look: 'first', words: '', part: 'hubv2_link_child',
            said: 'hubv2_link_child, hubv2_link_chosen'});
        expect(looks?.(2)).toEqual({look: 'open', words: 'under C2', said: '', enter: 'Enter: parent of C3'});
        expect(looks?.(ROOT)).toEqual({look: 'open', words: 'hubv2_drag_intotop', said: '', enter: 'Enter: C3 to the top'});
        expect(looks?.(1)).toEqual({look: 'refused', words: 'child of C1 already', said: 'child of C1 already'});
        // To relate two is so of every card, and the first of them is no child.
        expect(looksIn(labels, ONE, FACTS, nameOf)?.(3)?.enter).toBeUndefined();
        expect(looksIn(labels, ONE, FACTS, nameOf)?.(1)?.part).toBe('hubv2_link_first');
        // With nobody chosen only what cannot be a child is another than ever.
        const quiet = looksIn(labels, UP, FACTS, nameOf);
        expect([1, 9, ROOT].map((id) => quiet?.(id)?.look ?? null)).toEqual([null, 'refused', 'refused']);
    });
});

describe('one that has the focus by nobody\'s doing', () => {
    const looks = (id: number): LinkLook => ({look: id === ROOT ? 'refused' : 'open', words: `W${id}`, said: ''});

    it('is quiet where it is refused, as one object at each asking, and no other is', () => {
        const quiet = quietAt(looks, ROOT);
        expect([quiet?.(ROOT), quiet?.(4)]).toEqual([{look: 'refused', words: 'W0', said: '', quiet: true}, looks(4)]);
        expect(quiet?.(ROOT)).toBe(quiet?.(ROOT));
        expect([quietAt(looks, 4), quietAt(looks, null), quietAt(null, ROOT)]).toEqual([looks, looks, null]);
    });
});
