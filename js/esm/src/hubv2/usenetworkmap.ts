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
 * The network of relations, wired to the workspace: who is on it (network.ts), what it reads beside the tree (usenetwork.ts), what
 * the map draws of it (networkview.ts), and how it is where there is nothing to draw.
 *
 * What the structure's answer says of the current competency is taken from that one's own list where it was read, which is the
 * freshest, as the lines are. Whom it is drawn round is fixed as somebody enters it, and changes as they are led to a card that is
 * not there, never with what they press: a press would draw another network under the pointer.
 *
 * @module     local_dimensions/hubv2/usenetworkmap
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {withRelations} from './insights';
import type {InsightsState} from './insights';
import type {MapView} from './mapview';
import {networkItems} from './network';
import type {NetworkItems} from './network';
import {
    centreAfter, drawNetwork, goneWith, isUnder, knownOf, pairsLeft, successorOf, wantedOf,
} from './networkview';
import type {NetworkDrawing} from './networkview';
import type {Missing, NetworkStage} from './networkwords';
import type {Pair} from './relationlines';
import type {Labels} from './strings';
import {ROOT, ancestors, isWithin} from './tree';
import type {Tree} from './tree';
import type {PathItem, StructureNode} from './types';
import {useNetwork} from './usenetwork';

/**
 * The shape the map is framed by (mapview.shapeOf()), none while it has no card to be framed over: what is seen of it then is no
 * view of it, nor of the shape there was before. A page that opens on such a map has the shape from the start.
 *
 * @param {string} shape The shape it was given.
 * @param {boolean} framed Whether there is a card.
 * @returns {string|null} The shape, null for none.
 */
export const useFramedShape = (shape: string, framed: boolean): string | null => {
    const first = useRef<string | null>(shape);
    if (framed) {
        first.current = null;
    }
    return framed || first.current === shape ? shape : null;
};

/** What it needs of the workspace. */
export type NetworkMapFacts = {
    labels: Labels,
    frameworkid: number,
    // Whether the network is drawn, the view it is of, and what has the map show another.
    on: boolean,
    view: MapView,
    show: (view: MapView) => void,
    tree: Tree,
    // The structure's relations, and what the current competency is related to, with how the reading of that is.
    insights: InsightsState,
    current: number | null,
    related: {status: string, items: PathItem[]},
    // Read the structure's relations again.
    reread: () => void,
};

/** The network. */
export type NetworkMap = {
    // Whether it is what the map shows; and how it is, `off` where it is not.
    on: boolean,
    stage: NetworkStage | 'off',
    // What is drawn, null while nothing is; and its relations, null on another map.
    drawing: NetworkDrawing | null,
    pairs: Pair[] | null,
    // What the graph is built from, with no card while there is none to draw; null on another map.
    graph: Pick<NetworkDrawing, 'boxes' | 'cards' | 'beside'> | null,
    // Whether the map has a card to be framed over, as another map always has; and what tells this network from another: whom it is
    // drawn round and who is on it, '' for none.
    framed: boolean,
    of: string,
    // How many are drawn of how many, and whom they are the nearest to, null where they are all there.
    shown: number,
    total: number,
    centre: number | null,
    // A competency as the network has it, undefined for one that has no card.
    nodeOf: (id: number) => StructureNode | undefined,
    // Why a competency has no card; null for one that has, or while that is not known.
    missing: (id: number) => Missing | null,
    // Whether something of it is on its way; and what reads again what could not be read, null where nothing was lost.
    waits: boolean,
    retry: (() => void) | null,
    // Whether a competency would be on the network of a view, null while the relations are unread.
    shows: (view: MapView, id: number) => boolean | null,
    // Whether one that is on it has no card and will have none, since whom it is related to could not be read.
    lacks: (id: number) => boolean,
    // Some competencies are not there any more, asked before they leave the tree: neither is what was under them.
    gone: (ids: number[]) => void,
    // Whether one is another, or under it, by what is known of either; and who takes the focus of a card that leaves with one that
    // is deleted, null where nobody is left.
    under: (id: number, other: number) => boolean,
    after: (id: number, other: number) => string | null,
};

/** The relations of a network that has no card. */
const NO_PAIRS: Pair[] = [];

/** What is above whom, before the relations are read. */
const NO_PATHS: ReadonlyMap<number, number[]> = new Map();

/** A network with no card. */
const NO_CARDS: Pick<NetworkDrawing, 'boxes' | 'cards' | 'beside'> = {boxes: {}, cards: new Map(), beside: new Map()};

/** Nobody, before the relations are read. */
const NOBODY: NetworkItems = {ids: [], groups: [], pairs: [], outside: new Set(), shown: 0, total: 0, centre: null};

/**
 * The network of relations.
 *
 * @param {object} facts What it needs.
 * @returns {object} It.
 */
