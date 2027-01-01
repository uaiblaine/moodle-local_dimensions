var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Who has the Escape pressed in the workspace: the first of its uses that is there to be had.
 *
 * Expanded, the workspace gives the page back on one. So everything else that ends on an Escape is asked first, and asked before
 * anybody acts on the key: the one that ends a mode would otherwise find nothing more to end, and take the page as well.
 *
 * Pure: Jest pins the order without a DOM.
 *
 * @module     local_dimensions/hubv2/escape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const USES = ["layer", "field", "line", "first", "mode", "area", "picks", "branch", "expanded"];
const escapeUse = /* @__PURE__ */ __name((facts) => USES.find((use) => facts[use]) ?? null, "escapeUse");
export {
  escapeUse
};
//# sourceMappingURL=escape.dev.js.map
