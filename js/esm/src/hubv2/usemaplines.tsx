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
import {askedFrom, stillAt} from './focusreturn';
import type {AskedFrom, Pane} from './focusreturn';
import {withinReach} from './gestures';
import {FRAMEWORK_ID, competencyKey} from './graph';
import type {CanvasEdge} from './graph';
import {escapeHtml} from './html';
import type {InsightsIndex} from './insights';
import type {Rect, Viewport} from './keynav';
import {drawnSet} from './lenses';
import type {Point} from './layout';
import {isFull, openEnds} from './linebranches';
import LineTools, {lineName} from './LineTools';
import type {RelatedState} from './Panel';
import {track} from './pending';
import {currentFirst, pairName, pairOf} from './relationlines';
import type {Crowd, Pair, PlacedLine} from './relationlines';
import {getNodes} from './repository';
import type {NodeAnswer} from './repository';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {ROOT} from './tree';
import type {Tree} from './tree';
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
    frameworkid: number,
    rtl: boolean,
    // Whether the map is drawn, and whether the workspace is narrow, which shows one view at a time.
    drawnmap: boolean,
    narrow: boolean,
    // Whether the toolbar stands at the map's foot (toolgroups.toolsAway()), and what else does, another value whenever that
    // changes.
    away: boolean,
    stands: string,
    // Whether the window is a low one (toolgroups.LOW_PAGE).
    low: boolean,
    // Whether each of what can have the person's attention instead does: the panel's sheet, a list of the bar, picking by pressing.
    // An open line closes as one comes, as a press on what opened it has it do.
    others: boolean[],
    tree: Tree,
    drawn: Set<number>,
    index: InsightsIndex | null,
    // Whether all of the structure's are drawn, and the one chosen while a press relates two; none when not said.
    lens: boolean,
    first?: number | null,
    // Whether none is drawn: a press gives a competency another parent meanwhile.
    hidden?: boolean,
    // The relations of the network, where that is the map, and the competencies on it that the tree lacks; neither when not said.
    network?: Pair[] | null,
    named?: (id: number) => {shortname: string, idnumber: string} | undefined,
    current: number | null,
    related: RelatedState,
    boxes: Record<string, Rect>,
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
    // Whether a press on the map picks one of several: no line is pressed meanwhile.
    picking: () => boolean,
    // Have the cards at their places, where the lines are: one was pressed.
    lands: () => void,
    // Have a pane drawn in the place of the other, on a narrow workspace.
    draw: (pane: Pane) => void,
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
    // Have the map show more than one branch alone, for the relations of a competency in it that all lead out of it: whether it
    // does so now.
    leadOut?: (ids: number[]) => boolean,
    // Whether the cards those lines hang from are still on their way.
    waits?: () => boolean,
    // How many competencies the map draws now, and which: another number than the tree's own on a board and where one branch stands
    // alone. The tree's when not said.
    shown?: () => ReadonlySet<number>,
    // Say something to who listens.
    say: (words: string) => void,
    // Whether an answer may take the focus: it is on nothing, in a pane or in the message.
    mayFocus: () => boolean,
    // An end of a line is not there any more: what still draws it is read again.
    gone: () => void,
    // An Escape closed the toolbar with nothing done; the relation of two was undone in it.
    left?: () => void,
    undone?: (pair: Pair) => void,
};

