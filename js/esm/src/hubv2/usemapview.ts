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
 * What the map shows (mapview.ts), wired to the workspace: its items, the board they stand on, who is drawn, and the walk of each
 * pane as of now.
 *
 * One branch alone hangs from a competency that may leave the tree for a moment, or lose what was read under it, as when it is
 * moved: a move forgets it and reads it again where it is now. The map holds what it showed until that has come, and never takes
 * what is not read for what is gone; who knows that is usebranchalone.ts. With nothing to hold, as while the tab is drawn again, it
 * shows the whole structure meanwhile.
 *
 * The network of relations is no part of the tree: what it draws comes whole from usenetworkmap.ts, with no structure's card.
 *
 * @module     local_dimensions/hubv2/usemapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useMemo, useRef} from 'react';
import {boardLayout} from './boardlayout';
import type {BoardPlan} from './boardlayout';
import type {Pane} from './focusreturn';
import {boardItems} from './graph';
import {mapOrder, navOrder} from './keynav';
import type {NavItem} from './keynav';
import {drawnSet} from './lenses';
import {hasCard, mapItems, topLevel, viewFor} from './mapview';
import type {Arrangement, MapItems, MapView, Why} from './mapview';
import {ROOT, hasBranch} from './tree';
import type {Tree, VisibleItem} from './tree';
import type {NetworkMap} from './usenetworkmap';

/** What it needs of the workspace. */
export type ShownFacts = {
    tree: Tree,
    treeRef: {current: Tree},
    // What the map shows, and what has it show something else for somebody who is led to a competency, and what gave way for them.
    view: MapView,
    show: (view: MapView, id: number, why: Why[]) => void,
    // The network, which may be what the map shows; and the arrangement it goes back to.
    network?: NetworkMap,
    kept?: Arrangement,
    // Tell somebody who is led to a competency that nobody knows who is related, since that could not be read.
    untold?: () => void,
    // The parents a page of whose children was lost with no branch of the tree to say it in.
    adrift: ReadonlySet<number>,
    rtl: boolean,
};

/** What the map shows. */
export type Shown = {
    items: VisibleItem[],
    // The competency whose branch stands alone there, null for the whole structure; and the tree all of it was worked out from,
    // which is the one of now but while the map holds what it showed.
    only: number | null,
    tree: Tree,
    // The board, null in Columns.
    plan: BoardPlan | null,
    // The competencies that have a card, and those that have a row in the outline: the same ones, but on a board.
    drawn: Set<number>,
    intree: Set<number>,
    // The map's walk as it is drawn; and a pane's by the tree as it is now, for a key that comes before that is drawn.
    order: NavItem[],
    stops: (pane: Pane) => NavItem[],
    // Have the map show a competency it has no card for, by what gives way for it; false where nothing would.
    lead: (id: number) => boolean,
    // Whether the map has a card for it as it is.
    has: (id: number) => boolean,
};

/** What of the workspace decides how a tree is shown. */
type HowShown = Pick<ShownFacts, 'view' | 'adrift' | 'rtl' | 'network'>;

/** The map, all of it worked out from one tree; `of` is the one it was asked of. */
type Drawing = {of: Tree, tree: Tree, only: number | null, shown: MapItems, plan: BoardPlan | null, order: NavItem[]};

/**
 * What the map shows of the network: nothing before there is something to draw.
 *
 * @param {object} tree The tree.
 * @param {object} network The network.
 * @param {number|null} only The competency whose branch it is of, null for the whole structure.
 * @returns {object} It.
 */
const networkDrawing = (tree: Tree, {drawing}: NetworkMap, only: number | null): Drawing => ({
    of: tree, tree: drawing?.tree ?? tree, only, plan: null, order: drawing?.order ?? [],
    shown: {root: '', items: drawing?.items ?? []},
});

/**
 * What the map shows of a tree.
 *
 * @param {object} tree The tree.
 * @param {object} facts How it shows it.
 * @param {object} of The tree it is asked of, where the map holds what it showed of another.
 * @returns {object} It.
 */
const drawingOf = (tree: Tree, {view, adrift, rtl}: HowShown, of: Tree = tree): Drawing => {
    const {only} = view;
    const shown = mapItems(tree, view, adrift);
    const top = only === null ? null : {key: shown.root, depth: topLevel(tree, only)};
    const plan = view.arrangement === 'board' ? boardLayout(shown.root, boardItems(tree, shown.items), rtl, top) : null;
    return {of, tree, only, shown, plan, order: mapOrder(tree, shown, plan?.heads ?? null)};
};

