var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The sign of what an item is in a simulation (simmarks.ts): on a card's corner, at a row's end, in the legend, in the list of what
 * follows and in the panel. One shape each, which holds without its colour and in forced ones.
 *
 * It is drawing: what it says is in the item's name or in the words beside it.
 *
 * @module     local_dimensions/hubv2/SimSign
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const SIGNS = {
  marked: "fa fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done",
  byrule: "fa fa-regular fa-circle-check local-dimensions-hubv2-simsign local-dimensions-hubv2-simsign--done",
  stops: "fa fa-regular fa-circle-stop local-dimensions-hubv2-simsign",
  lacks: "fa fa-circle-exclamation local-dimensions-hubv2-simsign",
  open: "fa fa-regular fa-circle local-dimensions-hubv2-simsign"
};
const SimSign = /* @__PURE__ */ __name(({ sign }) => /* @__PURE__ */ jsxDEV("i", { className: SIGNS[sign], "data-sign": sign, "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/SimSign.tsx",
  lineNumber: 45,
  columnNumber: 54
}), "SimSign");
var SimSign_default = SimSign;
export {
  SimSign_default as default
};
//# sourceMappingURL=SimSign.dev.js.map
