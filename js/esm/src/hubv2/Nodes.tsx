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
 * The canvas's node cards.
 *
 * A competency's card is its name, in two lines at most, one line under it (cardline.ts) and, on a parent, the button that
 * opens its children. The band at its start is the colour somebody chose for it, and is not there without one.
 *
 * On a board (boardlayout.ts) a card heads a frame, or is a row in one: its name, and at its end only what a lens or the checker
 * says of it and the button that reads children nobody read. Nothing closes there. On the network it says its domain under its
 * name, and opens nothing.
 *
 * As the map goes far a card is its name alone, and then its colour, but for the first level, which keeps its name over its card
 * (cardstep.ts). What is not shown at a step is not in the page, or a map of hundreds would be drawn for nobody to read. Its name
 * stays whole in its title.
 *
 * A lens's mark (lenses.ts) adds a class to a card (a stepped ground with its own ink, a dashed edge, a quieter
 * card) and gives it the line under the name; while the checker is open a card with findings carries a warning mark
 * and their count at that line's end; while a dialogue confirms a change, the cards it touches carry the impact
 * mark; and in a simulation it has the sign of what it is there on its corner. Each is said in the node's name (graph.ts), never by
 * the drawing alone.
 *
 * React Flow wraps each card in an element (role group, named by graph.ts) that the workspace's
 * keyboard (keynav.ts) moves the focus between; the card holds the one control a node has of its
 * own, the button that opens or closes its children, for the pointer only: tabindex -1 keeps the map
 * one Tab stop, Right and Left do its work from the keyboard, and it stops its click from also
 * selecting the node. The "load more" card's button is the same. The card's toolbar (Toolbar.tsx) is drawn by
 * React Flow outside the zoomed layer, so it keeps its size at any zoom; it is still the card's child for React, so
 * the pointer going from the card to it never leaves the card.
 *
 * For a manager each competency card carries the bulk dock's box (a real check box named "Select <name>", out of the
 * Tab order: Space on the node toggles it, as Ctrl+click and Cmd+click on the card do); the stylesheet shows it on
 * hover, on focus and while anything is picked. A picked card says so in its name (graph.ts), and has an edge of its own and no
 * ground: that is a lens's. One whose closed branch holds picks has its box half filled.
 *
 * While a press links two (linkmode.ts) the one chosen has an edge and a halo, one that cannot be is quiet, and what a press on a
 * card would do is told by it, to the pointer that is on it and to the keyboard. It is no colour's alone to say. A dot on each
 * side of a competency's card says that a line can be drawn from it, where there is a mouse; the line begins anywhere on the card,
 * on a dot or right beside it.
 *
 * In a language written right to left the tree grows leftwards: a card's parent edge arrives on its
 * right and its children's leave from its left, and the chevrons point the other way. React Flow's
 * own layer stays left to right (its coordinates need it); each card takes the page's direction back.
 *
 * @module     local_dimensions/hubv2/Nodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {Handle, NodeToolbar, Position} from '../../vendor/xyflow/xyflow.js';
import type {NodeProps} from '../../vendor/xyflow/xyflow.js';
import {MARK_ICONS, cardLine, networkLine} from './cardline';
import {CHEVRON_UNDER, chevron, isOpenable, opensLabel} from './cardopens';
import {opensOnCard} from './cardstep';
import type {CardStep} from './cardstep';
import {cardCount, isNamedFar} from './graph';
import type {BoardPlace, CanvasNode, CompetencyData, FrameworkData, Held, MoreData} from './graph';
import {useHeldFocus} from './heldfocus';
import type {HeldFocus} from './heldfocus';
import {isHexColour} from './html';
import {ReachStrip} from './Legend';
import {rowMark} from './lenses';
import type {ItemMark} from './lenses';
import type {Viewport} from './keynav';
import type {LinkKind, LinkLook} from './linkmode';
import type {MoreWords} from './morewords';
import SimSign from './SimSign';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {Toolbar} from './Toolbar';
import type {ToolPress} from './Toolbar';
import type {ItemTools} from './itemtools';
import {halfFilled} from './Outline';
import {ROOT} from './tree';
import {CARD_NODE} from './usefingers';
import {useViewValue} from './useviewvalue';
import type {ViewportFeed} from './viewportfeed';

