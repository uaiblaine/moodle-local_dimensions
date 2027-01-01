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
 * What the map shows of the network of relations (network.ts): a card for each related competency whose name is known, what each
 * says of itself in place of the level and the parent that are not drawn, and the walk of the keyboard.
 *
 * A competency is known by the tree or by what the network read beside it (usenetwork.ts). Those on it are drawn together the first
 * time, and from then on each as it is known. The tree the cards are drawn from is the workspace's own with what was read beside
 * it: it is for the names of these cards alone, since it does not say who is above one that the real one lacks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/networkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {competencyKey} from './graph';
import {survivorKey} from './keynav';
import type {NavItem, Rect} from './keynav';
import {networkLayout} from './network';
import type {NetworkItems} from './network';
import type {Pair} from './relationlines';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import {ROOT, ancestors} from './tree';
import type {Tree, VisibleItem} from './tree';
import type {NetworkRead} from './usenetwork';

/** What a card of it says besides its own name. */
export type NetworkCard = {
    // What the competency of the first level it is under is called, '' for one of that level, and while nobody read it.
    domain: string,
    // Whether it is outside the branch that stands alone, and related to one in it; and that in words, '' where it is not.
    outside: boolean,
    where: string,
    // Whom it is related to, and its group, in words.
    related: string,
    group: string,
};

/** The network as the map draws it. */
export type NetworkDrawing = {
    boxes: Record<string, Rect>,
    items: VisibleItem[],
    order: NavItem[],
    // The groups' columns, by which Right and Left go; the lines; whom each is related to among those drawn.
    columns: number[][][],
    pairs: Pair[],
    beside: ReadonlyMap<number, number[]>,
    cards: ReadonlyMap<number, NetworkCard>,
    tree: Tree,
};

/** What it is drawn from. */
export type DrawingFacts = {
    labels: Labels,
    tree: Tree,
    // What was read of a competency beside the tree.
    of: (id: number) => NetworkRead,
    // Those above one that the tree lacks, the first level first, and how many competencies one is related to in all.
    paths: ReadonlyMap<number, number[]>,
    counts: ReadonlyMap<number, number>,
};

/** How many of those one is related to are told by their names. */
const NAMED = 3;

/**
 * Those above a competency: as the tree has it, else as the relations were told with.
 *
 * @param {number} id The competency.
 * @param {object} facts What tells.
 * @returns {Array} Them, the first level first.
 */
const aboveOf = (id: number, {tree, paths}: Pick<DrawingFacts, 'tree' | 'paths'>): number[] =>
    (tree.nodes[id] ? ancestors(tree, id) : paths.get(id) ?? []);

/** What tells where a competency is. */
export type PlaceFacts = Pick<DrawingFacts, 'tree' | 'of' | 'paths'>;

/**
 * Whether a competency is another, or under it: as the tree has it, else as it was read beside the tree, else as the relations were
 * told with.
 *
 * @param {number} id The competency.
 * @param {number} other The other.
 * @param {object} facts What tells.
 * @returns {boolean} Whether it is.
 */
export const isUnder = (id: number, other: number, {tree, of, paths}: PlaceFacts): boolean => {
    const read = tree.nodes[id] ? null : of(id);
    return id === other || (read?.status === 'read' ? read.pathids : aboveOf(id, {tree, paths})).includes(other);
};

/**
 * Who is gone with some competencies that are not there any more: they, and the related ones that are under them.
 *
 * @param {Array} ids Those that are not there.
 * @param {object} facts What tells who is under whom.
 * @returns {Array} All of them.
 */
export const goneWith = (ids: number[], facts: PlaceFacts): number[] =>
    [...ids, ...[...facts.paths.keys()].filter((id) => ids.some((other) => isUnder(id, other, facts)))];

/**
 * The relations that are left once some competencies are gone.
 *
 * @param {Array} pairs The relations.
 * @param {Set} gone Who is.
 * @returns {Array} Those between two that are there; the same ones where all are.
 */
