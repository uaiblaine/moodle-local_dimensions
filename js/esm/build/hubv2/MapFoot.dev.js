var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit one
 * line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the legend
 * is folded, and it and the overview map are not both open: opening one closes the other. On a narrow workspace there is no
 * overview map, the legend is folded whatever the map's width, and over the map's toolbar stands the current card's while the cards
 * are too small to carry it (toolgroups.toolsAway()); on a wide one it stands beside that toolbar, and over it only where both do
 * not fit one line. In a low window they always share one, for which both give up what they can do without (toolgroups.isTight()).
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
import MapNote from "./MapNote";
import MapTools from "./MapTools";
import { fewTools } from "./itemtools";
import { Toolbar } from "./Toolbar";
import { CRAMPED, isTight } from "./toolgroups";
import { useScantMap } from "./useframing";
import { useRoom } from "./useroom";
import { useWords } from "./usewords";
const MINIMAP = { width: 140, height: 96 };
const NARROW = 400;
const NO_TOOLS = { actions: [], primary: null, replaces: false };
const useNarrow = /* @__PURE__ */ __name((foot, low) => {
  const [narrow, setNarrow] = useState(false);
  const [tight, setTight] = useState(false);
  const [cramped, setCramped] = useState(false);
  useLayoutEffect(() => {
    const box = foot.current?.parentElement;
    if (!box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => {
      setNarrow(box.clientWidth < NARROW);
      setTight(isTight(low, box.clientWidth));
      setCramped(box.clientWidth < CRAMPED);
    }, "measure");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [foot, low]);
  return { narrow, tight, cramped };
}, "useNarrow");
const foldsIn = /* @__PURE__ */ __name(({ folds = false, pressing = false }, shallow) => folds || pressing && shallow, "foldsIn");
const MapFoot = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    rtl,
    facts,
    read,
    subscribe,
    isWhole,
    onRun,
    arrange,
    onMinimap,
    far = null,
    line = null,
    note = null,
    legend,
    onRoom,
    low = false
  } = props;
  const { stacked = false } = facts;
  const box = useRef(null);
  const { cramped, ...room } = useNarrow(box, low);
  const worded = useWords(box, low, facts.arrange?.now ?? "");
  const shallow = useScantMap(box);
  const folds = foldsIn(props, shallow);
  const narrow = [room.narrow, stacked, folds].includes(true);
  const { tight } = room;
  const scant = shallow && facts.arrange?.now === "network";
  const minimap = props.minimap && !stacked && !tight;
  const tools = far?.tools ?? NO_TOOLS;
  const [opened, setOpened] = useState(false);
  useRoom(box, onRoom);
  useLayoutEffect(() => {
    if (folds) {
      setOpened(false);
    }
  }, [folds]);
  const folded = !opened;
  const toggle = /* @__PURE__ */ __name(() => {
    setOpened(folded);
    if (folded && minimap) {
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
    /* @__PURE__ */ jsxDEV(
      MapTools,
      {
        labels,
        rtl,
        facts: { ...facts, minimap, worded, tight, cramped },
        read,
        subscribe,
        isWhole,
        onRun: run,
        arrange
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 191,
        columnNumber: 13
      }
    ),
    line,
    far && !line ? /* @__PURE__ */ jsxDEV("div", { className: tight ? "local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight" : "local-dimensions-hubv2-fartools", children: /* @__PURE__ */ jsxDEV(
      Toolbar,
      {
        labels,
        name: far.name,
        tools: tight ? fewTools(tools, !!far.opens) : tools,
        row: false,
        menuopen: far.menuopen,
        rtl,
        onPress: far.onPress,
        opens: far.opens,
        menu: far.tools !== null
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 198,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
      lineNumber: 196,
      columnNumber: 17
    }) : null,
    note ? /* @__PURE__ */ jsxDEV(MapNote, { note, gives: (room.narrow || low) && (far !== null || !!line), scant }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
      lineNumber: 202,
      columnNumber: 21
    }) : null,
    minimap || legend ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-mapend", children: [
      minimap ? /* @__PURE__ */ jsxDEV(MiniMap, { pannable: true, zoomable: true, ariaLabel: labels.hubv2_minimap, style: MINIMAP }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 205,
        columnNumber: 32
      }) : null,
      legend ? /* @__PURE__ */ jsxDEV(Legend, { ...legend, place: "map", fold: narrow ? { folded, toggle } : null }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
        lineNumber: 206,
        columnNumber: 31
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
      lineNumber: 204,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/MapFoot.tsx",
    lineNumber: 190,
    columnNumber: 9
  });
}, "MapFoot");
var MapFoot_default = MapFoot;
export {
  NARROW,
  MapFoot_default as default
};
//# sourceMappingURL=MapFoot.dev.js.map
