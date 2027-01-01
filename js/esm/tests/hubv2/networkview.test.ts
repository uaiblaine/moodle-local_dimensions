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
 * Tests for what the map shows of the network of relations: who can be drawn, what each card says, and where the keys go.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {competencyKey} from '../../src/hubv2/graph';
import type {Rect} from '../../src/hubv2/keynav';
import {NETWORK_MAX, networkItems} from '../../src/hubv2/network';
import {
    centreAfter, drawNetwork, goneWith, knownOf, pairsLeft, relatedWords, sideOf, successorOf, wantedOf,
} from '../../src/hubv2/networkview';
import type {DrawingFacts} from '../../src/hubv2/networkview';
import type {Pair} from '../../src/hubv2/relationlines';
import type {Labels} from '../../src/hubv2/strings';
import type {NetworkRead} from '../../src/hubv2/usenetwork';
import {nodeOf, treeOf} from './trees';
import type {Structure} from './trees';

const labels = {
    'hubv2_a11y_related': 'related to {$a}', 'hubv2_network_relatedmore': 'related to {$a->names} and {$a->more} more',
    'hubv2_outline_related': '{$a} related', 'hubv2_outline_related_one': '1 related',
    'hubv2_network_group': 'group {$a->position} of {$a->total}', 'hubv2_network_outside': 'outside',
} as unknown as Labels;
const ALL: Structure = {'0': [1, 2, 3], '1': [11, 12], '2': [21], '3': [31], '11': [111]};
const PATHS = new Map([[11, [1]], [12, [1]], [21, [2]], [31, [3]], [111, [1, 11]], [1, []]]);

/**
 * What a network is drawn from, where the tree has read some branches and the network the rest.
 *
 * @param {Array} pairs The relations.
 * @param {Array} read The parents whose children the tree has.
 * @param {Array} lost Those the network could not read.
 * @returns {object} The facts.
 */
const factsOf = (pairs: Pair[], read: number[] = [0], lost: number[] = []): DrawingFacts => ({
    labels, tree: treeOf(ALL, read), paths: PATHS,
    of: (id): NetworkRead => (lost.includes(id) ? {status: 'lost'}
        : {status: 'read', node: nodeOf(ALL, id, PATHS.get(id)?.at(-1) ?? 0), pathids: PATHS.get(id) ?? []}),
    counts: new Map([...new Set(pairs.flat())].map((id) => [id, pairs.filter((pair) => pair.includes(id)).length])),
});
const draw = (pairs: Pair[], facts: DrawingFacts = factsOf(pairs), only: number | null = null) => {
    const items = networkItems(pairs, PATHS, {only, centre: null});
    return drawNetwork(items, knownOf(items, facts).ids, facts);
};

describe('who is drawn', () => {
    it('is whoever the tree or the network knows, each from the tree first, with the domain of each asked for too', () => {
        const pairs: Pair[] = [[11, 21], [21, 111]];
        const facts = factsOf(pairs, [0, 1]);
        const items = networkItems(pairs, PATHS, {only: null, centre: null});
        expect(wantedOf(items.ids, facts).sort()).toEqual([1, 11, 111, 2, 21]);
        const {tree, items: cards} = draw(pairs, facts);
        expect(cards.map((card) => [card.kind === 'competency' && card.id, card.parent, card.depth]).sort())
            .toEqual([[11, 1, 2], [111, 11, 3], [21, 2, 2]]);
        expect([tree.nodes[11] === facts.tree.nodes[11], tree.nodes[21].shortname, facts.tree.nodes[21]])
            .toEqual([true, 'C21', undefined]);
    });

    it('is nobody who would stand alone for want of the other, which is waited for, or lost, or gone', () => {
        const items = networkItems([[11, 21], [12, 31]], PATHS, {only: null, centre: null});
        const of = (status: 'reading' | 'lost' | 'none') => knownOf(items, {...factsOf([], [0, 1, 3]), of: (id) =>
            (id === 21 ? {status} : {status: 'unread'})});
        expect(of('reading')).toEqual({ids: [12, 31], waits: true, lost: false});
        expect(of('lost')).toEqual({ids: [12, 31], waits: false, lost: true});
        // Gone is no wait and no loss.
        expect(of('none')).toEqual({ids: [12, 31], waits: false, lost: false});
    });
});

describe('who is gone with one that was deleted', () => {
    it('is whoever is under it by the tree, else as it was read, else as the relations were told with', () => {
        const facts = factsOf([], [0, 1]);
        const moved: DrawingFacts = {...facts, of: (id) => (id === 111 ? {status: 'read', node: nodeOf(ALL, id, 3), pathids: [3]}
            : {status: 'unread'})};
        expect([goneWith([1], facts).sort(), goneWith([1], moved).sort(), goneWith([2], moved)])
            .toEqual([[1, 1, 11, 111, 12], [1, 1, 11, 12], [2, 21]]);
        // As the tree has it, whatever the relations were told with.
        expect(goneWith([2], {...facts, paths: new Map([[11, [2]]])})).toEqual([2]);
    });

    it('takes its relations along, and nothing is another where none is gone', () => {
        const pairs: Pair[] = [[1, 2], [2, 3]];
        expect(pairsLeft(pairs, new Set([9]))).toBe(pairs);
        expect(pairsLeft(pairs, new Set([1, 9]))).toEqual([[2, 3]]);
    });

    it('leaves the focus to one it was related to that stays, which one that loses its last relation does not', () => {
        const map = draw([[1, 11], [1, 12], [12, 21]]);
        expect([successorOf(map, 1, new Set([1])), successorOf(map, 1, new Set([1, 12])), successorOf(map, 11, new Set([1, 11]))])
            .toEqual(['c12', null, map.order.find(({id}) => id === 12 || id === 21)?.key]);
    });
});

