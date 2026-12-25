var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the panel is drawn, and what of it stays while the page does: which of its sections and lists are open, and
 * whether a lens shows it although it is hidden.
 *
 * A hidden panel shows itself for as long as something lives only there: the checker, a move in progress, and, for the
 * visit, a lens, whose legend, measure and failure are in it. A lens counts whether it is chosen now or was on when the
 * page opened. Hiding the panel again ends that, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const panelDrawn = /* @__PURE__ */ __name(({ stacked, hidden, checker, moving, lensvisit }) => stacked || !hidden || checker || moving || lensvisit, "panelDrawn");
const showsSelection = /* @__PURE__ */ __name((facts) => panelDrawn(facts) && !facts.checker, "showsSelection");
let kept = null;
const keptView = /* @__PURE__ */ __name((lens) => kept ?? { lensvisit: lens !== "none", folds: [], list: null }, "keptView");
const keepView = /* @__PURE__ */ __name((view) => {
  kept = view;
}, "keepView");
const toggleFold = /* @__PURE__ */ __name((folds, key) => folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key], "toggleFold");
export {
  keepView,
  keptView,
  panelDrawn,
  showsSelection,
  toggleFold
};
//# sourceMappingURL=panelstate.dev.js.map
