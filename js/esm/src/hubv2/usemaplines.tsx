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
 * What the person does with the relations' lines on the map: presses one, walks to it by a key, follows a name, undoes the
 * relation, opens the branches it leads to; and where the focus is after each.
 *
 * Which lines there are is uselines.ts's, what a write becomes userelations.ts's, and the toolbar's look LineTools.tsx's. This
 * wires them to the workspace, which lends what it does to the tree, the selection and the focus.
 *
 * @module     local_dimensions/hubv2/usemaplines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef, useState} from 'react';
import type {MouseEvent, ReactNode, RefObject} from 'react';
import {load, notifyError} from './amd';
import type {Pane} from './focusreturn';
import {withinReach} from './gestures';
import {FRAMEWORK_ID, competencyKey} from './graph';
import type {CanvasEdge} from './graph';
import {escapeHtml} from './html';
import type {InsightsIndex} from './insights';
import type {Viewport} from './keynav';
import type {Point} from './layout';
import {isFull, openEnds} from './linebranches';
import LineTools, {lineName} from './LineTools';
import type {RelatedState} from './Panel';
import {track} from './pending';
import type {Pair, PlacedLine} from './relationlines';
import {getNodes} from './repository';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';
import type {Tree} from './tree';
import {useAtFoot} from './useatfoot';
import {useEscape} from './useescape';
import type {EscapeHost} from './useescape';
import {showMap} from './useframing';
import {useLineNames} from './uselinenames';
import {isGround, linesUnder} from './uselinepointer';
import {useLines} from './uselines';
import type {LineOrigin, Lines} from './uselines';
import type {Relations} from './userelations';
import {useSecondClick} from './usesecondclick';
import type {ViewportFeed} from './viewportfeed';

/** What the lines are drawn from, and where. */
export type MapLinesFacts = {
    labels: Labels,
    rtl: boolean,
    // Whether the map is drawn, and whether the panes stand one under the other.
    drawnmap: boolean,
    narrow: boolean,
    tree: Tree,
    drawn: Set<number>,
    index: InsightsIndex | null,
    // Whether the lens of the relations is on.
    lens: boolean,
    current: number | null,
    related: RelatedState,
    positions: Record<string, Point>,
    canmanage: boolean,
    canvas: RefObject<HTMLElement | null>,
    // Where the last press began.
    pressedat: RefObject<Point>,
    read: () => Viewport,
    subscribe: ViewportFeed['subscribe'],
    relations: Relations,
    // What an Escape could be for.
    uses: EscapeHost['uses'],
};

/** What they need the workspace to do, read when it is needed. */
export type MapLinesHost = {
    // The tree and the competency selected as of now.
    tree: () => Tree,
    selected: () => number | null,
    nameOf: (id: number) => string,
    // Whether a new parent is being picked on the map: no line is pressed meanwhile.
    picking: () => boolean,
    // Note the map as the pane acted in; and the one last acted in, null for none yet.
    act: () => void,
    pane: () => Pane | null,
    // Select a competency and bring it into view; its path is null for one that is gone.
    reveal: (id: number, pathids: number[] | null) => Promise<unknown>,
    // Have a competency drawn, those above it open.
    open: (id: number, pathids: number[]) => Promise<void>,
    // Give the focus to the item a line was opened from, in its pane, to a card, which is brought into sight, or to the map's Tab
    // stop.
    focusItem: (from: LineOrigin) => void,
    focusCard: (key: string) => void,
    focusMap: () => void,
    // Say something to who listens.
    say: (words: string) => void,
    // Whether an answer may take the focus: it is on nothing, in a pane or in the message.
    mayFocus: () => boolean,
    // An end of a line is not there any more: what still draws it is read again.
    gone: () => void,
};

/** The lines, for the map to draw and hear. */
export type MapLines = {
    lines: PlacedLine[],
    edges: CanvasEdge[],
    crowded: boolean,
    // The line that is open.
    open: string | null,
    // Those above a competency, as far as anything on the page tells.
    above: (id: number) => number[] | null,
    // A competency's name as it was read for a line, null for one that was not.
    nameOf: (id: number) => string | null,
    // Whether one is open, as of this moment, and closing it with no word on the focus.
    active: () => boolean,
    close: () => void,
    // Take a click on the map: whether it was the lines'.
    press: (event: MouseEvent) => boolean,
    // Open the lines of a competency's relations, the first of them, once they are known.
    walkTo: (id: number) => void,
    // The toolbar, on the map or at its foot; null for none.
    onmap: ReactNode,
    atfoot: ReactNode,
};

/**
 * Tell something in the page's own messages, which core draws as markup.
 *
 * @param {string} words The words.
 * @param {string} type The kind of message.
 * @returns {void}
 */
const tell = (words: string, type: 'info' | 'warning'): void => {
    load('local_dimensions/central/toast').then((toast) => toast.add(escapeHtml(words), {type})).catch(notifyError);
};

/**
 * The card a line hung from, which has the focus once its branches are open: the current one's, else an end that is a competency.
 *
 * @param {object} line The line.
 * @param {number|null} current The current competency.
 * @param {Set} drawn The competencies drawn.
 * @returns {string} The card's key.
 */