/** What the cards need from the canvas. */
export type CanvasActions = {
    labels: Labels,
    pagesize: number,
    /** Whether the tree grows right to left. */
    rtl: boolean,
    // What the zoom leaves of a card, and whether the pointer is a finger, for which the button that opens one goes sooner.
    step: CardStep,
    coarse: boolean,
    // Whether a row of a board has that button at this zoom (cardstep.opensOnRow()); not when not said.
    onrow?: boolean,
    toggle: (id: number) => void,
    loadMore: (parent: number) => void,
    // The pointer coming to a card or leaving it.
    hover: (id: number, on: boolean) => void,
    // Whether the viewer may pick competencies for the bulk dock (a manager), and picking or releasing one.
    multiselect: boolean,
    pick: (id: number) => void,
    // What a press links two for; nothing when not said. And on which side of a card what a press on it does is told, and whether
    // it ends at the card's far side, asked again as the map moves: under it, from its near side, when not said.
    linking?: LinkKind | null,
    side?: {
        over: (id: number) => boolean, back: (id: number) => boolean,
        read: () => Viewport, subscribe: ViewportFeed['subscribe'],
    },
    // What stands under the structure's card while it has no competency and no tree says so (EmptyStructure.tsx).
    empty: ReactNode,
};

/** The canvas's actions, provided by Hub. */
export const CanvasContext = createContext<CanvasActions | null>(null);

/**
 * What the cards' toolbars need: a card's toolbar (ROOT for the framework's), given whether the pointer is on the card; the card
 * whose menu is open here; and a press on a toolbar's button.
 */
export type CardToolsActions = {
    toolsFor: (id: number, hovered: boolean) => ItemTools | null,
    menuOpen: number | null,
    press: (id: number, ...pressed: Parameters<ToolPress>) => void,
};

/** That, apart from the rest: it changes with every press, and only what draws a toolbar is drawn again for it. */
export const ToolsContext = createContext<CardToolsActions | null>(null);

/**
 * The canvas's actions.
 *
 * @returns {object} The actions.
 */
const useCanvas = (): CanvasActions => {
    const actions = useContext(CanvasContext);
    if (!actions) {
        throw new Error('local_dimensions/hubv2: a node rendered outside the canvas');
    }
    return actions;
};

/**
 * What there is of a card: what the zoom leaves of it, or, while a finger is on it, what it showed as that came down.
 *
 * @param {object} data The node's data.
 * @returns {string} The step.
 */
const useStep = ({held}: Held): CardStep => {
    const {step} = useCanvas();
    return held ?? step;
};

/**
 * Give a card the focus of a control of its own that goes: a zoom takes the button and the box off it, and the keys that go on from
 * the card would be heard by nobody.
 *
 * @returns {object} The card's element, and what notes the focus, for it.
 */
const useOwnFocus = (): HeldFocus & {ref: RefObject<HTMLDivElement | null>} => {
    const ref = useRef<HTMLDivElement>(null);
    const held = useHeldFocus(() => {
        // Here, since it may be out of sight: the browser would scroll the map's box to it, which only React Flow moves.
        ref.current?.closest<HTMLElement>(CARD_NODE)?.focus({preventScroll: true});
        return null;
    });
    return {ref, ...held};
};

/**
 * Keep Enter and Space on a card's own button from also selecting the node around it.
 *
 * @param {object} event The key event.
 * @returns {void}
 */
const keepKeys = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.stopPropagation();
    }
};

/** The class of a card's connection points, which the stylesheet hides. */
const HANDLE = 'local-dimensions-hubv2-handle';

/** The class of a card a change being confirmed touches (an impact preview). */
const IMPACT = 'local-dimensions-hubv2-impact';

/**
 * The warning mark of a card with findings while the checker is open: a triangle and the count, hidden from
 * assistive technology (the card's name says "2 findings"). From far away it is the triangle alone.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The mark, or nothing without findings.
 */
const FindingMark = ({count, far = false}: {count: number, far?: boolean}): ReactNode => (count > 0 ? (
    <span aria-hidden="true" className={far ? 'local-dimensions-hubv2-findmark local-dimensions-hubv2-findmark-far'
        : 'local-dimensions-hubv2-findmark'}>
        <i className="fa fa-triangle-exclamation" />{far ? null : count}
    </span>
) : null);

/** The classes of a card at each step, written whole for the stylesheet's test; and those of a block that keeps its name. */
const STEP_CLASSES: Record<CardStep, string[]> = {
    whole: [],
    names: ['local-dimensions-hubv2-card-names'],
    blocks: ['local-dimensions-hubv2-card-block'],
};
const FAR_CLASSES = ['local-dimensions-hubv2-card-block', 'local-dimensions-hubv2-card-far'];

