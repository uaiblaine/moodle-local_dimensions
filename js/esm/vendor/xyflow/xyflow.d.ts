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
 * Hand-written, narrow declarations of the vendored React Flow module (xyflow.js beside this file).
 *
 * Only what the canvas uses, in the shape @xyflow/react 13.1.0 declares it
 * (node_modules/@xyflow/react/dist/index.d.ts and @xyflow/system/dist/index.d.ts of that release).
 * The real declarations are not vendored: they span two packages and some 4,000 lines, and core's
 * build compiles every .ts under js/esm/src, which is why this file and the module live outside it.
 * A name the canvas starts using is declared here first, from those sources, or tsc fails.
 *
 * @module     local_dimensions/vendor/xyflow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ComponentType, CSSProperties, HTMLAttributes, MouseEvent as ReactMouseEvent, ReactNode, SVGAttributes} from 'react';

/** Which side of a node a handle sits on (an enum of strings in the library). */
export declare const Position: {readonly Left: 'left', readonly Top: 'top', readonly Right: 'right', readonly Bottom: 'bottom'};
export type Position = 'left' | 'top' | 'right' | 'bottom';

/** The background's pattern (an enum of strings in the library). */
export declare const BackgroundVariant: {readonly Lines: 'lines', readonly Dots: 'dots', readonly Cross: 'cross'};
export type BackgroundVariant = 'lines' | 'dots' | 'cross';

/** A point on the canvas. */
export type XYPosition = {x: number, y: number};

/** A connection point the library is told of, in the place of one it would measure; in the node's own pixels. */
export type NodeHandle = {type: 'source' | 'target', position: Position, x: number, y: number, width?: number, height?: number};

/** A node as the canvas hands it to the library. */
export type Node<NodeData extends Record<string, unknown> = Record<string, unknown>, NodeType extends string = string> = {
    id: string,
    position: XYPosition,
    data: NodeData,
    type?: NodeType,
    width?: number,
    height?: number,
    selected?: boolean,
    selectable?: boolean,
    draggable?: boolean,
    connectable?: boolean,
    deletable?: boolean,
    focusable?: boolean,
    className?: string,
    ariaLabel?: string,
    ariaRole?: string,
    domAttributes?: Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'style' | 'className' | 'draggable' | 'role' | 'aria-label'>,
    measured?: {width?: number, height?: number},
    /** Its connection points: with them and `measured` the library makes no node to measure it. */
    handles?: NodeHandle[],
    /** Whether it is being dragged: of the nodes out of sight the library still makes these. */
    dragging?: boolean,
};

/** An edge as the canvas hands it to the library. */
export type Edge<EdgeData extends Record<string, unknown> = Record<string, unknown>, EdgeType extends string = string> = {
    id: string,
    source: string,
    target: string,
    type?: EdgeType,
    data?: EdgeData,
    className?: string,
    selectable?: boolean,
    focusable?: boolean,
    deletable?: boolean,
    zIndex?: number,
    /** How wide the band round the line that hears the pointer is; 0 draws none. */
    interactionWidth?: number,
    /**
     * The edge's name. The library names an edge without one "Edge from <source> to <target>", and
     * writes no name at all for null: its EdgeWrapper tests `edge.ariaLabel === null`, though its own
     * declaration says string only.
     */
    ariaLabel?: string | null,
    ariaRole?: string,
    domAttributes?: Omit<SVGAttributes<SVGGElement>,
        'id' | 'style' | 'className' | 'role' | 'aria-label' | 'dangerouslySetInnerHTML'>,
};

/** What a custom node component receives. */
export type NodeProps<NodeType extends Node = Node> = {
    id: string,
    data: NodeType['data'],
    type: string,
    selected: boolean,
    width?: number,
    height?: number,
};

/** What a custom edge component receives. */
export type EdgeProps<EdgeType extends Edge = Edge> = {
    id: string,
    source: string,
    target: string,
    data?: EdgeType['data'],
    sourceX: number,
    sourceY: number,
    targetX: number,
    targetY: number,
    sourcePosition: Position,
    targetPosition: Position,
    markerEnd?: string,
    style?: CSSProperties,
};