export const useNetworkMap = (facts: NetworkMapFacts): NetworkMap => {
    const {labels, frameworkid, on, view, tree, insights, current, related} = facts;
    const listed = related.status === 'ready' ? related.items : null;
    const latest = useRef(facts);
    latest.current = facts;
    const {index: told, status} = insights;
    const above = current === null || !tree.nodes[current] ? null : ancestors(tree, current).join();
    // Those that are known to be gone, before the relations are read again, or where they cannot be.
    const [left, setLeft] = useState<ReadonlySet<number>>(new Set());
    const index = useMemo(() => (on && told && current !== null && above !== null && listed
        ? withRelations(told, current, above.split(',').filter((id) => id !== '').map(Number), listed) : told),
    [on, told, current, above, listed]);
    const {only, centre: fixed = null} = view;
    const was = useRef<NetworkItems | null>(null);
    const pairs = useMemo(() => index && pairsLeft(index.pairs, left), [index, left]);
    const paths = index?.paths;
    const items = useMemo(() => (on && pairs && paths
        ? networkItems(pairs, paths, {only, centre: centreAfter(fixed, pairs, was.current)}) : NOBODY),
    [on, pairs, paths, only, fixed]);
    useEffect(() => {
        was.current = items;
    }, [items]);
    // Whoever it is drawn round stays so, whoever is pressed or related since.
    const round = items.centre;
    useEffect(() => {
        const {view: now, show} = latest.current;
        if (on && round !== null && now.centre !== round) {
            show({...now, centre: round});
        }
    }, [on, round]);

    const wanted = useMemo(() => (paths ? wantedOf(items.ids, {tree, paths}) : []), [items, tree, paths]);
    const reads = useNetwork({
        active: on, frameworkid, ids: wanted,
        /**
         * Whether the tree has a competency.
         *
         * @param {number} id The competency.
         * @returns {boolean} Whether it has.
         */
        has: (id) => tree.nodes[id] !== undefined,
        /**
         * A competency of the structure that is on the page.
         *
         * @returns {number|null} It, null for none.
         */
        witness: () => latest.current.tree.branches[ROOT]?.ids[0] ?? null,
    });
    const {of, retry: again} = reads;
    const known = useMemo(() => knownOf(items, {tree, of}), [items, tree, of]);
    // Together the first time, and then each as it is known.
    const begun = useRef(false);
    const waits = on && (index === null ? status !== 'failed' : known.waits);
    const draws = on && known.ids.length > 0 && (begun.current || !waits);
    useEffect(() => {
        begun.current = draws || (begun.current && on);
    }, [draws, on]);
    const counts = index?.relations;
    const drawing = useMemo(() => (draws && paths && counts
        ? drawNetwork(items, known.ids, {labels, tree, of, paths, counts}) : null),
    [draws, items, known, labels, tree, of, paths, counts]);

    const shows = useCallback((one: MapView, id: number): boolean | null => (!pairs || !paths ? null
        : networkItems(pairs, paths, {only: one.only, centre: one.centre ?? null}).ids.includes(id)), [pairs, paths]);
    const lacks = useCallback((id: number): boolean => on && !waits && items.ids.includes(id) && !known.ids.includes(id),
        [on, waits, items, known]);
    const ofRef = useRef(of);
    ofRef.current = of;
    /**
     * What tells where a competency is.
     *
     * @returns {object} It.
     */
    const placed = useCallback(() => ({
        tree: latest.current.tree, of: ofRef.current, paths: latest.current.insights.index?.paths ?? NO_PATHS,
    }), []);
    const gone = useCallback((ids: number[]): void => {
        const under = goneWith(ids, placed());
        setLeft((now) => new Set([...now, ...under]));
    }, [placed]);
    const under = useCallback((id: number, other: number): boolean => isUnder(id, other, placed()), [placed]);
    const after = useCallback((id: number, other: number): string | null =>
        (drawing ? successorOf(drawing, id, new Set(goneWith([other], placed()))) : null), [drawing, placed]);
    const missing = useCallback((id: number): Missing | null => {
        if (!on || !pairs || !paths || items.ids.includes(id)) {
            return null;
        }
        if (!pairs.some((pair) => pair.includes(id))) {
            return 'unrelated';
        }
        const isInside = only === null || paths.get(id)?.includes(only) || isWithin(tree, id, only);
        return isInside ? 'far' : 'outside';
    }, [on, pairs, paths, items, only, tree]);
    const nodeOf = useCallback((id: number): StructureNode | undefined => drawing?.tree.nodes[id], [drawing]);
    /**
     * How it is.
     *
     * @returns {string} The stage.
     */
    const stage = (): NetworkMap['stage'] => {
        if (!on) {
            return 'off';
        }
        if (drawing) {
            return 'drawn';
        }
        if (waits) {
            return 'reading';
        }
        return index === null || known.lost ? 'lost' : 'none';
    };
    const mark = useMemo(() => (drawing ? `${items.centre}:${known.ids.join()}` : ''), [drawing, items.centre, known]);
    const reread = index === null ? facts.reread : again;
    const isLost = index === null ? status === 'failed' : known.lost;
    return {
        on, stage: stage(), drawing, pairs: on ? drawing?.pairs ?? NO_PAIRS : null,
        graph: on ? drawing ?? NO_CARDS : null, framed: !on || drawing !== null, of: mark,
        shown: known.ids.length, total: items.total, centre: items.centre, nodeOf,
        missing, waits, shows, lacks, gone, under, after, retry: on && isLost ? reread : null,
    };
};