/** Those of a card on a board, a row or none; and that of one that heads a frame, whose head its name has from far away. */
const PLACE_CLASSES: Record<NonNullable<BoardPlace['place']>, string[]> = {
    row: ['local-dimensions-hubv2-card-row'],
    head: ['local-dimensions-hubv2-card-lead'],
    card: ['local-dimensions-hubv2-card-lead'],
    network: ['local-dimensions-hubv2-card-net'],
};

/** That of one of the network that is not of the branch that stands alone. */
const OUTSIDE = 'local-dimensions-hubv2-card-outside';
const FAR_HEAD = 'local-dimensions-hubv2-card-far-head';

/**
 * The classes of a card's place on a board.
 *
 * @param {object} data The node's data.
 * @returns {Array} The classes, none in Columns.
 */
const placeClasses = ({place, outside}: BoardPlace & {outside?: boolean}): string[] =>
    [...place ? PLACE_CLASSES[place] : [], ...outside ? [OUTSIDE] : []];

/**
 * That of a row, or of a card of the network, a lens speaks of.
 *
 * @param {object} data The node's data.
 * @returns {Array} The class, none for any other card.
 */
const lensClasses = ({place, mark}: CompetencyData): string[] =>
    ((place === 'row' || place === 'network') && mark ? [LENSED] : []);

/**
 * The classes of a card for what a step leaves of it.
 *
 * @param {object} data The node's data.
 * @param {string} step The step.
 * @returns {Array} The classes.
 */
const farClasses = (data: CanvasNode['data'], step: CardStep): string[] => (step === 'blocks' && isNamedFar(data)
    ? [...FAR_CLASSES, ...(data.place === 'head' ? [FAR_HEAD] : [])] : STEP_CLASSES[step]);

/** The class of a block that is of a colour somebody chose, by which it is known without an edge. */
const COLOURED = 'local-dimensions-hubv2-card-coloured';

/** The class of a card that has a lens's strip at its foot, which the rest of it stands over. */
const REACHED = 'local-dimensions-hubv2-card-reached';

/** The class of a row, or of a card of the network, a lens speaks of, whose name has one line sooner. */
const LENSED = 'local-dimensions-hubv2-card-lensed';

/**
 * The mark of a card a change being confirmed touches: the dialogue names the change, the card only shows it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The mark, or nothing.
 */
const ImpactMark = ({on}: {on: boolean}): ReactNode => (on ? (
    <span className="local-dimensions-hubv2-impactmark" aria-hidden="true"><i className="fa fa-bolt" /></span>
) : null);

/**
 * The two connection points every edge needs; nothing connects through them. The parent's edge
 * arrives on the side the tree comes from, the children's leave on the side it grows to.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The handles.
 */
const Handles = ({source = true, target = true}: {source?: boolean, target?: boolean}): ReactNode => {
    const {rtl} = useCanvas();
    return (
        <>
            {target ? (
                <Handle type="target" position={rtl ? Position.Right : Position.Left} isConnectable={false} className={HANDLE} />
            ) : null}
            {source ? (
                <Handle type="source" position={rtl ? Position.Left : Position.Right} isConnectable={false} className={HANDLE} />
            ) : null}
        </>
    );
};

/**
 * How far a card's toolbar comes down over the card's top edge, in pixels, so the pointer finds no gap on its way.
 * It does not shrink with the card, so it is less than the card's padding: the name stays clear zoomed out too.
 */
const TOOLBAR_OVERLAP = 4;

/** How far what says that the structure is empty stands under its card, in pixels. */
const EMPTY_STANDS = 8;

/** The toolbar's layer: above the zoomed one, under what stands at the map's foot. */
const TOOLBAR_LAYER = {zIndex: 5};

/**
 * Whether the pointer is on a card, its toolbar included, told to the workspace too. A card of a large map leaves the page as it
 * leaves the view, from under a pointer that stays where it is, and no browser says then that the pointer left it.
 *
 * @param {number} id The card's competency, ROOT for the framework.
 * @returns {object} The state, and what turns it on and off.
 */
