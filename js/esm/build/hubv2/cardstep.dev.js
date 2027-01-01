var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a zoom leaves of a card: all of it, its name alone at a size that is read, or its colour (Design System D210).
 *
 * The name is as large on the screen at any zoom of its step, so a map of another size gives it more room or less, and never
 * smaller letters. From furthest off only the first level has names, each over its card and what is beside it.
 *
 * What is only another size or another direction of the same parts is the stylesheet's, by the step it divides by
 * (viewportfeed.ZOOM_STEPS), which the canvas has as an attribute (usezoom.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardstep
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { HAIR } from "./viewportfeed";
const WHOLE_FROM = 0.62;
const NAMES_FROM = 0.34;
const stepOf = /* @__PURE__ */ __name((zoom) => {
  const near = zoom + HAIR;
  if (near >= WHOLE_FROM) {
    return "whole";
  }
  return near >= NAMES_FROM ? "names" : "blocks";
}, "stepOf");
const stepAt = /* @__PURE__ */ __name((view) => stepOf(view.zoom), "stepAt");
const opensOnCard = /* @__PURE__ */ __name((step, coarse) => step === "whole" || step === "names" && !coarse, "opensOnCard");
const ROW_OPENS_FROM = { fine: 0.5, coarse: 0.92 };
const opensOnRow = /* @__PURE__ */ __name((zoom, coarse) => zoom + HAIR >= (coarse ? ROW_OPENS_FROM.coarse : ROW_OPENS_FROM.fine), "opensOnRow");
export {
  NAMES_FROM,
  ROW_OPENS_FROM,
  WHOLE_FROM,
  opensOnCard,
  opensOnRow,
  stepAt,
  stepOf
};
//# sourceMappingURL=cardstep.dev.js.map