export const pairsLeft = (pairs: Pair[], gone: ReadonlySet<number>): Pair[] => {
    const left = pairs.filter((pair) => !pair.some((id) => gone.has(id)));
    return left.length === pairs.length ? pairs : left;
};

/**
 * Who takes the focus of a card that is about to leave the network: the nearest it is related to that stays, else the first.
 *
 * @param {object} drawing The network.
 * @param {number} id Whose card it is.
 * @param {Set} gone Who leaves. Whoever is related to nobody else leaves with them.
 * @returns {string|null} The card, null where none stays.
 */
export const successorOf = ({order, pairs}: Pick<NetworkDrawing, 'order' | 'pairs'>, id: number, gone: ReadonlySet<number>
): string | null => {
    const stay = new Set(pairsLeft(pairs, gone).flat());
    const walk = order.filter((item) => stay.has(item.id));
    return walk.length > 0 ? survivorKey(order, walk, competencyKey(id)) : null;
};

/**
 * Whom the network has to know of besides those on it: the first-level ones they are under.
 *
 * @param {Array} ids Those on it.
 * @param {object} facts What tells who is above whom.
 * @returns {Array} All of them, each once.
 */
export const wantedOf = (ids: number[], facts: Pick<DrawingFacts, 'tree' | 'paths'>): number[] =>
    [...new Set([...ids, ...ids.flatMap((id) => aboveOf(id, facts).slice(0, 1))])];

/** How many of those on it are known, on their way, lost. */
export type Known = {ids: number[], waits: boolean, lost: boolean};

/**
 * Who of the network can be drawn: those that are known with one they are related to. One that is not there any more is left out,
 * and is neither waited for nor lost.
 *
 * @param {object} items Who is on it.
 * @param {object} facts What tells.
 * @returns {object} Them.
 */
export const knownOf = ({ids, pairs}: Pick<NetworkItems, 'ids' | 'pairs'>, {tree, of}: Pick<DrawingFacts, 'tree' | 'of'>
): Known => {
    /**
     * Whether a competency is known.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it is.
     */
    const isKnown = (id: number): boolean => tree.nodes[id] !== undefined || of(id).status === 'read';
    const joined = new Set(pairs.filter((pair) => pair.every(isKnown)).flat());
    const unknown = ids.filter((id) => !tree.nodes[id]).map((id) => of(id).status);
    return {
        ids: ids.filter((id) => joined.has(id)),
        waits: unknown.some((status) => status === 'unread' || status === 'reading'), lost: unknown.includes('lost'),
    };
};

/**
 * Whom a competency is related to, in words: three by their names, and how many more.
 *
 * @param {object} labels The labels.
 * @param {Array} names The names of those that are drawn.
 * @param {number} count How many there are in all.
 * @returns {string} The words.
 */
export const relatedWords = (labels: Labels, names: string[], count: number): string => {
    const told = names.slice(0, NAMED);
    const more = Math.max(count, names.length) - told.length;
    if (told.length === 0) {
        return more > 0 ? fillCount(labels, 'hubv2_outline_related', more) : '';
    }
    return more > 0 ? fillObject(labels.hubv2_network_relatedmore, {names: told.join(', '), more: String(more)})
        : fill(labels.hubv2_a11y_related, told.join(', '));
};

/**
 * Draw the network.
 *
 * @param {object} items Who is on it.
 * @param {Array} ids Those of them that can be drawn.
 * @param {object} facts What it is drawn from.
 * @returns {object} The drawing.
 */