const useHover = (id: number): {hovered: boolean, turn: (on: boolean) => void} => {
    const {hover} = useCanvas();
    const [hovered, setHovered] = useState(false);
    const over = useRef(false);
    /**
     * Take the pointer's coming or going.
     *
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    const turn = (on: boolean): void => {
        over.current = on;
        setHovered(on);
        hover(id, on);
    };
    useEffect(() => () => {
        if (over.current) {
            hover(id, false);
        }
    }, [id, hover]);
    return {hovered, turn};
};

/**
 * A card's toolbar, above the card at its start, at the same size whatever the zoom.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The toolbar, or nothing.
 */
const CardTools = ({id, name, hovered}: {id: number, name: string, hovered: boolean}): ReactNode => {
    const {labels, rtl} = useCanvas();
    const given = useContext(ToolsContext);
    const tools = given?.toolsFor(id, hovered);
    return given && tools ? (
        <NodeToolbar isVisible position={Position.Top} align={rtl ? 'end' : 'start'} offset={-TOOLBAR_OVERLAP}
            className={id === ROOT ? 'local-dimensions-hubv2-cardtools local-dimensions-hubv2-cardtools-root nodrag nopan'
                : 'local-dimensions-hubv2-cardtools nodrag nopan'} style={TOOLBAR_LAYER}>
            <Toolbar labels={labels} name={name} tools={tools} row={false} menuopen={given.menuOpen === id} rtl={rtl}
                onPress={(action, event) => given.press(id, action, event)} />
        </NodeToolbar>
    ) : null;
};

/** What follows the pointer of a drag has the same (DragLayer.tsx). */
const WORDS = 'local-dimensions-hubv2-dragwords';
const WORDS_REFUSED = 'local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused';

/** How far off its card what a press would do is told, in pixels. */
const WORDS_OFFSET = 8;

/** Where nothing says on which side of a card there is room, and no view is heard of. */
const UNDER: NonNullable<CanvasActions['side']> = {
    /**
     * Whether it is told over the card.
     *
     * @returns {boolean} It is not.
     */
    over: () => false,
    /**
     * Whether it ends at the card's far side.
     *
     * @returns {boolean} It does not.
     */
    back: () => false,
    /**
     * A view that never changes.
     *
     * @returns {object} The view.
     */
    read: () => ({x: 0, y: 0, zoom: 1}),
    /**
     * Tell of no other.
     *
     * @returns {Function} Nothing to stop.
     */
    subscribe: () => () => undefined,
};

/** The class of a card for each thing it can be to the press that links two, written whole for the stylesheet's test. */
const LINK_LOOKS: Record<Exclude<LinkLook['look'], 'told'>, string> = {
    first: 'local-dimensions-hubv2-card-link-first',
    open: 'local-dimensions-hubv2-card-link-open',
    related: 'local-dimensions-hubv2-card-link-related',
    refused: 'local-dimensions-hubv2-card-link-refused',
};

/**
 * A card's classes for that.
 *
 * @param {object|null} link What it is to the press.
 * @returns {Array} The classes.
 */
const linkClasses = (link: LinkLook | null): string[] => (link && link.look !== 'told'
    ? [LINK_LOOKS[link.look], ...link.quiet ? ['local-dimensions-hubv2-card-link-quiet'] : []] : []);

/** The dot a card's own parent joins it at, where that is what a line changes: it is no other than the card to press. */
const DOT_UP = 'local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--start local-dimensions-hubv2-card-dot--up';

/**
 * What a card has round it while a press links two, or marks: in words, what it is to that. And where two are linked, the ground
 * beside it that counts as the card; the dots a line is drawn from, which are one place to press with it; and, on the one chosen,
 * what it is to the other. The structure is nobody's child and is related to none, so it has the dot its children are joined at,
 * and only where it can be a parent.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The place and the dots, or nothing.
 */
const LinkEnds = ({link, whole}: {link: LinkLook | null, whole: boolean}): ReactNode => {
    const {linking} = useCanvas();
    const part = link?.part ? <span className="local-dimensions-hubv2-card-part" aria-hidden="true">{link.part}</span> : null;
    if (!linking) {
        return part;
    }
    const [dots, joins] = [link?.look !== 'refused', linking === 'parent'];
    return (
        <>
            <span className="local-dimensions-hubv2-card-round" aria-hidden="true" />
            {dots && !whole ? (
                <span className={joins ? DOT_UP : 'local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--start'}
                    aria-hidden="true" />
            ) : null}
            {dots && (joins || !whole) ? (
                <span className="local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--end" aria-hidden="true" />
            ) : null}
            {part}
        </>
    );
};

/** What the words by a card are drawn from. */
type LinkWordsProps = {id: number, link: LinkLook | null, hovered: boolean, standing: boolean};

/**
 * What is told of an item: by the pointer what a press comes to, and to the keyboard what Enter does where that is another thing
 * for each, or why it does nothing. The rest is so of every card, and the capsule says it.
 *
 * @param {object} props The props.
 * @returns {string} The words, '' for none.
 */
const linkWords = ({link, hovered, standing}: Omit<LinkWordsProps, 'id'>): string => {
    if (!link || (!hovered && !standing)) {
        return '';
    }
    const told = link.enter ?? (link.look === 'open' ? '' : link.words);
    return standing && told && !link.quiet ? told : (hovered && link.words) || '';
};

/**
 * The words by a card, under it, or over it where the map's foot or what stands there would hide them; and from its near side, or
 * up to its far one where the map would cut them.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words.
 */
const CardWords = ({id, look, words, standing}: Pick<LinkWordsProps, 'id' | 'standing'> & {look: LinkLook['look'], words: string}):
    ReactNode => {
    const {rtl, side = UNDER} = useCanvas();
    const {over, back, read, subscribe} = side;
    const above = useViewValue(read, subscribe, useCallback(() => over(id), [over, id]));
    const ends = useViewValue(read, subscribe, useCallback(() => back(id), [back, id]));
    return (
        <NodeToolbar isVisible position={above ? Position.Top : Position.Bottom} align={rtl === ends ? 'start' : 'end'}
            offset={WORDS_OFFSET} className={standing ? 'local-dimensions-hubv2-linkwords'
                : 'local-dimensions-hubv2-linkwords local-dimensions-hubv2-linkwords--pointer'}
            style={TOOLBAR_LAYER}>
            <div aria-hidden="true" dir={rtl ? 'rtl' : undefined} className={look === 'refused' ? WORDS_REFUSED : WORDS}>
                {words}
            </div>
        </NodeToolbar>
    );
};

/**
 * What a press on a card would do while one links two, by the card and as large at any zoom. It is drawing: the card's name says
 * what Enter does, and why it is refused.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words, or nothing.
 */
const LinkWords = (props: LinkWordsProps): ReactNode => {
    const words = linkWords(props);
    return props.link && words ? <CardWords id={props.id} look={props.link.look} words={words} standing={props.standing} /> : null;
};

/**
 * The framework's card, at the left of the tree.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const FrameworkNode = ({data, selected}: NodeProps<CanvasNode>): ReactNode => {
    const {labels, rtl, empty} = useCanvas();
    const step = useStep(data);
    const {hovered, turn} = useHover(ROOT);
    const {framework, count, findings, impact, link, standing = false} = data as FrameworkData;
    const far = step !== 'whole';
    const classes = ['local-dimensions-hubv2-card', 'local-dimensions-hubv2-card-framework', ...placeClasses(data),
        ...STEP_CLASSES[step]];
    if (selected) {
        classes.push('local-dimensions-hubv2-selected');
    }
    if (impact) {
        classes.push(IMPACT);
    }
    classes.push(...linkClasses(link));
    return (
        <div className={classes.join(' ')} dir={rtl ? 'rtl' : undefined} title={step === 'blocks' ? framework.shortname : undefined}
            onMouseEnter={() => turn(true)} onMouseLeave={() => turn(false)}>
            <CardTools id={ROOT} name={framework.shortname} hovered={hovered} />
            <LinkWords id={ROOT} link={link} hovered={hovered} standing={standing} />
            <LinkEnds link={link} whole />
            <ImpactMark on={impact && step !== 'blocks'} />
            <span className="local-dimensions-hubv2-cardband local-dimensions-hubv2-cardband-framework" aria-hidden="true" />
            {step === 'blocks' ? null : (
                <div className="local-dimensions-hubv2-card-text">
                    <div className="local-dimensions-hubv2-card-title" title={framework.shortname}>{framework.shortname}</div>
                    {far ? null : (
                        <div className="local-dimensions-hubv2-card-sub">
                            <span className="local-dimensions-hubv2-card-words">
                                {fillCount(labels, 'hubv2_competencies', count)}
                            </span>
                            <FindingMark count={findings} />
                        </div>
                    )}
                </div>
            )}
            {far ? <FindingMark count={findings} far /> : null}
            {/* A relation whose end is under none of the cards drawn leads here. */}
            <Handles />
            {empty ? (
                <NodeToolbar isVisible position={Position.Bottom} offset={EMPTY_STANDS} style={TOOLBAR_LAYER}
                    className="local-dimensions-hubv2-mapempty nodrag nopan">
                    {/* React hands what is pressed in it to the card it is written in, which would be selected. */}
                    <div dir={rtl ? 'rtl' : undefined} onClick={(event) => event.stopPropagation()}>{empty}</div>
                </NodeToolbar>
            ) : null}
        </div>
    );
};

