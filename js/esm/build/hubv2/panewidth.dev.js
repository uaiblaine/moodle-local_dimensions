var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How a pane's divider changes its width: the keys, a drag, and the bounds of both. The outline (outlinewidth.ts) and the
 * panel (panelwidth.ts) each bring their own size; the divider that sizes them is one component (Splitter.tsx).
 *
 * A pane at the start of the page widens with the right arrow and one at its end with the left, and both mirror in a page
 * written right to left. The arrows move a step, Home and End go to the limits.
 *
 * A pane may have a second, softer bound, past which its neighbour would lose something (its rows' toolbar): the arrow
 * that widens and the drag stop there, and End goes past it. A pane already wider than that keeps its width, and never
 * jumps back to the bound.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const upperBound = /* @__PURE__ */ __name(({ minimum, maximum, room }) => Math.max(minimum, room > 0 ? Math.min(maximum, Math.floor(room)) : maximum), "upperBound");
const clampWidth = /* @__PURE__ */ __name((bounds, width) => {
  const value = Number.isFinite(width) ? width : bounds.initial;
  return Math.round(Math.min(Math.max(value, bounds.minimum), upperBound(bounds)));
}, "clampWidth");
const softly = /* @__PURE__ */ __name((bounds, width, from) => clampWidth(bounds, bounds.soft === void 0 ? width : Math.min(width, Math.max(bounds.soft, from))), "softly");
const firstWidth = /* @__PURE__ */ __name((bounds) => softly(bounds, bounds.initial, bounds.minimum), "firstWidth");
const keyWidth = /* @__PURE__ */ __name((bounds, way, key, width) => {
  const grow = way.side === "start" === way.rtl ? "ArrowLeft" : "ArrowRight";
  switch (key) {
    case "ArrowLeft":
    case "ArrowRight":
      return softly(bounds, width + (key === grow ? bounds.step : -bounds.step), width);
    case "Home":
      return bounds.minimum;
    case "End":
      return upperBound(bounds);
    default:
      return null;
  }
}, "keyWidth");
const dragWidth = /* @__PURE__ */ __name((bounds, way, grab, x) => {
  const travel = way.side === "start" === way.rtl ? grab.x - x : x - grab.x;
  return softly(bounds, grab.width + travel, grab.width);
}, "dragWidth");
export {
  clampWidth,
  dragWidth,
  firstWidth,
  keyWidth,
  upperBound
};
//# sourceMappingURL=panewidth.dev.js.map
