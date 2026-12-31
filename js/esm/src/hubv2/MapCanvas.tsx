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
 * The map: React Flow with its cards and lines, and what is drawn on the same ground, under or over them.
 *
 * It decides nothing. What the cards are is the graph's to say (graph.ts), how the library is told of them mapnodes.ts's, which
 * lines there are relationlines.ts's. What it holds is what the library measured, so that no such report draws the workspace again.
 *
 * What stands on the map and keeps its size is outside it (MapFoot.tsx, LinkCapsule.tsx): this box is written left to right
 * whatever the page is.
 *
 * @module     local_dimensions/hubv2/MapCanvas
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useMemo, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {Background, BackgroundVariant, ReactFlow} from '../../vendor/xyflow/xyflow.js';
import type {AriaLabelConfig, NodeChangeset} from '../../vendor/xyflow/xyflow.js';
import type {CardStep} from './cardstep';
import BoardFrames from './BoardFrames';
import {REACH} from './gestures';
import type {CanvasEdge, CanvasNode, Graph} from './graph';
import {keepDrawn} from './keepdrawn';
import type {Kept} from './keepdrawn';
import type {Viewport} from './keynav';
import LineCrowd from './LineCrowd';
import LineMarks from './LineMarks';
import {farNodes, sizedNodes, toldNodes} from './mapnodes';
import type {Measured} from './mapnodes';
import {isMany} from './mapsize';
import {CompetencyNode, FrameworkNode, MoreNode} from './Nodes';
import RelationEdge from './RelationEdge';
import {ZOOM_KEYS} from './shortcuts';
import {ZOOM} from './toolgroups';
import {useFingers} from './usefingers';
import {useLastFocus} from './uselastfocus';
import type {MapLines} from './usemaplines';
import type {ViewportFeed} from './viewportfeed';

/** Card components by node type; module-level so React Flow sees the same object on every render. */
const NODE_TYPES = {framework: FrameworkNode, competency: CompetencyNode, more: MoreNode};

/** The line of a relation, the same way; the tree's lines are the library's own. */
const EDGE_TYPES = {relation: RelationEdge};

/** The map's props. */
export type MapCanvasProps = Omit<Kept, 'fingers' | 'last'> & {
    // The structure's name, by which the library's own box is told, and the library's words.
    name: string,
    aria: Partial<AriaLabelConfig>,
    rtl: boolean,
    // What the zoom leaves of a card.
    step: CardStep,
    canvas: RefObject<HTMLElement | null>,
    graph: Graph,
    lines: Pick<MapLines, 'lines' | 'edges' | 'crowd' | 'open' | 'hears'>,
    // Whether a press links two, while which the Tab stop is told whether the keyboard is on it; and whether that is.
    linking: boolean,
    standing: boolean,
    // The view now, and who hears of every later one.
    read: () => Viewport,
    publish: ViewportFeed['publish'],
    // What the library reports of the cards.
    onNodesChange: (changes: NodeChangeset<CanvasNode>) => void,
};

/**
 * The map.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The map.
 */
const MapCanvas = (props: MapCanvasProps): ReactNode => {
    const {name, aria, rtl, step, canvas, graph, lines, stop, current, menu, first, linking, standing, read, publish,
        onNodesChange} = props;
    // Handing each measure back to the library keeps a card from being measured, and hidden for a frame, at every drawing.
    const [measured, setMeasured] = useState<Measured>({});
    const sized = useMemo(() => sizedNodes(graph.nodes, measured, rtl), [graph, measured, rtl]);
    const fingers = useFingers(canvas, step);
    const last = useLastFocus(canvas);
    const kept = useMemo(() => keepDrawn({stop, last, fingers, current, menu, first}),
        [stop, last, fingers, current, menu, first]);
    const far = useMemo(() => farNodes(sized, step), [sized, step]);
    const nodes = useMemo(() => toldNodes(far, {stop, standing: linking && standing, kept, fingers}),
        [far, stop, linking, standing, kept, fingers]);
    const edges = useMemo(() => [...graph.edges, ...lines.edges], [graph, lines.edges]);

    /**
     * Take what the library reports: the sizes it measured stay here.
     *
     * @param {object} changes The changes.
     * @returns {void}
     */
    const onChange = (changes: NodeChangeset<CanvasNode>): void => {
        const sizes = changes.getByType('dimensions').flatMap(({id, dimensions}) => (dimensions ? [[id, dimensions]] : []));
        if (sizes.length > 0) {
            setMeasured((before) => ({...before, ...Object.fromEntries(sizes)}));
        }
        onNodesChange(changes);
    };
    const onMove = useCallback((event: unknown, viewport: Viewport): void => publish(viewport), [publish]);

    return (
        <ReactFlow<CanvasNode, CanvasEdge>
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            onNodesChange={onChange}
            onMove={onMove}
            onlyRenderVisibleElements={isMany(graph.nodes.length)}
            // The workspace's own keyboard (walk) replaces the library's: no tabindex 0 on
            // every node, no Enter, Space or Escape of its own, no pan on focus.
            nodesFocusable={false}
            nodesDraggable={false}
            nodesConnectable={false}
            edgesFocusable={false}
            // The selected card's edges stay under the other cards.
            elevateEdgesOnSelect={false}
            selectNodesOnDrag={false}
            // A hand that means to stay still goes a little way: that is a press on a card or on a
            // line, and no pan.
            paneDragThreshold={REACH}
            deleteKeyCode={null}
            selectionKeyCode={null}
            multiSelectionKeyCode={null}
            zoomOnDoubleClick={false}
            zoomOnScroll={false}
            zoomOnPinch
            preventScrolling={false}
            zoomActivationKeyCode={ZOOM_KEYS}
            minZoom={ZOOM.min}
            maxZoom={ZOOM.max}
            ariaLabelConfig={aria}
            // The library's wrapper is an application; it is named after the framework it draws.
            aria-label={name}
            proOptions={{hideAttribution: true}}
        >
            <Background variant={BackgroundVariant.Dots} gap={18} size={1} className="local-dimensions-hubv2-dots" />
            {graph.frames ? <BoardFrames frames={graph.frames} /> : null}
            {lines.crowd ? <LineCrowd {...lines.crowd} /> : null}
            <LineMarks canvas={canvas} lines={lines.lines} boxes={graph.boxes} open={lines.open} read={read} may={lines.hears} />
        </ReactFlow>
    );
};

export default MapCanvas;
