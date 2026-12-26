var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How much the workspace's bar says: the steps by which its words give way, and which of them it stands at.
 *
 * The bar is one line, and the words of two languages, a long name or a lens change what it needs. So nothing is worked out
 * from a width: the bar is drawn at each step in turn until its parts fit (usebarfit.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/barfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const STEPS = [
  // Everything is said.
  "whole",
  // The words of the lens and of the check.
  "tools",
  // Those of the views, and of a hidden structure.
  "views",
  // The context's name.
  "context",
  // The search's field, for which a button stands.
  "search"
];
const BAR_TIP = "local-dimensions-tip local-dimensions-tip-bottom";
const SEARCH_STEP = STEPS.indexOf("search");
const firstFit = /* @__PURE__ */ __name((fits) => {
  const step = STEPS.findIndex((name, index) => fits(index));
  return step < 0 ? STEPS.length - 1 : step;
}, "firstFit");
export {
  BAR_TIP,
  SEARCH_STEP,
  STEPS,
  firstFit
};
//# sourceMappingURL=barfit.dev.js.map
