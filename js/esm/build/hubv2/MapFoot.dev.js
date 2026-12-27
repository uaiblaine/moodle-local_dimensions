var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit
 * one line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the
 * legend is folded, and it and the overview map are not both open: opening one closes the other.
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useRef, useState } from "react";
import { MiniMap } from "../../vendor/xyflow/xyflow.js";
import Legend from "./Legend";
import MapTools from "./MapTools";
import { useRoom } from "./useroom";
const MINIMAP = { width: 140, height: 96 };
const NARROW = 400;
const useNarrow = /* @__PURE__ */ __name((foot) => {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const box = foot.current?.parentElement;
    if (!box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => setNarrow(box.clientWidth < NARROW), "measure");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [foot]);
  return narrow;
}, "useNarrow");
const MapFoot = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, facts, read, subscribe, onRun, minimap, onMinimap, legend, onRoom, over } = props;
  const box = useRef(null);
  const narrow = useNarrow(box);
  const [opened, setOpened] = useState(false);
  useRoom(box, onRoom);
  const folded = !opened;
  const toggle = /* @__PURE__ */ __name(() => {
    setOpened(folded);
    if (folded) {
      onMinimap(false);
    }
  }, "toggle");
  const run = /* @__PURE__ */ __name((id) => {
    if (id !== "minimap") {
      onRun(id);
      return;
    }
    setOpened(false);
    onMinimap(!minimap);
  }, "run");
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-mapfoot", children: [
    /* @__PURE__ */ jsxDEV(MapTools, { labels, rtl, facts: { ...facts, minimap }, read, subscribe, onRun: run }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
      lineNumber: 129,
      columnNumber: 13
    }),
    minimap || legend ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-mapend", children: [
      minimap ? /* @__PURE__ */ jsxDEV(MiniMap, { pannable: true, zoomable: true, ariaLabel: labels.hubv2_minimap, style: MINIMAP }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 132,
        columnNumber: 32
      }) : null,
      legend ? /* @__PURE__ */ jsxDEV(Legend, { ...legend, place: "map", fold: narrow ? { folded, toggle } : null }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 133,
        columnNumber: 31
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
      lineNumber: 131,
      columnNumber: 17
    }) : null,
    over
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
    lineNumber: 128,
    columnNumber: 9
  });
}, "MapFoot");
var MapFoot_default = MapFoot;
export {
  NARROW,
  MapFoot_default as default
};
//# sourceMappingURL=MapFoot.dev.js.map
