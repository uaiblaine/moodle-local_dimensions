var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker or a lens's list, and what is selected is then not described. A name pressed
 * in the list leaves a trail: the panel describes that competency, with the way back to the list. What the person selects
 * anywhere else ends both.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a trail, a move in progress. It is
 * hidden again after, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const PLAIN = { filling: null, trail: null };
const afterSelection = /* @__PURE__ */ __name((content, led) => {
  if (!led) {
    return PLAIN;
  }
  return content.filling === "list" ? { filling: null, trail: content.trail } : content;
}, "afterSelection");
const withoutList = /* @__PURE__ */ __name((content) => content.filling === "checker" ? content : PLAIN, "withoutList");
const panelDrawn = /* @__PURE__ */ __name(({ stacked, hidden, moving, filling, trail }) => stacked || !hidden || moving || filling !== null || trail !== null, "panelDrawn");
const showsSelection = /* @__PURE__ */ __name((facts) => panelDrawn(facts) && facts.filling === null, "showsSelection");
let kept = null;
const keptView = /* @__PURE__ */ __name(() => kept ?? { folds: [], list: null, minimap: false, measure: "courses", expanded: false }, "keptView");
const keepView = /* @__PURE__ */ __name((view) => {
  kept = view;
}, "keepView");
const toggleFold = /* @__PURE__ */ __name((folds, key) => folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key], "toggleFold");
export {
  PLAIN,
  afterSelection,
  keepView,
  keptView,
  panelDrawn,
  showsSelection,
  toggleFold,
  withoutList
};
//# sourceMappingURL=panelstate.dev.js.map
