var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The rectangle of picking by area, over the map, with how many cards it touches beside it. It says nothing to assistive
 * technology: whoever draws it sees it, and the dock's count tells what was picked.
 *
 * @module     local_dimensions/hubv2/AreaLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect } from "react";
const AreaLayer = /* @__PURE__ */ __name(({ layerRef, place, count }) => {
  useLayoutEffect(place, [place]);
  return /* @__PURE__ */ jsxDEV("div", { ref: layerRef, className: "local-dimensions-hubv2-area", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-areacount", children: count }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AreaLayer.tsx",
    lineNumber: 45,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/AreaLayer.tsx",
    lineNumber: 44,
    columnNumber: 9
  });
}, "AreaLayer");
var AreaLayer_default = AreaLayer;
export {
  AreaLayer_default as default
};
//# sourceMappingURL=AreaLayer.dev.js.map