describe('what a card says', () => {
    it('is whom it is related to, three by their names and then how many more', () => {
        expect([['A'], ['A', 'B', 'C'], ['A', 'B', 'C', 'D']].map((names) => relatedWords(labels, names, names.length)))
            .toEqual(['related to A', 'related to A, B, C', 'related to A, B, C and 1 more']);
        // Of those that are not drawn it knows the number.
        expect([relatedWords(labels, ['A'], 9), relatedWords(labels, [], 2), relatedWords(labels, [], 0)])
            .toEqual(['related to A and 8 more', '2 related', '']);
    });

    it('names them by their place on the map, whatever order the relations came in', () => {
        const names = (pairs: Pair[]) => draw(pairs).cards.get(1)?.related;
        expect(names([[1, 31], [1, 21], [1, 11]])).toBe(names([[1, 11], [1, 21], [1, 31]]));
        const {order, beside} = draw([[1, 31], [1, 21], [1, 11]]);
        expect(beside.get(1)).toEqual(order.map(({id}) => id).filter((id) => id !== 1));
    });

    it('is its domain, its group, and that it is outside the branch that stands alone', () => {
        const {cards} = draw([[11, 21], [12, 31]], factsOf([[11, 21], [12, 31]]), 1);
        expect([cards.get(11), cards.get(21)]).toEqual([
            {domain: 'C1', outside: false, where: '', related: 'related to C21', group: 'group 1 of 2'},
            {domain: 'C2', outside: true, where: 'outside', related: 'related to C11', group: 'group 1 of 2'},
        ]);
        expect(cards.get(31)?.group).toBe('group 2 of 2');
        // One of the first level is under none.
        expect(draw([[1, 21]]).cards.get(1)?.domain).toBe('');
    });
});

describe('the keys', () => {
    it('go through it group by group, and Page Down stops at the first of each', () => {
        const {order, columns} = draw([[11, 21], [12, 31]]);
        expect(order.map(({key}) => key)).toEqual(columns.flat(2).map(competencyKey));
        expect(order.map(({block}) => block === true)).toEqual([true, false, true, false]);
        expect(order.map(({beside}) => beside)).toEqual([[order[1].key], [order[0].key], [order[3].key], [order[2].key]]);
    });

    // 1 is between 2, 3 and 4 at its right, two of them as near, and 5 is over it in its own column.
    const box = (x: number, y: number): Rect => ({x, y, width: 232, height: 88});
    const MAP = {
        columns: [[[5, 1], [2, 3, 4]]],
        boxes: {c5: box(0, 0), c1: box(0, 100), c2: box(300, 50), c3: box(300, 150), c4: box(300, 250)},
        beside: new Map([[1, [5, 4, 3, 2]], [2, [1]], [3, [1]], [4, [1]], [5, [1]]]),
    };

    it('follow a relation to its side: the nearest, the one above of two as near, and nobody in the column itself', () => {
        expect(sideOf(MAP, 1, true, null)).toBe(2);
        expect([sideOf(MAP, 1, false, null), sideOf(MAP, 2, true, null)]).toEqual([null, null]);
        // In whatever order the relations came.
        expect(sideOf({...MAP, beside: new Map([[1, [2, 3, 4]]])}, 1, true, null)).toBe(2);
        // Not to a card of that column it is not related to.
        expect(sideOf({...MAP, beside: new Map([[1, [4]]])}, 1, true, null)).toBe(4);
    });

    it('go back to where one came from by the key of the other side, and not once one went on, or the relation is gone', () => {
        const last = {at: 1, from: 4, right: false};
        expect([sideOf(MAP, 1, true, last), sideOf(MAP, 1, true, {...last, at: 3}), sideOf(MAP, 1, true, {...last, right: true})])
            .toEqual([4, 2, 2]);
        expect(sideOf({...MAP, beside: new Map([[1, [2]]])}, 1, true, last)).toBe(2);
    });
});

describe('whom it is drawn round', () => {
    it('stays so while it is related to anybody, and is then one it was related to, else one that was there', () => {
        const before = {ids: [11, 12, 21, 31], pairs: [[11, 21], [12, 31]] as Pair[]};
        expect(centreAfter(11, [[11, 31]], before)).toBe(11);
        expect(centreAfter(11, [[12, 31], [21, 31]], before)).toBe(21);
        expect(centreAfter(11, [[12, 31]], before)).toBe(12);
        expect([centreAfter(11, [[12, 31]], null), centreAfter(null, [[12, 31]], before), centreAfter(11, [], before)])
            .toEqual([11, null, 11]);
    });

    it('decides who is there, whoever is pressed since', () => {
        // Two hundred in pairs: no more than NETWORK_MAX have room.
        const pairs = Array.from({length: 100}, (nothing, index): Pair => [2 * index + 1, 2 * index + 2]);
        const round = (centre: number) => networkItems(pairs, new Map(), {only: null, centre}).ids;
        expect(round(1)).toHaveLength(NETWORK_MAX);
        expect(round(1)).not.toEqual(round(199));
    });
});
