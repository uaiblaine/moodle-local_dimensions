var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The competency the page's address names and that is not here, told by whichever of the two the page draws: the workspace over a
 * structure, or the hub with none (linkgone.ts says that it is told once, and that the pane and the address forget it).
 *
 * @module     local_dimensions/hubv2/uselinkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect } from "react";
import { load, notifyError } from "./amd";
import { dropLink } from "./linkgone";
const tellGone = /* @__PURE__ */ __name((labels) => {
  load("local_dimensions/central/toast").then((toast) => toast.add(labels.hubv2_reveal_gone, { type: "warning" })).catch(notifyError);
}, "tellGone");
const useLinkGone = /* @__PURE__ */ __name((root, gone, labels) => {
  useEffect(() => {
    if (gone && dropLink(root.current?.closest("[data-tab-content]") ?? null)) {
      tellGone(labels);
    }
  }, [root, gone, labels]);
}, "useLinkGone");
export {
  tellGone,
  useLinkGone
};
//# sourceMappingURL=uselinkgone.dev.js.map