/** The lines, for the map to draw and hear. */
export type MapLines = {
    lines: PlacedLine[],
    edges: CanvasEdge[],
    crowded: boolean,
    crowd: Crowd | null,
    // The line that is open.
    open: string | null,
    // Those above a competency, as far as anything on the page tells.
    above: (id: number) => number[] | null,
    // A competency's name as it was read for a line, null for one that was not.
    nameOf: (id: number) => string | null,
    // Whether one is open, as of this moment, and closing it with no word on the focus.
    active: () => boolean,
    close: () => void,
    // Whether a press on one opens it now.
    hears: () => boolean,
    // Take a click on the map: whether it was the lines'.
    press: (event: MouseEvent) => boolean,
    // Open the lines of a competency's relations, the first of them, once they are known.
    walkTo: (id: number) => void,
    // Open the line of two, whose toolbar has the focus then, and gives it back to the item it was opened from. Answers whether
    // there is one to open: with no map drawn there always is.
    openPair: (pair: Pair, from: LineOrigin) => boolean,
    // Go to one of the two of a relation.
    goTo: (id: number) => void,
    // The toolbar, on the map, or at its foot or the tree's; null for none.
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
 * @param {object} boxes Where the cards are.
 * @param {object} host What the workspace does.
 * @returns {Function} Asks for a card.
 */
const useCardAfter = (boxes: Record<string, Rect>, host: RefObject<MapLinesHost | null>): ((key: string) => void) => {
    const [card, setCard] = useState<string | null>(null);
    useEffect(() => {
        if (card === null) {
            return;
        }
        setCard(null);
        if (boxes[card] && host.current?.mayFocus()) {
            host.current.focusCard(card);
        }
    }, [card, boxes, host]);
    return setCard;
};

/**
 * Whether the lines of a competency's relations are still to come: who it is related to, or the cards they hang from, are being
 * read.
 *
 * @param {object} related What it is related to.
 * @param {object|null} host What the workspace does.
 * @returns {boolean} Whether they are.
 */
const isOnItsWay = ({status}: RelatedState, host: MapLinesHost | null): boolean => status === 'loading' || host?.waits?.() === true;

/**
 * Open a competency's lines once what it is related to was read, unless the person went on to another. Where the outline has the
 * place of the map, the map is drawn only then: with no relation to show, or none that could be read, they stay where they are.
 *
 * Asked for in the commands, the focus is by then on what those were opened from, a button of the bar as a rule: who is still there
 * went nowhere.
 *
 * @param {object} facts What the lines are drawn from.
 * @param {object} lines The lines.
 * @param {object} host What the workspace does.
 * @returns {Function} Asks for a competency's.
 */
const useWalk = ({labels, current, related, canvas, narrow, drawnmap}: MapLinesFacts, lines: Lines,
    host: RefObject<MapLinesHost | null>): ((id: number) => void) => {
    // With the pane it was asked from: the toolbar stands on the map, which is the one acted in as soon as it has the focus.
    const [wanted, setWanted] = useState<{id: number, pane: Pane | null, drew?: boolean} | null>(null);
    const from = useRef<AskedFrom>({had: null, text: ''});
    // A layer that closed with the request has given its focus back before this. The map drawn for it makes no other request.
    useEffect(() => {
        if (wanted && !wanted.drew) {
            from.current = askedFrom(document.activeElement);
        }
    }, [wanted]);
    useEffect(() => {
        if (wanted === null || (current === wanted.id && isOnItsWay(related, host.current))) {
            return;
        }
        const at = host.current;
        const there = at?.mayFocus() === true || stillAt(from.current, document.activeElement);
        const goes = at !== null && current === wanted.id && there;
        const some = related.status === 'ready' && related.items.length > 0;
        if (goes && some && !drawnmap && !wanted.drew) {
            setWanted({...wanted, drew: true});
            at.draw('map');
            return;
        }
        if (!goes || (wanted.drew && !drawnmap)) {
            setWanted(null);
            return;
        }
        const keys = lines.of(wanted.id);
        if (keys.length === 0 && some && at.leadOut?.(related.items.map(({id}) => id))) {
            // They are there with the next drawing.
            setWanted({...wanted});
            return;
        }
        setWanted(null);
        if (keys.length > 0) {
            // First, since the toolbar is placed by what the page shows of the map.
            showMap(canvas.current, narrow);
            lines.show(keys, {pane: wanted.pane, key: competencyKey(wanted.id), drew: wanted.drew});
        } else {
            tell(related.status === 'failed' ? labels.hubv2_related_failed
                : fill(labels.hubv2_line_none, at.nameOf(wanted.id)), 'info');
        }
    });
    return (id) => setWanted({id, pane: drawnmap ? host.current?.pane() ?? null : 'outline'});
};

/**
 * Give an item of the outline the focus once that is drawn again in the place of the map.
 *
 * @param {boolean} drawnmap Whether the map is drawn.
 * @param {object} host What the workspace does.
 * @returns {Function} Asks for the item a line was opened from.
 */
const useRowAfter = (drawnmap: boolean, host: RefObject<MapLinesHost | null>): ((from: LineOrigin) => void) => {
    const [from, setFrom] = useState<LineOrigin | null>(null);
    useEffect(() => {
        if (from === null) {
            return;
        }
        setFrom(null);
        if (!drawnmap && host.current?.mayFocus()) {
            host.current.focusItem(from);
        }
    }, [from, drawnmap, host]);
    return (item) => {
        host.current?.draw('outline');
        setFrom(item);
    };
};

/**
 * The relations' lines on the map.
 *
 * @param {object} facts What they are drawn from.
 * @param {object} host What the workspace does; set before anything is pressed.
 * @returns {object} The lines.
 */
export const useMapLines = (facts: MapLinesFacts, host: RefObject<MapLinesHost | null>): MapLines => {
    const {labels, rtl, drawnmap, narrow, away, stands, low, others, tree, drawn, index, lens, first, hidden, network, named,
        current, related, boxes, canmanage, canvas, pressedat, read, subscribe, relations, uses, frameworkid} = facts;
    // Where no map is drawn there is no line either, but for one asked for by its two.
    const lines = useLines({
        drawnmap, tree, drawn, index, current, first, hidden, network, boxes, rtl, lens, out: relations.out,
        related: related.status === 'ready' ? related.items : null,
    });
    const {open, above} = lines;
    // Whether the person had the line closed, by whatever they did instead of it, and it did not go by itself.
    const shut = useRef(false);
    /**
     * Close the line for what the person does instead.
     *
     * @returns {void}
     */
    const close = (): void => {
        shut.current = true;
        lines.close();
    };
    const askCard = useCardAfter(boxes, host);
    const walkTo = useWalk(facts, lines, host);
    const goBack = useRowAfter(drawnmap, host);

    /**
     * What the workspace does.
     *
     * @returns {object} What it lends.
     */
    const at = (): MapLinesHost => host.current as MapLinesHost;

    /**
     * Give the focus back once the toolbar is gone: to the item it was opened from by a key, in the outline again where the map had
     * its place for this, or to the map's Tab stop.
     *
     * @param {object|null} from Where it was opened from.
     * @param {boolean} stays Whether the person goes on on the map.
     * @returns {void}
     */
    const giveBack = (from: LineOrigin | null, stays: boolean = false): void => {
        if (from === null) {
            at().focusMap();
        } else if (from.drew && narrow && !stays) {
            goBack(from);
        } else {
            at().focusItem(from);
        }
    };

    /**
     * Close the toolbar, and give the focus back.
     *
     * @param {boolean} stays Whether the person goes on on the map.
     * @returns {void}
     */
    const leave = (stays: boolean = false): void => {
        close();
        giveBack(open?.from ?? null, stays);
    };
    useEscape(open !== null, {
        uses,
        ends: {
            /**
             * Close it, with nothing done.
             *
             * @returns {void}
             */
            line: () => {
                leave();
                at().left?.();
            },
        },
    });

    // As each comes, whatever was there already, and not while it lasts: a line asked for by its name while a press picks is one
    // the person wants, and the sheet that then comes over it is another thing.
    const were = useRef(others);
    const latestClose = useRef(close);
    latestClose.current = close;
    useEffect(() => {
        if (others.some((is, index) => is && !were.current[index])) {
            latestClose.current();
        }
        were.current = others;
    });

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
        frameworkid,
        /**
         * A competency as the tree or the current one's list has it.
         *
         * @param {number} id The competency.
         * @returns {object|null} Its name and its ID number, null for one nobody read.
         */
        known: (id) => {
            const seen = at().tree().nodes[id] ?? named?.(id) ?? related.items.find((item) => item.id === id);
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

    // A line that goes takes its toolbar, and what had the focus there, with it. Who had it closed is on the map, and stays there.
    const had = useRef<{from: LineOrigin | null} | null>(null);
    useEffect(() => {
        if (had.current && open === null && document.activeElement === document.body) {
            giveBack(had.current.from, shut.current);
        }
        had.current = open && {from: open.from};
        if (open === null) {
            shut.current = false;
        }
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
        if (!box || !isGround(event.target as Element) || !withinReach(pressedat.current, point)) {
            return false;
        }
        const under = at().picking() ? [] : linesUnder(box, point, read(), lines.lines);
        if (under.length > 0) {
            at().lands();
            at().act();
            lines.show(under, null);
        } else if (open) {
            leave(true);
        }
        return under.length > 0 || open !== null;
    };

    /**
     * Read some competencies as they are now.
     *
     * @param {Array} ids The competencies.
     * @returns {Promise} Resolves with the answers in the same order.
     */
    const readNodes = (ids: number[]): Promise<NodeAnswer[]> => getNodes(frameworkid, ids);

    /**
     * Go to one of the two a line joins.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    const goTo = (id: number): void => {
        const path = above(id);
        close();
        track('reveal', (path === null ? readNodes([id]).then(([answer]) => (answer.found ? answer.pathids ?? [] : null))
            : Promise.resolve(path)).then((pathids) => at().reveal(id, pathids))).catch(notifyError);
    };

    /**
     * Undo a relation.
     *
     * @param {Array} pair The two.
     * @returns {void}
     */
    const undo = (pair: Pair): void => {
        const [a, b] = currentFirst(pair, at().selected());
        if (open?.line.pairs.length === 1) {
            leave();
        }
        at().undone?.(pair);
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
        /**
         * The competencies that are drawn now.
         *
         * @returns {Set} Them.
         */
        const shown = (): ReadonlySet<number> => at().shown?.() ?? drawnSet(at().tree());
        if (isFull(line.pairs, shown().size)) {
            tell(labels.hubv2_line_full, 'info');
            return;
        }
        const hung = cardOf(line, at().selected(), drawn);
        leave(true);
        track('uses', openEnds(line.pairs, {tree: at().tree, shown, above, witness, read: readNodes, open: at().open}))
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
    const atfoot = away || !drawnmap;
    const toolbar = open ? (
        <LineTools
            labels={labels}
            rtl={rtl}
            open={open}
            names={names}
            canmanage={canmanage}
            out={relations.out}
            foot={atfoot}
            stands={stands}
            low={low}
            boxes={boxes}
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
        lines: lines.lines, edges: lines.edges, crowded: lines.crowded, crowd: lines.crowd,
        open: open?.key ?? null, active: lines.active, above, close, press, walkTo, goTo,
        /**
         * Open the line of two.
         *
         * @param {Array} pair The two.
         * @param {object} from The item it is opened from.
         * @returns {boolean} Whether there is one.
         */
        openPair: (pair, from) => {
            const two = pairOf(...pair);
            const name = pairName(...two);
            const line = lines.lines.find(({pairs}) => pairs.some((other) => pairName(...other) === name));
            if (drawnmap && !line) {
                return false;
            }
            if (drawnmap) {
                showMap(canvas.current, narrow);
            }
            lines.show([line?.key ?? name], from, two);
            return true;
        },
        /**
         * A name read for a line.
         *
         * @param {number} id The competency.
         * @returns {string|null} The name, null for one that was not.
         */
        nameOf: (id) => names.of(id)?.name ?? null,
        /**
         * Whether a press on a line opens it.
         *
         * @returns {boolean} Whether it does.
         */
        hears: () => !at().picking(),
        onmap: atfoot ? null : toolbar, atfoot: atfoot ? toolbar : null,
    };
};
