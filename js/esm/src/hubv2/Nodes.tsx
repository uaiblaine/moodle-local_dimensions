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
 * The canvas's node cards and its rule edge.
 *
 * A lens's mark (lenses.ts) adds a class to a card (a stepped ground with its own ink, a dashed edge, a quieter
 * card), replaces the line under its name with the lens's words and may put an icon and a "+2 elsewhere" count
 * on it; while the checker is open a card with findings carries a warning mark and their count; while a
 * dialogue confirms a change, the cards it touches carry the impact mark. Each is said in the node's name
 * (graph.ts), never by the drawing alone.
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
 * hover, on focus and while anything is picked. A picked card says so in its name (graph.ts), and its ground is the
 * brand's tint.
 *
 * In a language written right to left the tree grows leftwards: a card's parent edge arrives on its
 * right and its children's leave from its left, and the chevrons point the other way. React Flow's
 * own layer stays left to right (its coordinates need it); each card takes the page's direction back.
 *
 * @module     local_dimensions/hubv2/Nodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {createContext, useContext, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode} from 'react';
import {BaseEdge, EdgeLabelRenderer, Handle, NodeToolbar, Position, getSmoothStepPath} from '../../vendor/xyflow/xyflow.js';
import type {EdgeProps, NodeProps} from '../../vendor/xyflow/xyflow.js';
import {cardCount} from './graph';
import type {CanvasEdge, CanvasNode, CompetencyData, FrameworkData, MoreData} from './graph';
import {isHexColour} from './html';
import {elsewhereText} from './lenses';
import type {ItemMark} from './lenses';
import {fill, fillCount} from './strings';
import type {Labels} from './strings';
import {Toolbar} from './Toolbar';
import type {ToolPress} from './Toolbar';
import type {ItemTools} from './itemtools';
import {ROOT} from './tree';

/** What the cards need from the canvas. */
export type CanvasActions = {
    labels: Labels,
    pagesize: number,
    /** Whether the tree grows right to left. */
    rtl: boolean,
    toggle: (id: number) => void,
    loadMore: (parent: number) => void,
    // A card's toolbar (ROOT for the framework's), given whether the pointer is on the card; the card whose menu is
    // open here; a press on a toolbar's button; and the pointer coming to a card or leaving it.
    toolsFor: (id: number, hovered: boolean) => ItemTools | null,
    menuOpen: number | null,
    press: (id: number, ...pressed: Parameters<ToolPress>) => void,
    hover: (id: number, on: boolean) => void,
    // Whether the viewer may pick competencies for the bulk dock (a manager), and picking or releasing one.
    multiselect: boolean,
    pick: (id: number) => void,
};

/** The canvas's actions, provided by Hub. */
export const CanvasContext = createContext<CanvasActions | null>(null);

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

/** The tile's colours by depth, when the competency has no colour of its own; deeper ones take the last. */
const DEPTH_TILES = [
    'local-dimensions-hubv2-tile-depth1',
    'local-dimensions-hubv2-tile-depth2',
    'local-dimensions-hubv2-tile-depth3',
    'local-dimensions-hubv2-tile-depth4',
];

/** The class of a card a change being confirmed touches (an impact preview). */
const IMPACT = 'local-dimensions-hubv2-impact';

/**
 * The warning mark of a card with findings while the checker is open: a triangle and the count, hidden from
 * assistive technology (the card's name says "2 findings").
 *
 * @param {object} props The props.
 * @returns {ReactNode} The mark, or nothing without findings.
 */
const FindingMark = ({count}: {count: number}): ReactNode => (count > 0 ? (
    <span className="local-dimensions-hubv2-findmark" aria-hidden="true">
        <i className="fa fa-triangle-exclamation" />{count}
    </span>
) : null);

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
 * The chevron of a card's expand button: towards the children to open them, back to close them.
 *
 * @param {boolean} expanded Whether the children are shown.
 * @param {boolean} rtl Whether the tree grows right to left.
 * @returns {string} The Font Awesome class.
 */
export const chevron = (expanded: boolean, rtl: boolean): string =>
    (expanded !== rtl ? 'fa-chevron-left' : 'fa-chevron-right');

/**
 * How far a card's toolbar comes down over the card's top edge, in pixels, so the pointer finds no gap on its way.
 * It does not shrink with the card, so it is less than the card's padding: the name stays clear zoomed out too.
 */
const TOOLBAR_OVERLAP = 4;

/** The toolbar's layer: above the zoomed one, under the overview map and the controls. */
const TOOLBAR_LAYER = {zIndex: 5};

/**
 * Whether the pointer is on a card, its toolbar included, told to the workspace too.
 *
 * @param {number} id The card's competency, ROOT for the framework.
 * @returns {object} The state, and what turns it on and off.
 */