export const cardOf = ({pairs, from, to}: PlacedLine, current: number | null, drawn: Set<number>): string =>
    (current !== null && drawn.has(current) && pairs.some((pair) => pair.includes(current)) ? competencyKey(current)
        : [from, to].find((key) => key !== FRAMEWORK_ID) ?? FRAMEWORK_ID);

/**
 * Give the focus to a card once the branches opened for a line are drawn, since it may stand elsewhere by then.
 *
 * @param {object} positions Where the cards are.
 * @param {object} host What the workspace does.
 * @returns {Function} Asks for a card.
 */
const useCardAfter = (positions: Record<string, Point>, host: RefObject<MapLinesHost | null>): ((key: string) => void) => {
    const [card, setCard] = useState<string | null>(null);
    useEffect(() => {
        if (card === null) {
            return;
        }
        setCard(null);
        if (positions[card] && host.current?.mayFocus()) {
            host.current.focusCard(card);
        }
    }, [card, positions, host]);
    return setCard;
};

/**
 * Open a competency's lines once what it is related to was read, unless the person went on to another.
 *
 * @param {object} facts What the lines are drawn from.
 * @param {object} lines The lines.
 * @param {object} host What the workspace does.
 * @returns {Function} Asks for a competency's.
 */
const useWalk = ({labels, current, related, canvas, narrow}: MapLinesFacts, lines: Lines, host: RefObject<MapLinesHost | null>):
((id: number) => void) => {
    // With the pane it was asked from: the toolbar stands on the map, which is the one acted in as soon as it has the focus.
    const [wanted, setWanted] = useState<{id: number, pane: Pane | null} | null>(null);
    useEffect(() => {
        if (wanted === null || (current === wanted.id && related.status === 'loading')) {
            return;
        }
        setWanted(null);
        const at = host.current;
        if (current !== wanted.id || !at?.mayFocus()) {
            return;
        }
        const keys = lines.of(wanted.id);
        if (keys.length > 0) {
            // First, since the toolbar is placed by what the page shows of the map.
            showMap(canvas.current, narrow);
            lines.show(keys, {pane: wanted.pane, key: competencyKey(wanted.id)});
        } else {
            tell(related.status === 'failed' ? labels.hubv2_related_failed
                : fill(labels.hubv2_line_none, at.nameOf(wanted.id)), 'info');
        }
    });
    return (id) => setWanted({id, pane: host.current?.pane() ?? null});
};

/**
 * The relations' lines on the map.
 *
 * @param {object} facts What they are drawn from.
 * @param {object} host What the workspace does; set before anything is pressed.
 * @returns {object} The lines.
 */
