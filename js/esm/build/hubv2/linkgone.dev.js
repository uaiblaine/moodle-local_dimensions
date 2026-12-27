var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The competency an address names, met once: core draws the tab again as the page opens, and "Refresh" draws it from the same
 * pane, whose data goes on naming it.
 *
 * What the page knows of it is this module's, since each drawing is another workspace: one that was not here is told once, and one
 * that was here is not told to be missing once somebody has deleted it.
 *
 * @module     local_dimensions/hubv2/linkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { rememberSelection, withCompetency } from "./deeplink";
const met = /* @__PURE__ */ new Set();
const meetLink = /* @__PURE__ */ __name((id) => {
  met.add(id);
}, "meetLink");
const dropLink = /* @__PURE__ */ __name((pane) => {
  const id = Number(pane?.dataset.competencyid) || 0;
  if (!pane || id === 0) {
    return false;
  }
  pane.dataset.competencyid = "0";
  if (window.location.href === withCompetency(window.location.href, id)) {
    rememberSelection(null);
  }
  const told = met.has(id);
  met.add(id);
  return !told;
}, "dropLink");
export {
  dropLink,
  meetLink
};
//# sourceMappingURL=linkgone.dev.js.map