const useHover = (id: number): {hovered: boolean, turn: (on: boolean) => void} => {
    const {hover} = useCanvas();
    const [hovered, setHovered] = useState(false);
    /**
     * Take the pointer's coming or going.
     *
     * @param {boolean} on Whether it came.
     * @returns {void}
     */
    const turn = (on: boolean): void => {
        setHovered(on);
        hover(id, on);
    };
    return {hovered, turn};
};

/**
 * A card's toolbar, above the card at its start, at the same size whatever the zoom.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The toolbar, or nothing.
 */
const CardTools = ({id, name, hovered}: {id: number, name: string, hovered: boolean}): ReactNode => {
    const {labels, rtl, toolsFor, menuOpen, press} = useCanvas();
    const tools = toolsFor(id, hovered);
    return tools ? (
        <NodeToolbar isVisible position={Position.Top} align={rtl ? 'end' : 'start'} offset={-TOOLBAR_OVERLAP}
            className="local-dimensions-hubv2-cardtools nodrag nopan" style={TOOLBAR_LAYER}>
            <Toolbar labels={labels} name={name} tools={tools} row={false} menuopen={menuOpen === id} rtl={rtl}
                onPress={(action, event) => press(id, action, event)} />
        </NodeToolbar>
    ) : null;
};

/**
 * The framework's card, at the left of the tree.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const FrameworkNode = ({data, selected}: NodeProps<CanvasNode>): ReactNode => {
    const {labels, rtl} = useCanvas();
    const {hovered, turn} = useHover(ROOT);
    const {framework, count, findings, impact} = data as FrameworkData;
    const classes = ['local-dimensions-hubv2-card', 'local-dimensions-hubv2-card-framework'];
    if (selected) {
        classes.push('local-dimensions-hubv2-selected');
    }
    if (impact) {
        classes.push(IMPACT);
    }
    return (
        <div className={classes.join(' ')} dir={rtl ? 'rtl' : undefined}
            onMouseEnter={() => turn(true)} onMouseLeave={() => turn(false)}>
            <CardTools id={ROOT} name={framework.shortname} hovered={hovered} />
            <ImpactMark on={impact} />
            <span className="local-dimensions-hubv2-tile local-dimensions-hubv2-tile-framework" aria-hidden="true">
                <i className="fa fa-sitemap" />
            </span>
            <span className="local-dimensions-hubv2-card-text">
                <span className="local-dimensions-hubv2-card-title">{framework.shortname}</span>
                <span className="local-dimensions-hubv2-card-sub">{fillCount(labels, 'hubv2_competencies', count)}</span>
            </span>
            <FindingMark count={findings} />
            <Handles target={false} />
        </div>
    );
};

/**
 * The "+2 elsewhere" mark of a card whose related competencies are not all drawn; its words are in the name.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The mark, or nothing.
 */
const Elsewhere = ({labels, mark}: {labels: Labels, mark: ItemMark | null}): ReactNode => (mark && mark.elsewhere > 0 ? (
    <span className="local-dimensions-hubv2-elsewhere" aria-hidden="true">{elsewhereText(labels, mark.elsewhere)}</span>
) : null);

/**
 * A competency card's classes: selected, being moved, the lens's mark, touched by a change being confirmed, picked.
 *
 * @param {boolean} selected Whether it is selected.
 * @param {boolean} moving Whether it is being moved.
 * @param {object|null} mark The lens's mark.
 * @param {boolean} impact Whether a change being confirmed touches it.
 * @param {boolean} picked Whether it is picked for the bulk dock.
 * @returns {Array} The classes.
 */
const cardClasses = (selected: boolean, moving: boolean, mark: ItemMark | null, impact: boolean, picked: boolean): string[] => {
    const classes = ['local-dimensions-hubv2-card'];
    if (picked) {
        classes.push('local-dimensions-hubv2-card-picked');
    }
    if (selected) {
        classes.push('local-dimensions-hubv2-selected');
    }
    if (moving) {
        classes.push('local-dimensions-hubv2-moving');
    }
    if (mark && mark.className) {
        classes.push(mark.className);
    }
    if (impact) {
        classes.push(IMPACT);
    }
    return classes;
};

/**
 * The line under a competency's name: the lens's answer, with its icon, in place of the taxonomy; without a lens,
 * the rule's label or the taxonomy.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line.
 */
const CardLine = ({data}: {data: CompetencyData}): ReactNode => {
    const {node, mark} = data;
    if (!mark || !mark.line) {
        return node.ruletype ? node.rulelabel : node.taxonomy;
    }
    return (
        <>
            {mark.icon ? <i className={`fa ${mark.icon} me-1`} aria-hidden="true" /> : null}
            {mark.line}
        </>
    );
};

