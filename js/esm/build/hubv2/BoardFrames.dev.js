var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The frames of the board, one round each domain, under all that is drawn on the map.
 *
 * They are drawing alone: who is under whom is said in each card's name. A frame has its domain's colour, where somebody chose one,
 * and else the quiet line of every edge.
 *
 * @module     local_dimensions/hubv2/BoardFrames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo } from "react";
import { EdgeLabelRenderer } from "../../vendor/xyflow/xyflow.js";
import { isHexColour } from "./html";
import { LAYERS } from "./maplayers";
const COLOUR = "--local-dimensions-hubv2-frame";
const BoardFrames = /* @__PURE__ */ __name(({ frames }) => /* @__PURE__ */ jsxDEV(EdgeLabelRenderer, { children: frames.map(({ key, x, y, width, height, colour }) => (
  // The site's colour goes straight into the style, never through the stylesheet: only a hex value passes.
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-boardframe", "data-frame": key, "aria-hidden": "true", style: {
    left: x,
    top: y,
    width,
    height,
    zIndex: LAYERS.frames,
    ...isHexColour(colour) ? { [COLOUR]: colour } : {}
  } }, key, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/BoardFrames.tsx",
    lineNumber: 47,
    columnNumber: 13
  })
)) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/BoardFrames.tsx",
  lineNumber: 44,
  columnNumber: 5
}), "BoardFrames");
var BoardFrames_default = memo(BoardFrames);
export {
  BoardFrames_default as default
};
//# sourceMappingURL=BoardFrames.dev.js.map