/** A node's measured size, as the library reports it. */
export type DimensionChange = {id: string, type: 'dimensions', dimensions?: {width: number, height: number}, resizing?: boolean,
    setAttributes?: boolean | 'width' | 'height'};

/** A node selected or unselected, by click or keyboard. */
export type SelectionChange = {id: string, type: 'select', selected: boolean};

/** A change the library reports for a node: only selection and measurement reach the canvas. */
export type NodeChange<NodeType extends Node = Node> =
    DimensionChange
    | SelectionChange
    | {id: string, type: 'position', position?: XYPosition, positionAbsolute?: XYPosition, dragging?: boolean}
    | {id: string, type: 'remove'}
    | {id: string, type: 'add', item: NodeType, index?: number}
    | {id: string, type: 'replace', item: NodeType}
    | {id: string, type: 'update', item: Partial<NodeType>}
    | {id: string, type: 'data', data: Partial<NodeType['data']>, replace?: false}
    | {id: string, type: 'data', data: NodeType['data'], replace: true};

/**
 * The batch of changes onNodesChange receives: a class instance in the library, of which the canvas
 * reads the changes by type. No value is exported: the canvas never builds one.
 */
export type NodeChangeset<NodeType extends Node = Node> = {
    getByType: <T extends NodeChange<NodeType>['type']>(changeType: T) => Extract<NodeChange<NodeType>, {type: T}>[],
};

/** The library's labels for its own controls and descriptions. */
export type AriaLabelConfig = {
    'node.a11yDescription.default': string,
    'node.a11yDescription.keyboardDisabled': string,
    'node.a11yDescription.ariaLiveMessage': (params: {direction: string, x: number, y: number}) => string,
    'edge.a11yDescription.default': string,
    'controls.ariaLabel': string,
    'controls.zoomIn.ariaLabel': string,
    'controls.zoomOut.ariaLabel': string,
    'controls.fitView.ariaLabel': string,
    'controls.interactive.ariaLabel': string,
    'minimap.ariaLabel': string,
    'handle.ariaLabel': string,
};

/** A fitView length: a number of pixels, '24px', or a share of the view such as '5%'. */
export type PaddingWithUnit = number | `${number}px` | `${number}%`;

/** A fitView padding: one length all round, or one per side. */
export type FitPadding = PaddingWithUnit
    | {top?: PaddingWithUnit, right?: PaddingWithUnit, bottom?: PaddingWithUnit, left?: PaddingWithUnit,
        x?: PaddingWithUnit, y?: PaddingWithUnit};

/** How fitView frames the nodes. */
export type FitViewOptions = {padding?: FitPadding, minZoom?: number, maxZoom?: number, duration?: number, nodes?: {id: string}[],
    interpolate?: 'smooth' | 'linear'};

/** The props of <ReactFlow> the canvas sets. */
export type ReactFlowProps<NodeType extends Node = Node, EdgeType extends Edge = Edge> = {
    nodes: NodeType[],
    edges: EdgeType[],
    nodeTypes?: Record<string, ComponentType<NodeProps<NodeType>>>,
    edgeTypes?: Record<string, ComponentType<EdgeProps<EdgeType>>>,
    onNodesChange?: (changes: NodeChangeset<NodeType>) => void,
    onPaneClick?: (event: ReactMouseEvent) => void,
    // Whether only the nodes and the edges in sight are made.
    onlyRenderVisibleElements?: boolean,
    // Every change of the view, the fitted view and a programmatic one included.
    onMove?: (event: unknown, viewport: {x: number, y: number, zoom: number}) => void,
    nodesDraggable?: boolean,
    nodesConnectable?: boolean,
    nodesFocusable?: boolean,
    edgesFocusable?: boolean,
    elementsSelectable?: boolean,
    elevateEdgesOnSelect?: boolean,
    selectNodesOnDrag?: boolean,
    // How far the pointer goes before a press on the ground pans, in pixels; a press that went less is a click still.
    paneDragThreshold?: number,
    deleteKeyCode?: string | string[] | null,
    selectionKeyCode?: string | string[] | null,
    multiSelectionKeyCode?: string | string[] | null,
    zoomOnDoubleClick?: boolean,
    zoomOnScroll?: boolean,
    zoomOnPinch?: boolean,
    preventScrolling?: boolean,
    zoomActivationKeyCode?: string | string[] | null,
    autoPanOnNodeFocus?: boolean,
    fitView?: boolean,
    fitViewOptions?: FitViewOptions,
    minZoom?: number,
    maxZoom?: number,
    ariaLabelConfig?: Partial<AriaLabelConfig>,
    proOptions?: {hideAttribution?: boolean},
    className?: string,
    children?: ReactNode,
    'aria-label'?: string,
};

