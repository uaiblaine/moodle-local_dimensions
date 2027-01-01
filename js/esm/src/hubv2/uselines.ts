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
 * The relations' lines on the map: which are drawn, where, and the one that is open.
 *
 * What is drawn is worked out from the tree, the structure's answer and the current competency's own list (relationlines.ts); it
 * says so here once, in three steps that are each kept while what they are made from is the same: the pointer, an open line or a
 * card that is picked works none of them out again.
 *
 * A line that is open is known by its key. When nothing draws it any more (a branch opened, the relation is gone, another
 * competency is current) it closes by itself.
 *
 * @module     local_dimensions/hubv2/uselines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Pane} from './focusreturn';
import type {CanvasEdge} from './graph';
import type {InsightsIndex} from './insights';
import type {Rect} from './keynav';
import {LINES_MAX, crowdOf, lineEdges, linesOf, loneLine, pairsShown, placeLines, relationLines} from './relationlines';
import type {Crowd, Pair, PlacedLine} from './relationlines';
import {ancestors} from './tree';
import type {Tree} from './tree';
import type {PathItem} from './types';

/** What the lines are worked out from. */
export type LinesFacts = {
    // Whether there is a map to draw them on; what is known of where a competency is does not wait for one.
    drawnmap: boolean,
    tree: Tree,
    drawn: Set<number>,
    index: InsightsIndex | null,
    // Whether all of the structure's are drawn, and the one chosen while a press relates two, whose own are; none when not said.
    lens: boolean,
    first?: number | null,
    // Whether none is: the lines of the hierarchy alone are what the person changes then.
    hidden?: boolean,
    // The relations of a network, which are all it draws and have both ends there; null, or not said, on another map.
    network?: Pair[] | null,
    current: number | null,
    // What the current competency is related to, null while that is not read.
    related: PathItem[] | null,
    boxes: Record<string, Rect>,
    rtl: boolean,
    // The pairs whose write is out (relationlines.pairName()).
    out: ReadonlySet<string>,
};

/**
 * The item a line was opened from by a key, and the pane the person was in, null for neither yet; and whether the map was drawn for
 * it in the place of that pane, on a narrow workspace, which goes back to it.
 */
export type LineOrigin = {pane: Pane | null, key: string, drew?: boolean};

/**
 * The line that is open: the others there are to go on to from it, where it was opened from, null for a press, and another number
 * for each opening. Of one that was asked for by its two, which they are: it is open where no map is drawn too.
 */
export type OpenLine = {key: string, among: string[], from: LineOrigin | null, serial: number, pair?: Pair};

/** The lines of the map. */
export type Lines = {
    lines: PlacedLine[],
    edges: CanvasEdge[],
    // Whether there are so many that they are drawn thin, and what is then drawn as one instead of being among the edges.
    crowded: boolean,
    crowd: Crowd | null,
    // The line that is open, its place among those there are to go on to, and those with it, null for none.
    open: (OpenLine & {line: PlacedLine, index: number, round: PlacedLine[]}) | null,
    // Whether one is, as of this moment.
    active: () => boolean,
    // Open the first of several; with none, whatever is open closes.
    show: (keys: string[], from: LineOrigin | null, pair?: Pair) => void,
    // The lines of one competency's relations as they are drawn now, from the top down.
    of: (id: number) => string[],
    // Those above a competency as far as anything on the page tells, null when nothing does.
    above: (id: number) => number[] | null,
    // Go on to the next one.
    next: () => void,
    close: () => void,
};

/**
 * The relations' lines.
 *
 * @param {object} facts What they are worked out from.
 * @returns {object} The lines.
 */
export const useLines = (facts: LinesFacts): Lines => {
    const {drawnmap, tree, drawn, index, lens, first = null, hidden = false, network = null, current, related, boxes, rtl,
        out} = facts;
    const [asked, setAsked] = useState<OpenLine | null>(null);
    const relatedpaths = useMemo(() => new Map((related ?? []).map((item) => [item.id, item.pathids])), [related]);
    // The tree is the freshest, for what it has read.
    const above = useCallback((id: number): number[] | null =>
        (tree.nodes[id] ? ancestors(tree, id) : relatedpaths.get(id) ?? index?.paths.get(id) ?? null), [tree, relatedpaths, index]);
    const joined = useMemo(() => relationLines(!drawnmap || hidden ? [] : network ?? pairsShown({
        all: index?.pairs ?? null, lens, first, current, related: related?.map((item) => item.id) ?? null,
    }), {drawn, above}), [drawnmap, hidden, network, drawn, index, lens, first, current, related, above]);
    const lines = useMemo(() => placeLines(joined, boxes, rtl), [joined, boxes, rtl]);
    const [edges, crowd] = useMemo(() => {
        const looks = {current, first, out};
        return [lineEdges(lines, looks), crowdOf(lines, looks)];
    }, [lines, current, first, out]);

    const lone = asked?.pair;
    const alone = useMemo(() => (lone && !drawnmap ? loneLine(lone) : undefined), [lone, drawnmap]);
    const line = asked === null ? undefined : alone ?? lines.find(({key}) => key === asked.key);
    const round = useMemo(() => {
        const keys = new Set(asked?.among);
        return keys.size > 1 ? lines.filter(({key}) => keys.has(key)) : [];
    }, [asked, lines]);
    const open = asked && line ? {...asked, line, index: asked.among.indexOf(asked.key), round} : null;
    const opened = useRef(0);
    const latest = useRef({lines, open});
    latest.current = {lines, open};
    const lost = asked !== null && open === null;
    useEffect(() => {
        if (lost) {
            // Let go of, or it would open again by itself once something draws it.
            setAsked(null);
        }
    }, [lost]);
    return {
        lines, edges, crowd, open, above,
        crowded: lines.length > LINES_MAX,
        /**
         * Whether a line is open.
         *
         * @returns {boolean} Whether one is.
         */
        active: () => latest.current.open !== null,
        /**
         * Open the first of several.
         *
         * @param {Array} keys The lines.
         * @param {object|null} from Where it is opened from by a key.
         * @param {Array} pair The two it was asked for by.
         * @returns {void}
         */
        show: (keys, from, pair) => setAsked(keys.length > 0
            ? {key: keys[0], among: keys, from, serial: ++opened.current, pair} : null),
        /**
         * The lines of a competency's relations.
         *
         * @param {number} id The competency.
         * @returns {Array} The lines' keys.
         */
        of: (id) => linesOf(id, latest.current.lines),
        /**
         * Go on to the next one.
         *
         * @returns {void}
         */
        next: () => setAsked((now) => {
            // One that is no longer drawn is left out of the round.
            const among = now?.among.filter((key) => latest.current.lines.some((other) => other.key === key)) ?? [];
            return now && among.length > 0 ? {...now, among, key: among[(among.indexOf(now.key) + 1) % among.length]} : now;
        }),
        /**
         * Close it.
         *
         * @returns {void}
         */
        close: () => setAsked(null),
    };
};