/**
 * A competency's card: its colour or depth tile, its name, its taxonomy or rule, a count, and
 * the button that opens its children.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const CompetencyNode = ({data, selected}: NodeProps<CanvasNode>): ReactNode => {
    const {labels, rtl, toggle, multiselect, pick} = useCanvas();
    const {node, expanded, childcount, depth, moving, mark, findings, impact, picked} = data as CompetencyData;
    const {hovered, turn} = useHover(node.id);
    // The admin's colours go straight into the style, never through the stylesheet: only a hex value passes.
    const tilestyle = isHexColour(node.bgcolor)
        ? {backgroundColor: node.bgcolor, color: isHexColour(node.textcolor) ? node.textcolor : undefined}
        : undefined;
    const tileclass = tilestyle ? 'local-dimensions-hubv2-tile-custom' : DEPTH_TILES[Math.min(depth, DEPTH_TILES.length) - 1];
    // Without the admin's text colour the custom tile is a swatch: no glyph whose contrast is unknown.
    const glyph = !tilestyle || tilestyle.color ? <i className="fa fa-bullseye" /> : null;
    const shown = cardCount(node, childcount);
    const countlabel = shown ? fillCount(labels, shown.kind === 'children' ? 'hubv2_children' : 'hubv2_courses', shown.count) : '';
    const classes = cardClasses(!!selected, moving, mark, impact, picked);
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
        <div className={classes.join(' ')} dir={rtl ? 'rtl' : undefined}
            onMouseEnter={() => turn(true)} onMouseLeave={() => turn(false)}>
            <Handles />
            <CardTools id={node.id} name={node.shortname} hovered={hovered} />
            {multiselect ? (
                // The label stops its click from also selecting the node; the box's change picks it.
                <label className="local-dimensions-hubv2-cardpick nodrag nopan"
                    onClick={(event: MouseEvent) => event.stopPropagation()}>
                    <input type="checkbox" className="local-dimensions-hubv2-pickbox" tabIndex={-1} checked={picked}
                        onChange={() => pick(node.id)} onKeyDown={keepKeys} />
                    <span className="visually-hidden">{fill(labels.hubv2_bulk_select, node.shortname)}</span>
                </label>
            ) : null}
            <ImpactMark on={impact} />
            <span className={`local-dimensions-hubv2-tile ${tileclass}`} style={tilestyle} aria-hidden="true">{glyph}</span>
            <span className="local-dimensions-hubv2-card-text">
                <span className="local-dimensions-hubv2-card-title">{node.shortname}</span>
                <span className="local-dimensions-hubv2-card-sub"><CardLine data={data as CompetencyData} /></span>
            </span>
            <Elsewhere labels={labels} mark={mark} />
            <FindingMark count={findings} />
            {shown ? (
                <span className="local-dimensions-hubv2-pill" title={countlabel}>
                    <span aria-hidden="true">{shown.count}</span>
                    <span className="visually-hidden">{countlabel}</span>
                </span>
            ) : null}
            {node.haschildren ? (
                <button
                    type="button"
                    className="local-dimensions-hubv2-toggle nodrag nopan"
                    aria-expanded={expanded}
                    aria-label={fill(labels[expanded ? 'hubv2_collapse' : 'hubv2_expand'], node.shortname)}
                    tabIndex={-1}
                    onClick={onToggle}
                    onKeyDown={keepKeys}
                >
                    <i className={`fa ${chevron(expanded, rtl)}`} aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
};

/**
 * The pseudo-node after a partly loaded branch: loads the parent's next page.
 *
 * @param {object} props The node's props.
 * @returns {ReactNode} The card.
 */
export const MoreNode = ({data}: NodeProps<CanvasNode>): ReactNode => {
    const {labels, loadMore, pagesize, rtl} = useCanvas();
    const {parent, remaining} = data as MoreData;
    return (
        <div className="local-dimensions-hubv2-card local-dimensions-hubv2-card-more" dir={rtl ? 'rtl' : undefined}>
            <Handles source={false} />
            <button type="button" className="btn btn-sm btn-outline-secondary nodrag nopan" tabIndex={-1}
                onClick={() => loadMore(parent)}>
                {fill(labels.hubv2_loadmore, String(Math.min(remaining, pagesize)))}
            </button>
        </div>
    );
};

/**
 * The edge from a competency with a rule to one of its children: the rule's colour, and the
 * rule's label once, near the parent, on the first child's edge, on the side the children are.
 *
 * @param {object} props The edge's props.
 * @returns {ReactNode} The edge.
 */
export const RuleEdge = (props: EdgeProps<CanvasEdge>): ReactNode => {
    const {id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data} = props;
    const [path] = getSmoothStepPath({sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition});
    // Right to left, the children are to the parent's left: the label ends 14px left of the handle.
    const placement = sourcePosition === Position.Left
        ? `translate(-100%, -50%) translate(${sourceX - 14}px, ${sourceY}px)`
        : `translate(0, -50%) translate(${sourceX + 14}px, ${sourceY}px)`;
    return (
        <>
            <BaseEdge id={id} path={path} />
            {data && data.label ? (
                <EdgeLabelRenderer>
                    <div
                        className="local-dimensions-hubv2-edge-label"
                        style={{transform: placement}}
                    >
                        {data.label}
                    </div>
                </EdgeLabelRenderer>
            ) : null}
        </>
    );
};
