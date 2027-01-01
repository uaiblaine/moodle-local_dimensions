var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The map: React Flow with its cards and lines, and what is drawn on the same ground, under or over them.
 *
 * It is where the cards glide to other places (useglide.ts): they are drawn here at every frame of that, and nothing else is.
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
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Background, BackgroundVariant, ReactFlow } from "../../vendor/xyflow/xyflow.js";
import BoardFrames from "./BoardFrames";
import { REACH } from "./gestures";
import { keepDrawn } from "./keepdrawn";
import LineCrowd from "./LineCrowd";
import LineMarks from "./LineMarks";
import { farNodes, sameNodes, sizedNodes, toldNodes } from "./mapnodes";
import { isMany } from "./mapsize";
import { CompetencyNode, FrameworkNode, MoreNode } from "./Nodes";
import RelationEdge from "./RelationEdge";
import { ZOOM_KEYS } from "./shortcuts";
import { ZOOM } from "./toolgroups";
import { useFingers } from "./usefingers";
import { useLastFocus } from "./uselastfocus";
import { placedNodes, useGlide } from "./useglide";
const isSameCard = /* @__PURE__ */ __name((before, now) => before.id === now.id && before.data === now.data && before.selected === now.selected, "isSameCard");
const NODE_TYPES = {
  framework: memo(FrameworkNode, isSameCard),
  competency: memo(CompetencyNode, isSameCard),
  more: memo(MoreNode, isSameCard)
};
const EDGE_TYPES = { relation: RelationEdge };
const GLIDES = "local-dimensions-hubv2-map--glides";
const MapCanvas = /* @__PURE__ */ __name((props) => {
  const {
    name,
    aria,
    rtl,
    step,
    canvas,
    graph,
    glide,
    lines,
    stop,
    current,
    menu,
    first,
    linking,
    standing,
    read,
    publish,
    onNodesChange
  } = props;
  const [measured, setMeasured] = useState({});
  const were = useRef([]);
  const sized = useMemo(() => sameNodes(sizedNodes(graph.nodes, measured, rtl), were.current), [graph, measured, rtl]);
  were.current = sized;
  const fingers = useFingers(canvas, step);
  const last = useLastFocus(canvas);
  const kept = useMemo(
    () => keepDrawn({ stop, last, fingers, current, menu, first }),
    [stop, last, fingers, current, menu, first]
  );
  const far = useMemo(() => farNodes(sized, step), [sized, step]);
  const nodes = useMemo(
    () => toldNodes(far, { stop, standing: linking && standing, kept, fingers }),
    [far, stop, linking, standing, kept, fingers]
  );
  const gliding = useGlide(glide, { graph, canvas });
  const placed = useMemo(() => placedNodes(nodes, gliding), [nodes, gliding]);
  const { hears } = lines;
  const may = useCallback(() => !glide.runs() && hears(), [glide, hears]);
  const edges = useMemo(() => [...graph.edges, ...lines.edges], [graph, lines.edges]);
  const many = isMany(graph.nodes.length);
  const [had, setHad] = useState(many);
  useEffect(() => setHad(many), [many]);
  const onChange = /* @__PURE__ */ __name((changes) => {
    const sizes = changes.getByType("dimensions").flatMap(({ id, dimensions }) => dimensions ? [[id, dimensions]] : []);
    if (sizes.length > 0) {
      setMeasured((before) => sizes.every(([id]) => id in before) ? before : { ...before, ...Object.fromEntries(sizes) });
    }
    onNodesChange(changes);
  }, "onChange");
  const onMove = useCallback((event, viewport) => publish(viewport), [publish]);
  return /* @__PURE__ */ jsxDEV(
    ReactFlow,
    {
      className: gliding ? GLIDES : void 0,
      nodes: placed,
      edges,
      nodeTypes: NODE_TYPES,
      edgeTypes: EDGE_TYPES,
      onNodesChange: onChange,
      onMove,
      onlyRenderVisibleElements: many || had,
      nodesFocusable: false,
      nodesDraggable: false,
      nodesConnectable: false,
      edgesFocusable: false,
      elevateEdgesOnSelect: false,
      selectNodesOnDrag: false,
      paneDragThreshold: REACH,
      deleteKeyCode: null,
      selectionKeyCode: null,
      multiSelectionKeyCode: null,
      zoomOnDoubleClick: false,
      zoomOnScroll: false,
      zoomOnPinch: true,
      preventScrolling: false,
      zoomActivationKeyCode: ZOOM_KEYS,
      minZoom: ZOOM.min,
      maxZoom: ZOOM.max,
      ariaLabelConfig: aria,
      "aria-label": name,
      proOptions: { hideAttribution: true },
      children: [
        /* @__PURE__ */ jsxDEV(Background, { variant: BackgroundVariant.Dots, gap: 18, size: 1, className: "local-dimensions-hubv2-dots" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapCanvas.tsx",
          lineNumber: 192,
          columnNumber: 13
        }),
        graph.frames ? /* @__PURE__ */ jsxDEV(BoardFrames, { frames: graph.frames }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapCanvas.tsx",
          lineNumber: 193,
          columnNumber: 29
        }) : null,
        lines.crowd ? /* @__PURE__ */ jsxDEV(LineCrowd, { ...lines.crowd }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapCanvas.tsx",
          lineNumber: 194,
          columnNumber: 28
        }) : null,
        /* @__PURE__ */ jsxDEV(LineMarks, { canvas, lines: lines.lines, boxes: graph.boxes, open: lines.open, read, may }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapCanvas.tsx",
          lineNumber: 195,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapCanvas.tsx",
      lineNumber: 156,
      columnNumber: 9
    }
  );
}, "MapCanvas");
var MapCanvas_default = MapCanvas;
export {
  MapCanvas_default as default
};
//# sourceMappingURL=MapCanvas.dev.js.map