export const drawNetwork = (items: NetworkItems, ids: number[], facts: DrawingFacts): NetworkDrawing => {
    const {labels, of, counts} = facts;
    const has = new Set(ids);
    const pairs = items.pairs.filter((pair) => pair.every((id) => has.has(id)));
    const {boxes, columns} = networkLayout(ids, pairs);
    const nodes = {...facts.tree.nodes};
    wantedOf(ids, facts).forEach((id) => {
        const read = of(id);
        if (!nodes[id] && read.status === 'read') {
            nodes[id] = read.node;
        }
    });
    const tree = {...facts.tree, nodes};
    const beside = new Map(ids.map((id): [number, number[]] => [id, []]));
    pairs.forEach(([a, b]) => {
        (beside.get(a) as number[]).push(b);
        (beside.get(b) as number[]).push(a);
    });
    // By their place on the map, and not in the order the relations came in.
    const walked = columns.map((group) => group.flat());
    const places = new Map(walked.flat().map((id, at) => [id, at]));
    beside.forEach((others) => others.sort((one, other) => (places.get(one) as number) - (places.get(other) as number)));
    const cards = new Map(walked.flatMap((group, at) => group.map((id): [number, NetworkCard] => {
        const [domain] = aboveOf(id, facts);
        const others = beside.get(id) as number[];
        return [id, {
            domain: domain === undefined ? '' : nodes[domain]?.shortname ?? '',
            outside: items.outside.has(id), where: items.outside.has(id) ? labels.hubv2_network_outside : '',
            related: relatedWords(labels, others.map((other) => nodes[other].shortname), counts.get(id) ?? 0),
            group: fillObject(labels.hubv2_network_group, {position: String(at + 1), total: String(walked.length)}),
        }];
    })));
    return {
        boxes, columns, pairs, beside, cards, tree,
        items: walked.flat().map((id) => {
            const above = aboveOf(id, facts);
            return {kind: 'competency', id, parent: above.at(-1) ?? ROOT, depth: above.length + 1};
        }),
        order: walked.flatMap((group) => group.map((id, at): NavItem => ({
            key: competencyKey(id), parent: null, kind: 'competency', id, expandable: false, expanded: false,
            beside: (beside.get(id) as number[]).map(competencyKey), ...at === 0 ? {block: true} : {},
        }))),
    };
};

/** A step along a relation: where it led, where it came from, and to which side it went. */
export type Step = {at: number, from: number, right: boolean};

/**
 * Where Right and Left go: to the nearest of those one is related to in the column on that side, the one above of two that are
 * equally near; and back to where one came from by the key of the other side. The sides are those of the screen, in a page written
 * from right to left too: the network is not mirrored.
 *
 * @param {object} drawing The network.
 * @param {number} id Where one is.
 * @param {boolean} right Whether it is to the right.
 * @param {object|null} last The step that led there, null for none.
 * @returns {number|null} The competency, null where there is none on that side.
 */
export const sideOf = ({columns, beside, boxes}: Pick<NetworkDrawing, 'columns' | 'beside' | 'boxes'>, id: number, right: boolean,
    last: Step | null): number | null => {
    const related = beside.get(id) ?? [];
    if (last && last.at === id && last.right !== right && related.includes(last.from)) {
        return last.from;
    }
    const group = columns.find((one) => one.some((column) => column.includes(id)));
    const column = group?.[group.findIndex((one) => one.includes(id)) + (right ? 1 : -1)] ?? [];
    const own = boxes[competencyKey(id)]?.y;
    return column.filter((other) => related.includes(other)).map((other) => ({other, y: boxes[competencyKey(other)].y}))
        .sort((one, two) => Math.abs(one.y - own) - Math.abs(two.y - own) || one.y - two.y)[0]?.other ?? null;
};

/**
 * Whom the network goes on being drawn round, where not all of it has room: who it was entered round or, once that one is related
 * to nobody any more, one it was related to, else the first of those that were there. So no more of it changes than has to.
 *
 * @param {number|null} centre Who it is, null for nobody.
 * @param {Array} pairs The relations.
 * @param {object|null} before Who was on it until now, null for nothing.
 * @returns {number|null} The competency; null, or one that is related to nobody, for the first of the structure.
 */
export const centreAfter = (centre: number | null, pairs: Pair[], before: Pick<NetworkItems, 'ids' | 'pairs'> | null
): number | null => {
    if (centre === null || !before || pairs.some((pair) => pair.includes(centre))) {
        return centre;
    }
    const related = new Set(pairs.flat());
    const near = before.pairs.filter((pair) => pair.includes(centre)).flat();
    return [...near, ...before.ids].find((id) => related.has(id)) ?? centre;
};
