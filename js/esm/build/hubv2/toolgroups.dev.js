var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. How the map is arranged is a menu's
 * (ArrangeButton.tsx), which has what is done to the whole tree too.
 *
 * On a narrow workspace it is three buttons a finger can press, and the area's where there is a mouse: a pinch alone would shut out
 * who has one finger. What else a wide one has is in the view options, or has no room there. In a low window that is not much wider
 * than high it is one line with the current item's toolbar, and goes without the per cent and the overview map for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { arrangeAction, specOf } from "./commands";
import { fill } from "./strings";
const ZOOM = { min: 0.2, max: 1.5 };
const TOOLS_ZOOM = 0.75;
const TOOLS_ZOOM_WIDE = 0.5;
const LOW_PAGE = "(max-height: 30rem)";
const TIGHT = 750;
const isTight = /* @__PURE__ */ __name((low, width) => low && width < TIGHT, "isTight");
const CRAMPED = 330;
const hasFarTools = /* @__PURE__ */ __name((structure, stacked, board) => !(structure && stacked && board), "hasFarTools");
const FAR_ROOM = { coarse: 60, fine: 42 };
const farRoom = /* @__PURE__ */ __name((comes, beside, coarse = true) => {
  if (!comes || beside) {
    return 0;
  }
  return coarse ? FAR_ROOM.coarse : FAR_ROOM.fine;
}, "farRoom");
const toolsZoom = /* @__PURE__ */ __name((stacked, coarse) => stacked || coarse ? TOOLS_ZOOM : TOOLS_ZOOM_WIDE, "toolsZoom");
const toolsAway = /* @__PURE__ */ __name((zoom, stacked, coarse, board = false) => board || zoom < toolsZoom(stacked, coarse), "toolsAway");
const toolbarRoom = /* @__PURE__ */ __name((zoom, stacked, coarse, board = false) => toolsAway(zoom, stacked, coarse, board) ? 0 : (coarse ? 48 : 32) / zoom, "toolbarRoom");
const ARRANGE_LABELS = {
  columns: "hubv2_arrange_columns",
  board: "hubv2_arrange_board",
  network: "hubv2_arrange_network"
};
const arrangeTool = /* @__PURE__ */ __name((labels, { now, usable }, worded) => {
  const [{ icon, turns }, word] = [specOf(arrangeAction(now)), labels[ARRANGE_LABELS[now]]];
  const name = fill(labels.hubv2_arrange_now, word);
  return { id: "arrange", icon, turns, name, tip: name, word: worded ? word : void 0, disabled: !usable, opens: "menu" };
}, "arrangeTool");
const mapTools = /* @__PURE__ */ __name((labels, facts) => {
  const { percent, minimap, area, arrange, relate, worded = false, tight = false, cramped = false, stacked, whole: framed } = facts;
  const zoom = [
    {
      id: "zoomout",
      icon: "fa-minus",
      name: labels.hubv2_zoomout,
      tip: fill(labels.hubv2_zoomtip, labels.hubv2_zoomout),
      disabled: percent <= ZOOM.min * 100
    },
    {
      id: "percent",
      text: `${percent}%`,
      name: fill(labels.hubv2_zoomnow, String(percent)),
      tip: labels.hubv2_zoomreset,
      disabled: false
    },
    {
      id: "zoomin",
      icon: "fa-plus",
      name: labels.hubv2_zoomin,
      tip: fill(labels.hubv2_zoomtip, labels.hubv2_zoomin),
      disabled: percent >= ZOOM.max * 100
    }
  ];
  const picks = area ? [{
    id: "pickarea",
    icon: "fa-object-group",
    name: labels.hubv2_area,
    tip: labels.hubv2_area,
    disabled: !area.usable,
    pressed: area.on
  }] : [];
  const links = relate ? [{
    id: "relate",
    icon: "fa-share-nodes",
    name: labels.hubv2_relate,
    tip: labels.hubv2_relate,
    word: worded && !stacked ? labels.hubv2_relate_short : void 0,
    disabled: !relate.usable,
    pressed: relate.on
  }] : [];
  if (stacked) {
    const name = framed ? labels.hubv2_fitback : labels.hubv2_fitview;
    return [[
      ...zoom.filter(({ id }) => id !== "percent"),
      { id: "fit", icon: framed ? "fa-crosshairs" : "fa-maximize", name, tip: name, disabled: false },
      ...picks,
      ...links
    ]];
  }
  const ways = arrange ? [arrangeTool(labels, arrange, worded)] : [];
  const view = [
    { id: "fit", icon: "fa-maximize", name: labels.hubv2_fitview, tip: labels.hubv2_fitview, disabled: false },
    {
      id: "minimap",
      icon: "fa-map",
      name: labels.hubv2_minimap,
      tip: labels.hubv2_minimap,
      disabled: false,
      pressed: minimap
    },
    ...picks
  ];
  const gone = [...tight || cramped ? ["percent"] : [], ...tight ? ["minimap"] : []];
  return [zoom, view, [...ways, ...links]].map((group) => group.filter(({ id }) => !gone.includes(id))).filter((group) => group.length > 0);
}, "mapTools");
const SIDE = 32;
const LINE_SIDE = 8;
const HEADS = 24;
const fitOptions = /* @__PURE__ */ __name((foot, beside = null, margin = SIDE, head = 0, heads = true) => {
  const { width, cards, over, rtl } = beside ?? { width: 0, cards: 0, over: 0, rtl: false };
  const zoom = Math.max(0, Math.min(1, (width - margin - LINE_SIDE) / Math.max(1, cards + over)));
  const end = `${Math.max(margin, Math.ceil(over * zoom) + LINE_SIDE)}px`;
  const start = `${margin}px`;
  return {
    padding: {
      top: `${margin + (heads ? HEADS : 0) + head}px`,
      right: rtl ? start : end,
      bottom: `${foot + margin}px`,
      left: rtl ? end : start
    },
    maxZoom: 1
  };
}, "fitOptions");
const boundsOf = /* @__PURE__ */ __name((boxes) => boxes.reduce((sum, box) => ({
  // One by one: a map may have thousands, and a call takes only so many arguments.
  left: Math.min(sum.left, box.x),
  top: Math.min(sum.top, box.y),
  right: Math.max(sum.right, box.x + box.width),
  bottom: Math.max(sum.bottom, box.y + box.height)
}), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }), "boundsOf");
const roomRound = /* @__PURE__ */ __name((options) => Object.fromEntries(Object.entries(options.padding).map(([side, value]) => [side, Math.floor(parseFloat(value))])), "roomRound");
const wholeView = /* @__PURE__ */ __name((boxes, map, options) => {
  const [width, height] = [Math.round(map.width), Math.round(map.height)];
  const [all, pad] = [boundsOf(boxes), roomRound(options)];
  const zoom = Math.min(options.maxZoom ?? ZOOM.max, Math.max(ZOOM.min, Math.min(
    (width - pad.left - pad.right) / (all.right - all.left),
    (height - pad.top - pad.bottom) / (all.bottom - all.top)
  )));
  const x = width / 2 - (all.left + all.right) / 2 * zoom;
  const y = height / 2 - (all.top + all.bottom) / 2 * zoom;
  const near = {
    left: Math.min(0, Math.floor(all.left * zoom + x) - pad.left),
    top: Math.min(0, Math.floor(all.top * zoom + y) - pad.top),
    right: Math.min(0, Math.floor(width - all.right * zoom - x) - pad.right),
    bottom: Math.min(0, Math.floor(height - all.bottom * zoom - y) - pad.bottom)
  };
  return { x: x - near.left + near.right, y: y - near.top + near.bottom, zoom };
}, "wholeView");
const beginningView = /* @__PURE__ */ __name((boxes, map, options, rtl) => {
  const view = wholeView(boxes, map, options);
  const [all, pad] = [boundsOf(boxes), roomRound(options)];
  const wide = (all.right - all.left) * view.zoom > map.width - pad.left - pad.right + 1;
  const tall = (all.bottom - all.top) * view.zoom > map.height - pad.top - pad.bottom + 1;
  if (!wide && !tall) {
    return null;
  }
  const start = rtl ? map.width - pad.right - all.right * view.zoom : pad.left - all.left * view.zoom;
  return { x: wide ? start : view.x, y: tall ? pad.top - all.top * view.zoom : view.y, zoom: view.zoom };
}, "beginningView");
export {
  ARRANGE_LABELS,
  CRAMPED,
  LOW_PAGE,
  TIGHT,
  TOOLS_ZOOM,
  TOOLS_ZOOM_WIDE,
  ZOOM,
  beginningView,
  farRoom,
  fitOptions,
  hasFarTools,
  isTight,
  mapTools,
  toolbarRoom,
  toolsAway,
  toolsZoom,
  wholeView
};
//# sourceMappingURL=toolgroups.dev.js.map
