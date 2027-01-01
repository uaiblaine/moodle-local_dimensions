var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The relations' lines while there are too many for each to be an element: one path for all of them, under the lines that keep
 * their own look (relationlines.ts says which) and over the tree's. Those that lead to what is not drawn are a second one, since
 * they are fainter.
 *
 * A press on one is found by its place, as on any other, so nothing is lost with the elements.
 *
 * @module     local_dimensions/hubv2/LineCrowd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo } from "react";
import { EdgeLabelRenderer } from "../../vendor/xyflow/xyflow.js";
import { LAYERS } from "./maplayers";
const PLACE = { zIndex: LAYERS.crowd };
const LineCrowd = /* @__PURE__ */ __name(({ drawn, away }) => /* @__PURE__ */ jsxDEV(EdgeLabelRenderer, { children: /* @__PURE__ */ jsxDEV("svg", { className: "local-dimensions-hubv2-linecrowd", style: PLACE, "data-region": "line-crowd", "aria-hidden": "true", children: [
  drawn ? /* @__PURE__ */ jsxDEV("path", { d: drawn }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineCrowd.tsx",
    lineNumber: 46,
    columnNumber: 22
  }) : null,
  away ? /* @__PURE__ */ jsxDEV("path", { className: "local-dimensions-hubv2-linecrowd-away", d: away }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineCrowd.tsx",
    lineNumber: 47,
    columnNumber: 21
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LineCrowd.tsx",
  lineNumber: 45,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LineCrowd.tsx",
  lineNumber: 44,
  columnNumber: 5
}), "LineCrowd");
var LineCrowd_default = memo(LineCrowd);
export {
  LineCrowd_default as default
};
//# sourceMappingURL=LineCrowd.dev.js.map
