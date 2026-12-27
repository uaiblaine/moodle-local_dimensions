var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. What acts on the tree is here only while the
 * tree, whose head has the same buttons, is not drawn.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
const ZOOM = { min: 0.2, max: 1.5 };
const mapTools = /* @__PURE__ */ __name((labels, facts) => {
  const { percent, minimap, area, alone, expand, collapse } = facts;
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
    ...area ? [{
      id: "pickarea",
      icon: "fa-object-group",
      name: labels.hubv2_area,
      tip: labels.hubv2_area,
      disabled: !area.usable,
      pressed: area.on
    }] : []
  ];
  return [zoom, view, whole].filter((group) => group.length > 0);
}, "mapTools");
const SIDE = 32;
const LINE_SIDE = 8;
const fitOptions = /* @__PURE__ */ __name((foot, beside = null) => {
  const zoom = beside ? Math.max(0, Math.min(1, (beside.width - SIDE - LINE_SIDE) / Math.max(1, beside.cards + beside.over))) : 0;
  const end = `${Math.max(SIDE, Math.ceil((beside?.over ?? 0) * zoom) + LINE_SIDE)}px`;
  const start = `${SIDE}px`;
  return {
    padding: { top: "56px", right: beside?.rtl ? start : end, bottom: `${foot + SIDE}px`, left: beside?.rtl ? end : start },
    maxZoom: 1
  };
}, "fitOptions");
export {
  ZOOM,
  fitOptions,
  mapTools
};
//# sourceMappingURL=toolgroups.dev.js.map