/**
 * A competency card's classes: selected, the lens's mark, touched by a change being confirmed, picked, and what it is
 * to the press that links two.
 *
 * @param {boolean} selected Whether it is selected.
 * @param {object|null} mark The lens's mark.
 * @param {boolean} impact Whether a change being confirmed touches it.
 * @param {boolean} picked Whether it is picked for the bulk dock.
 * @param {object|null} link What it is to the press that links two.
 * @returns {Array} The classes.
 */
const cardClasses = (selected: boolean, mark: ItemMark | null, impact: boolean, picked: boolean,
    link: LinkLook | null): string[] => {
    const classes = ['local-dimensions-hubv2-card'];
    if (picked) {
        classes.push('local-dimensions-hubv2-card-picked');
    }
    if (selected) {
        classes.push('local-dimensions-hubv2-selected');
    }
    if (mark && mark.className) {
        classes.push(mark.className);
    }
    if (impact) {
        classes.push(IMPACT);
    }
    classes.push(...linkClasses(link));
    return classes;
};

/**
 * The line under a competency's name (cardline.ts). Its marks are drawing alone: the card's name says each in words.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, or nothing when it would be empty, and the name then stands in the card's middle.
 */
const CardSub = ({data}: {data: CompetencyData}): ReactNode => {
    // On the network the domain is beside the ID number, and all of them are related.
    const network = data.place === 'network';
    const node = network ? {...data.node, idnumber: networkLine(data.node, data.domain ?? '', true)} : data.node;
    const line = cardLine(node, data.mark, network ? 0 : data.relations, data.findings);
    return line ? (
        <div className="local-dimensions-hubv2-card-sub">
            {line.icon ? <i className={`fa ${line.icon}`} aria-hidden="true" /> : null}
            {line.words ? <span className="local-dimensions-hubv2-card-words" title={line.title}>{line.words}</span> : null}
            {line.marks.map((mark) => <i key={mark} className={`fa ${MARK_ICONS[mark]}`} aria-hidden="true" />)}
            <FindingMark count={line.findings} />
        </div>
    ) : null;
};