/** The canvas itself. */
export declare function ReactFlow<NodeType extends Node = Node, EdgeType extends Edge = Edge>(
    props: ReactFlowProps<NodeType, EdgeType>,
): ReactNode;

/** Provides the store useReactFlow() reads, above <ReactFlow>. */
export declare function ReactFlowProvider(props: {children?: ReactNode}): ReactNode;

/** The patterned background. */
export declare function Background(props: {variant?: BackgroundVariant, gap?: number, size?: number, className?: string}): ReactNode;

/** Zoom and fit buttons. */
export declare function Controls(props: {showInteractive?: boolean, showZoom?: boolean, showFitView?: boolean, className?: string,
    fitViewOptions?: FitViewOptions, position?: string}): ReactNode;

/** The overview map. */
export declare function MiniMap(props: {pannable?: boolean, zoomable?: boolean, className?: string,
    nodeClassName?: string | ((node: Node) => string), ariaLabel?: string | null, position?: string,
    style?: CSSProperties}): ReactNode;

/**
 * A box beside a node, drawn outside the zoomed layer: it follows the node and keeps its size at any zoom. It is a
 * portal into the canvas's renderer, so React's events still bubble to the node's component.
 */
export declare function NodeToolbar(props: {isVisible?: boolean, position?: Position, offset?: number,
    align?: 'center' | 'start' | 'end', className?: string, style?: CSSProperties, children?: ReactNode}): ReactNode;

/** A connection point on a node; every edge needs one at each end. */
export declare function Handle(props: {type: 'source' | 'target', position: Position, isConnectable?: boolean,
    className?: string}): ReactNode;

/** The path of an edge, drawn by the library. */
export declare function BaseEdge(props: {id?: string, path: string, className?: string, style?: CSSProperties,
    markerEnd?: string, interactionWidth?: number}): ReactNode;

/** Renders HTML labels of edges in a layer above the canvas. */
export declare function EdgeLabelRenderer(props: {children?: ReactNode}): ReactNode;

/** The path of a smooth-step edge: [path, labelX, labelY, offsetX, offsetY]. */
export declare function getSmoothStepPath(params: {sourceX: number, sourceY: number, sourcePosition?: Position,
    targetX: number, targetY: number, targetPosition?: Position, borderRadius?: number, offset?: number}):
    [string, number, number, number, number];

/** The canvas's imperative helpers. */
export type ReactFlowInstance = {
    // A move with a duration is a flight by itself, which draws back on its way to what is far; 'linear' goes straight there.
    setCenter: (x: number, y: number, options?: {zoom?: number, duration?: number, interpolate?: 'smooth' | 'linear'}) =>
        Promise<boolean>,
    fitView: (options?: FitViewOptions) => Promise<boolean>,
    zoomIn: (options?: {duration?: number}) => Promise<boolean>,
    zoomOut: (options?: {duration?: number}) => Promise<boolean>,
    zoomTo: (zoom: number, options?: {duration?: number}) => Promise<boolean>,
    getZoom: () => number,
    getViewport: () => {x: number, y: number, zoom: number},
    setViewport: (viewport: {x: number, y: number, zoom: number},
        options?: {duration?: number, interpolate?: 'smooth' | 'linear'}) => Promise<boolean>,
};

/** The canvas's imperative helpers, inside a ReactFlowProvider. */
export declare function useReactFlow(): ReactFlowInstance;