export const useMapLines = (facts: MapLinesFacts, host: RefObject<MapLinesHost | null>): MapLines => {
    const {labels, rtl, drawnmap, narrow, tree, drawn, index, lens, current, related, positions, canmanage, canvas, pressedat,
        read, subscribe, relations, uses} = facts;
    // Where no map is drawn there is no line either.
    const lines = useLines({
        tree, drawn, index, current, positions, rtl, lens: drawnmap && lens, out: relations.out,
        related: drawnmap && related.status === 'ready' ? related.items : null,
    });
    const {open, close, above} = lines;
    const foot = useAtFoot(narrow, read, subscribe);
    const askCard = useCardAfter(positions, host);
    const walkTo = useWalk(facts, lines, host);

    /**
     * What the workspace does.
     *
     * @returns {object} What it lends.
     */
    const at = (): MapLinesHost => host.current as MapLinesHost;

    /**
     * Give the focus back once the toolbar is gone: to the item it was opened from by a key, or to the map's Tab stop.
     *
     * @param {object|null} from Where it was opened from.
     * @returns {void}
     */
    const giveBack = (from: LineOrigin | null): void => {
        if (from === null) {
            at().focusMap();
        } else {
            at().focusItem(from);
        }
    };

    /**
     * Close the toolbar, and give the focus back.
     *
     * @returns {void}
     */
    const leave = (): void => {
        close();
        giveBack(open?.from ?? null);
    };
    useEscape(open !== null, {uses, ends: {line: leave}});

    /**
     * The first competency of the structure.
     *
     * @returns {number|null} It, null when nothing was read.
     */
    const witness = (): number | null => at().tree().branches[ROOT]?.ids[0] ?? null;

    /**
     * Say that an end is gone, and have what still draws it read again.
     *
     * @returns {void}
     */
    const tellGone = (): void => {
        tell(labels.hubv2_reveal_gone, 'warning');
        at().gone();
    };

    const [listed, setListed] = useState<number[]>([]);
    const names = useLineNames(open?.line.pairs.length === 1 ? open.line.pairs[0] : listed, {
        /**
         * A competency as the tree or the current one's list has it.
         *
         * @param {number} id The competency.
         * @returns {object|null} Its name and its ID number, null for one nobody read.
         */
        known: (id) => {
            const seen = at().tree().nodes[id] ?? related.items.find((item) => item.id === id);
            return seen ? {name: seen.shortname, idnumber: seen.idnumber} : null;
        },
        witness,
        /**
         * An end is gone: the line has nothing more to offer.
         *
         * @returns {void}
         */
        onGone: () => {
            leave();
            tellGone();
        },
    });

    // The last opening that had the focus.
    const claimed = useRef(0);
    /**
     * Whether an opening has not had it yet; asked once.
     *
     * @param {number} serial The opening.
     * @returns {boolean} Whether it has not.
     */
    const claims = (serial: number): boolean => {
        const first = serial !== claimed.current;
        claimed.current = serial;
        return first;
    };

    // The focus says which line it is as it comes to the toolbar. Where it was there already, or came before the names, that is
    // said once they are there.
    const [untold, setUntold] = useState(false);
    const words = open && lineName(labels, open.line, names);
    const waits = open !== null && words === null;
    useEffect(() => {
        if (waits) {
            setUntold(true);
        } else if (untold) {
            setUntold(false);
            if (words) {
                host.current?.say(words);
            }
        }
    }, [waits, untold, words, host]);

    // A line that goes by itself takes its toolbar, and what had the focus there, with it.
    const had = useRef<{from: LineOrigin | null} | null>(null);
    useEffect(() => {
        if (had.current && open === null && document.activeElement === document.body) {
            giveBack(had.current.from);
        }
        had.current = open && {from: open.from};
    });

    /**
     * Take a click on the map's ground: on a line it opens it, and anywhere else it closes the one that is open.
     *
     * @param {object} event The click.
     * @returns {boolean} Whether it was the lines'.
     */
    const press = (event: MouseEvent): boolean => {
        const point = {x: event.clientX, y: event.clientY};
        const box = canvas.current;
        if (!box || at().picking() || !isGround(event.target as Element) || !withinReach(pressedat.current, point)) {
            return false;
        }
        const under = linesUnder(box, point, read(), lines.lines);
        if (under.length > 0) {
            at().act();
            lines.show(under, null);
        } else if (open) {
            leave();
        }
        return under.length > 0 || open !== null;
    };

    /**
     * Go to one of the two a line joins.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const goTo = (id: number): void => {
        const path = above(id);
        close();
        track('reveal', (path === null ? getNodes([id]).then(([answer]) => (answer.found ? answer.pathids ?? [] : null))
            : Promise.resolve(path)).then((pathids) => at().reveal(id, pathids))).catch(notifyError);
    };

    /**
     * Undo a relation. The current competency's list is the one read with it, when it is one of the two.
     *
     * @param {Array} pair The two.
     * @returns {void}
     */
    const undo = (pair: Pair): void => {
        const [a, b] = pair[1] === at().selected() ? [pair[1], pair[0]] : pair;
        if (open?.line.pairs.length === 1) {
            leave();
        }
        relations.write({a, b, on: false}).catch(notifyError);
    };

    /**
     * Open the branches the ends of the line are in, and say what is not as it was asked for. In a map that has no room for them
     * the line stays open: a branch has to be closed first.
     *
     * @param {object} line The line.
     * @returns {void}
     */
    const openBranches = (line: PlacedLine): void => {
        if (isFull(line.pairs, at().tree())) {
            tell(labels.hubv2_line_full, 'info');
            return;
        }
        const hung = cardOf(line, at().selected(), drawn);
        leave();
        track('uses', openEnds(line.pairs, {tree: at().tree, above, witness, read: getNodes, open: at().open}))
            .then(({opened, gone, unread}) => {
                askCard(hung);
                if (gone.length > 0) {
                    tellGone();
                } else if (unread) {
                    tell(labels.hubv2_line_unopened, 'warning');
                } else if (opened < line.pairs.length) {
                    tell(opened === 0 ? labels.hubv2_line_full : fillCount(labels, 'hubv2_line_openedsome', opened), 'info');
                }
                return undefined;
            }).catch(notifyError);
    };

    const pressed = useSecondClick();
    const toolbar = open ? (
        <LineTools
            labels={labels}
            rtl={rtl}
            open={open}
            names={names}
            canmanage={canmanage}
            out={relations.out}
            foot={foot}
            positions={positions}
            canvas={canvas}
            read={read}
            subscribe={subscribe}
            onGo={goTo}
            onUndo={undo}
            onBranches={() => openBranches(open.line)}
            onNext={() => {
                lines.next();
                setUntold(true);
            }}
            onList={(pairs) => setListed(pairs.flat())}
            claims={claims}
            onAway={close}
            onPressed={pressed}
        />
    ) : null;
    return {
        lines: lines.lines, edges: lines.edges, crowded: lines.crowded, open: open?.key ?? null,
        active: lines.active, above, close, press, walkTo,
        /**
         * A name read for a line.
         *
         * @param {number} id The competency.
         * @returns {string|null} The name, null for one that was not.
         */
        nameOf: (id) => names.of(id)?.name ?? null,
        onmap: foot ? null : toolbar, atfoot: foot ? toolbar : null,
    };
};
