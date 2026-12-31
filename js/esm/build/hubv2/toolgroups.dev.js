var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. What acts on the tree is here only while the
 * tree, whose head has the same buttons, is not drawn.
 *
 * On a narrow workspace it is three buttons a finger can press, and the area's where there is a mouse: a pinch alone would shut out
 * who has one finger. What else a wide one has is in the view options, or has no room there.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
const ZOOM = { min: 0.2, max: 1.5 };
const TOOLS_ZOOM = 0.75;
const TOOLS_ZOOM_WIDE = 0.5;
const LOW_PAGE = "(max-height: 30rem)";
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
const mapTools = /* @__PURE__ */ __name((labels, facts) => {
  const { percent, minimap, area, relate, alone, stacked, whole: framed, expand, collapse } = facts;
  const whole = [
    { id: "expandall", icon: "fa-angles-down", name: labels.managecompetencies_expandall, state: expand },
    { id: "collapseall", icon: "fa-angles-up", name: labels.managecompetencies_collapseall, state: collapse }
  ].filter(({ state }) => alone && state !== "hidden").map(({ state, ...tool }) => ({ ...tool, tip: tool.name, disabled: state === "disabled" }));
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
    word: relate.worded && !stacked ? labels.hubv2_relate_short : void 0,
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
  return [zoom, view, whole, links].filter((group) => group.length > 0);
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
export {
  LOW_PAGE,
  TOOLS_ZOOM,
  TOOLS_ZOOM_WIDE,
  ZOOM,
  farRoom,
  fitOptions,
  mapTools,
  toolbarRoom,
  toolsAway,
  toolsZoom
};
//# sourceMappingURL=toolgroups.dev.js.map