/**
 * Whether a tree has what stands alone: its card, and its children once they were read, or the word that they were lost.
 *
 * @param {object} tree The tree.
 * @param {number|null} only The competency, null for the whole structure.
 * @param {Set} adrift The parents a page was lost of besides the tree's own.
 * @returns {object} Whether it has the card, and whether it has all of that.
 */
const standing = (tree: Tree, only: number | null, adrift: ReadonlySet<number>): {there: boolean, read: boolean} => {
    const node = only === null ? null : tree.nodes[only];
    if (only === null || !node) {
        return {there: only === null, read: only === null};
    }
    return {there: true, read: !node.haschildren || hasBranch(tree, only) || tree.failed.includes(only) || adrift.has(only)};
};

/**
 * What the map shows of a tree, or goes on showing while that lacks what stands alone.
 *
 * @param {object} tree The tree.
 * @param {object} facts How it shows it.
 * @param {object|null} last What it showed last, null for nothing yet.
 * @returns {object} It.
 */
const drawingNow = (tree: Tree, facts: HowShown, last: Drawing | null): Drawing => {
    const {view, adrift, network} = facts;
    if (network?.on) {
        return networkDrawing(tree, network, view.only);
    }
    const {there, read} = standing(tree, view.only, adrift);
    const held = !read && last && standing(last.tree, view.only, adrift).read ? last.tree : null;
    if (held) {
        return drawingOf(held, facts, tree);
    }
    return there ? drawingOf(tree, facts) : drawingOf(tree, {...facts, view: {...view, only: null}});
};

/**
 * What the map shows.
 *
 * @param {object} facts What it needs.
 * @returns {object} It.
 */
export const useMapView = (facts: ShownFacts): Shown => {
    const {tree, treeRef, view, adrift, rtl, network} = facts;
    const latest = useRef(facts);
    latest.current = facts;
    const now = useRef<Drawing | null>(null);
    const isNetwork = network?.on === true;
    const drawing = useMemo(() => drawingNow(tree, {view, adrift, rtl, network: latest.current.network},
        now.current), [tree, view, adrift, rtl, isNetwork, network?.drawing]);
    const {shown: {items}, only, plan, order} = drawing;
    const intree = useMemo(() => drawnSet(tree), [tree]);
    const drawn = useMemo(() => {
        if (isNetwork) {
            return drawnSet(tree, items);
        }
        if (only !== null) {
            return drawnSet(tree, items).add(only);
        }
        return plan ? drawnSet(tree, items) : intree;
    }, [tree, items, only, plan, intree, isNetwork]);
    now.current = drawing;
    const stops = useCallback((pane: Pane): NavItem[] => {
        if (pane === 'outline') {
            return navOrder(treeRef.current);
        }
        if (now.current?.of !== treeRef.current) {
            now.current = drawingNow(treeRef.current, latest.current, now.current);
        }
        return now.current.order;
    }, [treeRef]);
    const lead = useCallback((id: number): boolean => {
        const {view: shows, show, adrift: lost, network: net, kept} = latest.current;
        if (net?.on && id !== ROOT && net.shows(shows, id) === null) {
            // Nobody knows yet who is related: whoever waits for its card asks again once that is read, and waits for nothing
            // where it could not be.
            if (net.stage === 'lost') {
                latest.current.untold?.();
            }
            return net.stage !== 'lost';
        }
        const led = viewFor(shows, id, {
            kept: kept ?? shows.arrangement,
            /**
             * Whether it has a card under a view.
             *
             * @param {object} one The view.
             * @returns {boolean} Whether it has.
             */
            shows: (one) => (one.arrangement === 'network' ? id !== ROOT && net?.shows(one, id) === true
                : hasCard(mapItems(treeRef.current, one, lost), id)),
        });
        if (led && led.view !== shows) {
            show(led.view, id, led.why);
        }
        return led !== null;
    }, [treeRef]);
    const has = useCallback((id: number): boolean => stops('map').some((stop) => stop.id === id), [stops]);
    return {items, only, tree: drawing.tree, plan, drawn, intree, order, stops, lead, has};
};
