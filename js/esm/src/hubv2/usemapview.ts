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
import {hasCard, mapItems, viewFor} from './mapview';
import type {MapItems, MapView} from './mapview';
import type {Tree, VisibleItem} from './tree';

/** What it needs of the workspace. */
export type ShownFacts = {
    tree: Tree,
    treeRef: {current: Tree},
    // What the map shows, and what has it show something else.
    view: MapView,
    show: (view: MapView) => void,
    // The parents a page of whose children the board lost.
    adrift: ReadonlySet<number>,
    rtl: boolean,
};

/** What the map shows. */
export type Shown = {
    items: VisibleItem[],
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
};

/** The map, all of it worked out from one tree. */
type Drawing = {tree: Tree, shown: MapItems, plan: BoardPlan | null, order: NavItem[]};

/**
 * What the map shows of a tree.
 *
 * @param {object} tree The tree.
 * @param {object} facts How it shows it.
 * @returns {object} It.
 */
const drawingOf = (tree: Tree, {view, adrift, rtl}: Pick<ShownFacts, 'view' | 'adrift' | 'rtl'>): Drawing => {
    const shown = mapItems(tree, view, adrift);
    const plan = view.arrangement === 'board' ? boardLayout(shown.root, boardItems(tree, shown.items), rtl) : null;
    return {tree, shown, plan, order: mapOrder(tree, shown, plan?.heads ?? null)};
};

/**
 * What the map shows.
 *
 * @param {object} facts What it needs.
 * @returns {object} It.
 */
export const useMapView = (facts: ShownFacts): Shown => {
    const {tree, treeRef, view, adrift, rtl} = facts;
    const latest = useRef(facts);
    latest.current = facts;
    const drawing = useMemo(() => drawingOf(tree, {view, adrift, rtl}), [tree, view, adrift, rtl]);
    const {shown: {items}, plan, order} = drawing;
    const intree = useMemo(() => drawnSet(tree), [tree]);
    const drawn = useMemo(() => (plan ? drawnSet(tree, items) : intree), [tree, items, plan, intree]);
    const now = useRef(drawing);
    now.current = drawing;
    const stops = useCallback((pane: Pane): NavItem[] => {
        if (pane === 'outline') {
            return navOrder(treeRef.current);
        }
        if (now.current.tree !== treeRef.current) {
            now.current = drawingOf(treeRef.current, latest.current);
        }
        return now.current.order;
    }, [treeRef]);
    const lead = useCallback((id: number): boolean => {
        const {view: shows, show, adrift: lost} = latest.current;
        const next = viewFor(shows, (one) => hasCard(mapItems(treeRef.current, one, lost), id));
        if (next && next !== shows) {
            show(next);
        }
        return next !== null;
    }, [treeRef]);
    return {items, plan, drawn, intree, order, stops, lead};
};
