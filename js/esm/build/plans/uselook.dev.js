var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the stylesheet is told of the workspace: what it is, by its classes, and the sizes that only the script knows.
 *
 * @module     local_dimensions/plans/uselook
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { FLOATS_PROPERTY, useFloats } from "../hubv2/usefloats";
import { useSiteBar } from "../hubv2/useview";
const PROPERTIES = {
  list: "--local-dimensions-hubv2-outline-width",
  panel: "--local-dimensions-hubv2-panel-width",
  message: "--local-dimensions-hubv2-messagefoot",
  foot: "--local-dimensions-hubv2-coverroom",
  sitebar: "--local-dimensions-hubv2-sitebar"
};
const classesOf = /* @__PURE__ */ __name(({ stacked, expanded, turned, whole }) => [
  "local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans",
  stacked ? "local-dimensions-hubv2-stacked" : "",
  expanded ? "local-dimensions-hubv2-expanded" : "",
  turned ? "local-dimensions-plans-turned" : "",
  whole ? "local-dimensions-plans-whole" : ""
].filter((name) => name !== "").join(" "), "classesOf");
const useLook = /* @__PURE__ */ __name((host) => {
  const { root, width, rtl, stacked, expanded, panes, footroom } = host;
  const sitebar = useSiteBar(stacked, expanded, width);
  const floats = useFloats(root, stacked, width, rtl);
  return {
    className: classesOf(host),
    style: {
      [PROPERTIES.list]: `${panes.outline.width}px`,
      [PROPERTIES.panel]: `${panes.panel.width}px`,
      [PROPERTIES.message]: `calc(0.5rem + ${footroom}px)`,
      [PROPERTIES.foot]: `${footroom}px`,
      [PROPERTIES.sitebar]: `${sitebar}px`,
      [FLOATS_PROPERTY]: `${floats}px`
    }
  };
}, "useLook");
export {
  useLook
};
//# sourceMappingURL=uselook.dev.js.map
