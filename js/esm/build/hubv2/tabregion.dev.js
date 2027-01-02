var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The tab a workspace is drawn in, which the page marks and the workspace asks for: the Competencies tab's region or the Learning
 * plans tab's.
 *
 * @module     local_dimensions/hubv2/tabregion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const TAB_REGION = '[data-region="structure"], [data-region="plans"]';
const ownRegion = /* @__PURE__ */ __name((within) => `[data-region="${within?.closest(TAB_REGION)?.getAttribute("data-region") ?? "structure"}"]`, "ownRegion");
export {
  TAB_REGION,
  ownRegion
};
//# sourceMappingURL=tabregion.dev.js.map
