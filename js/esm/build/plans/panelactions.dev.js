var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the panel asks of the workspace, of the workspace's own parts.
 *
 * @module     local_dimensions/plans/panelactions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { toggleFold } from "../hubv2/panelstate";
const panelActionsOf = /* @__PURE__ */ __name(({ template, uses, panes, folds, keep, layers, plans }) => ({
  template,
  retryUsage: uses.retry,
  /**
   * Hide the panel.
   *
   * @returns {void}
   */
  hide: /* @__PURE__ */ __name(() => panes.hide("button"), "hide"),
  /**
   * Open a section, or fold it.
   *
   * @param {string} key The section.
   * @returns {void}
   */
  fold: /* @__PURE__ */ __name((key) => keep({ folds: toggleFold(folds, key) }), "fold"),
  /**
   * Open a list of uses, or close it.
   *
   * @param {string|null} next Of which kind, null to close it.
   * @returns {void}
   */
  list: /* @__PURE__ */ __name((next) => keep({ list: next }), "list"),
  /**
   * Open the window of the uses.
   *
   * @param {string} of On which kind.
   * @returns {void}
   */
  window: /* @__PURE__ */ __name((of) => layers.open({ kind: "usage", of }), "window"),
  /**
   * Describe the template again.
   *
   * @returns {void}
   */
  about: /* @__PURE__ */ __name(() => plans.describe(null), "about")
}), "panelActionsOf");
export {
  panelActionsOf
};
//# sourceMappingURL=panelactions.dev.js.map
