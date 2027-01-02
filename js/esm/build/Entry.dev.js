var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The entry of the bundle (js/esm/bundle.json): the Competencies tab's workspace, or the Learning plans tab's by the prop `app`.
 *
 * One bundle serves both tabs, since the build step makes one. Nothing but this file and the marker knows of it.
 *
 * @module     local_dimensions/Entry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import Hub from "./hubv2/Hub";
import PlansHub from "./plans/PlansHub";
const Entry = /* @__PURE__ */ __name((props) => props.app === "plans" ? /* @__PURE__ */ jsxDEV(PlansHub, { ...props }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/Entry.tsx",
  lineNumber: 39,
  columnNumber: 74
}) : /* @__PURE__ */ jsxDEV(Hub, { ...props }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/Entry.tsx",
  lineNumber: 39,
  columnNumber: 100
}), "Entry");
var Entry_default = Entry;
export {
  Entry_default as default
};
//# sourceMappingURL=Entry.dev.js.map