/**
 * The button that opens or closes a card's children, for the pointer alone: how many there are and a chevron, in one name.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button, or nothing where there is nothing to open or to close.
 */
const OpenButton = ({data}: {data: CompetencyData}): ReactNode => {
    const {labels, rtl, toggle} = useCanvas();
    const {node, expanded, opening, childcount, place} = data;
    if (!isOpenable(data)) {
        // What stands alone is not opened or closed, and says on its card all the same that its children are on their way.
        return data.top && opening ? (
            <span className="local-dimensions-hubv2-open" aria-hidden="true">
                <span className="spinner-border spinner-border-sm" />
            </span>
        ) : null;
    }
    const count = cardCount(node, childcount);
    /**
     * Open or close the children, without selecting the node.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    const onToggle = (event: MouseEvent): void => {
        event.stopPropagation();
        toggle(node.id);
    };
    return (
        <button
            type="button"
            className="local-dimensions-hubv2-open nodrag nopan"
            aria-expanded={expanded}
            aria-busy={opening ? true : undefined}
            aria-label={opensLabel(labels, data)}
            tabIndex={-1}
            onClick={onToggle}
            onKeyDown={keepKeys}
        >
            {count === null ? null : <span aria-hidden="true">{count}</span>}
            {opening ? <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                : <i className={`fa ${place ? CHEVRON_UNDER : chevron(expanded, rtl)}`} aria-hidden="true" />}
        </button>
    );
};

/**
 * Whether a card has that button. While a finger is on the card it is there as it was when the finger came down: a zoom that took
 * it from under one would leave the fingers' moves to nobody.
 *
 * @param {object} data The node's data.
 * @returns {boolean} Whether it has.
 */
const useOpens = ({held, place}: CompetencyData): boolean => {
    const {coarse, onrow = false} = useCanvas();
    const step = useStep({held});
    const [stood, setStood] = useState(onrow);
    if (!held && stood !== onrow) {
        setStood(onrow);
    }
    return place === 'row' ? step !== 'blocks' && stood : opensOnCard(step, coarse);
};

/**
 * What a row of a board has after its name while it is whole: what the lens says of it in the fewest signs, as a row of the tree
 * has it, and its findings. At rest it has nothing: its name says the rest.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The signs.
 */
const RowSigns = ({data}: {data: CompetencyData}): ReactNode => {
    const step = useStep(data);
    const meta = data.mark?.meta;
    return step !== 'whole' || data.place !== 'row' ? null : (
        <>
            {meta ? (
                <span className="local-dimensions-hubv2-card-sign" aria-hidden="true">
                    {meta.dashed ? <span className="local-dimensions-hubv2-ometa-unused" /> : null}
                    {meta.icon ? <i className={`fa ${meta.icon}`} /> : null}
                    {meta.sign ? <SimSign sign={meta.sign} /> : null}
                    {rowMark(meta).kept}
                </span>
            ) : null}
            <FindingMark count={data.findings} />
        </>
    );
};

/**
 * What a competency's card says of it at each step: its name with the line under it, the name alone, or, but for one of the first
 * level, nothing. On the network the name has its domain at each step that has words.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The words, or nothing.
 */
const CardWhat = ({data}: {data: CompetencyData}): ReactNode => {
    const step = useStep(data);
    // Where the line under the name is the lens's, or is not there.
    const line = data.place === 'network' && (step !== 'whole' || data.mark?.line)
        ? networkLine(data.node, data.domain ?? '', step === 'whole') : '';
    return step === 'blocks' && !isNamedFar(data) ? null : (
        <div className="local-dimensions-hubv2-card-text">
            <div className="local-dimensions-hubv2-card-title" title={data.node.shortname}>{data.node.shortname}</div>
            {line === '' ? null : <div className="local-dimensions-hubv2-card-domain" title={line}>{line}</div>}
            {step === 'whole' && data.place !== 'row' ? <CardSub data={data} /> : null}
        </div>
    );
};

/**
 * A competency's colour: a band, and from furthest off the whole card, unless a lens has its ground.
 *
 * @param {object} data The node's data.
 * @param {string} step What the zoom leaves of a card.
 * @returns {string} The colour, '' for none.
 */
const colourOf = (data: CompetencyData, step: CardStep): string =>
    (isHexColour(data.node.bgcolor) && (step !== 'blocks' || isNamedFar(data) || !data.mark) ? data.node.bgcolor : '');

/**
 * What a card has from far away in place of its line: the lens's strip, and the triangle of one with findings.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The two, or nothing.
 */
const FarSigns = ({data}: {data: CompetencyData}): ReactNode => {
    const step = useStep(data);
    return step === 'whole' ? null : (
        <>
            {data.mark ? <ReachStrip reach={data.mark.reach} /> : null}
            <FindingMark count={data.findings} far />
        </>
    );
};

/**
 * Whether a row of a board has its name alone with a sign on its corner, which the name is to end before.
 *
 * @param {object} data The node's data.
 * @param {string} step What the zoom leaves of a card.
 * @returns {boolean} Whether it has.
 */
const isSignedRow = (data: CompetencyData, step: CardStep): boolean => {
    const sign = data.mark?.meta?.sign;
    return data.place === 'row' && step === 'names' && sign !== undefined && sign !== 'open';
};

/** The disc of a sign: one of what is done, stops or lacks somebody is as large on the screen at any zoom; the empty one is not. */
const DISC = 'local-dimensions-hubv2-card-disc';
const DISC_KEEPS = 'local-dimensions-hubv2-card-disc local-dimensions-hubv2-card-disc--keeps';

/**
 * What a card is in a simulation: its sign on the corner, but on a row of a board read whole, which has it at its end; and, where a
 * line leads to its parent, a bar across that where the chain stops.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The two, or nothing.
 */
const SimCorner = ({data}: {data: CompetencyData}): ReactNode => {
    const step = useStep(data);
    const sign = data.mark?.meta?.sign;
    if (!sign) {
        return null;
    }
    const open = sign === 'open';
    const inrow = data.place === 'row';
    return (
        <>
            {inrow && (open || step === 'whole') ? null : (
                <span className={open ? DISC : DISC_KEEPS} aria-hidden="true"><SimSign sign={sign} /></span>
            )}
            {sign === 'stops' && !data.place && !data.top && data.depth > 1
                ? <span className="local-dimensions-hubv2-card-ends" aria-hidden="true" /> : null}
        </>
    );
};

/**
 * A competency's card: its colour, its name, the line under it, and the button that opens its children.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const CompetencyNode = ({data, selected}: NodeProps<CanvasNode>): ReactNode => {
    const {labels, rtl, multiselect, pick} = useCanvas();
    const {node, mark, impact, picked, inside, link, standing = false} = data as CompetencyData;
    const step = useStep(data);
    const opens = useOpens(data as CompetencyData);
    const {hovered, turn} = useHover(node.id);
    const own = useOwnFocus();
    const named = isNamedFar(data as CompetencyData);
    const colour = colourOf(data as CompetencyData, step);
    const classes = [...cardClasses(!!selected, mark, impact, picked, link), ...placeClasses(data), ...farClasses(data, step),
        ...lensClasses(data as CompetencyData),
        ...(step === 'blocks' && !named && colour ? [COLOURED] : []),
        ...(step !== 'whole' && mark && mark.reach > 0 ? [REACHED] : []),
        ...(isSignedRow(data as CompetencyData, step) ? ['local-dimensions-hubv2-card-signed'] : [])];
    return (
        <div className={classes.join(' ')} dir={rtl ? 'rtl' : undefined}
            title={step === 'blocks' && !named ? node.shortname : undefined}
            onMouseEnter={() => turn(true)} onMouseLeave={() => turn(false)} {...own}>
            <Handles />
            <CardTools id={node.id} name={node.shortname} hovered={hovered} />
            <LinkWords id={node.id} link={link} hovered={hovered} standing={standing} />
            <LinkEnds link={link} whole={false} />
            {multiselect && (step !== 'blocks' || picked) ? (
                // The label stops its click from also selecting the node; the box's change picks it.
                <label className="local-dimensions-hubv2-cardpick nodrag nopan"
                    onClick={(event: MouseEvent) => event.stopPropagation()}>
                    <input type="checkbox" className="local-dimensions-hubv2-pickbox" tabIndex={-1} checked={picked}
                        ref={halfFilled(inside > 0 && !picked)} onChange={() => pick(node.id)} onKeyDown={keepKeys} />
                    <span className="visually-hidden">{fill(labels.hubv2_bulk_select, node.shortname)}</span>
                </label>
            ) : null}
            <ImpactMark on={impact && step !== 'blocks'} />
            {colour ? (
                // The site's colour goes straight into the style, never through the stylesheet: only a hex value passes.
                <span className="local-dimensions-hubv2-cardband local-dimensions-hubv2-band" aria-hidden="true"
                    style={{backgroundColor: colour}} />
            ) : null}
            <CardWhat data={data as CompetencyData} />
            <RowSigns data={data as CompetencyData} />
            <FarSigns data={data as CompetencyData} />
            <SimCorner data={data as CompetencyData} />
            {opens ? <OpenButton data={data as CompetencyData} /> : null}
        </div>
    );
};

/** Its classes by what it says, written whole for the stylesheet's test. */
const MORE_CLASSES: Record<MoreWords['state'], string> = {
    more: 'local-dimensions-hubv2-card local-dimensions-hubv2-card-more',
    busy: 'local-dimensions-hubv2-card local-dimensions-hubv2-card-more local-dimensions-hubv2-card-more--busy',
    failed: 'local-dimensions-hubv2-card local-dimensions-hubv2-card-more local-dimensions-hubv2-card-more--failed',
};

/**
 * The pseudo-node in the place of children that are not read: loads the parent's next page, says that it is on its way, or that it
 * was lost, and asks for it again.
 *
 * All of the card is pressed for it, as the tree's row is: a finger misses the button, which is a line of small text. The press
 * gives the focus to the item and not to its button, which goes while the page is on its way. From furthest off it is a sign alone.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const MoreNode = ({data}: NodeProps<CanvasNode>): ReactNode => {
    const {loadMore, rtl} = useCanvas();
    const step = useStep(data);
    const {parent, words} = data as MoreData;
    /**
     * Ask for the page.
     *
     * @param {object} event The click.
     * @returns {void}
     */
    const onAsk = (event: MouseEvent<HTMLElement>): void => {
        event.currentTarget.closest<HTMLElement>(CARD_NODE)?.focus({preventScroll: true});
        loadMore(parent);
    };
    return (
        <div dir={rtl ? 'rtl' : undefined} aria-busy={words.state === 'busy' ? true : undefined}
            className={[MORE_CLASSES[words.state], ...placeClasses(data), ...STEP_CLASSES[step]].join(' ')}
            onClick={words.action ? onAsk : undefined}
            title={step === 'blocks' ? words.action || words.line : undefined}>
            <Handles source={false} />
            {step === 'blocks' && words.state === 'more' ? <i className="fa fa-ellipsis" aria-hidden="true" /> : null}
            {words.state === 'busy' ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : null}
            {words.state === 'failed' ? <i className="fa fa-triangle-exclamation" aria-hidden="true" /> : null}
            {step === 'blocks' ? null : (
                <div className="local-dimensions-hubv2-card-ask">
                    {words.state === 'more' ? null : <span className="local-dimensions-hubv2-card-lines">{words.line}</span>}
                    {words.action ? (
                        <button type="button" className={words.state === 'failed' ? 'btn btn-link btn-sm p-0 nodrag nopan'
                            : 'btn btn-sm btn-outline-secondary nodrag nopan'} tabIndex={-1}>
                            {words.action}
                        </button>
                    ) : null}
                </div>
            )}
        </div>
    );
};
