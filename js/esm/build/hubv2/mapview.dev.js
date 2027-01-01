var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map shows: how it is arranged, and from which competency down; which items that is; and where somebody is taken who is
 * led to one that has no card there.
 *
 * The map's list is its own and not what the tree has open. In Columns the two are the same. On the board every branch that was
 * read is drawn, whatever the tree beside has open, so nothing closes there and the tree is never opened for it. The map's walk,
 * its cards, its lines and its picking by area all read this list.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { FRAMEWORK_ID, competencyKey, competencyOf } from "./graph";
import { ROOT, visibleItems } from "./tree";
const ARRANGEMENTS = ["columns", "board"];
const isArrangement = /* @__PURE__ */ __name((value) => ARRANGEMENTS.includes(value), "isArrangement");
const mapItems = /* @__PURE__ */ __name((tree, { arrangement, only }, lost) => ({
  root: only === null ? FRAMEWORK_ID : competencyKey(only),
  items: visibleItems(tree, { from: only ?? ROOT, ...arrangement === "board" ? { all: true, lost } : {} })
}), "mapItems");
const hasCard = /* @__PURE__ */ __name(({ root, items }, id) => id === ROOT ? root === FRAMEWORK_ID : competencyOf(root) === id || items.some((item) => item.kind === "competency" && item.id === id), "hasCard");
const WAYS_OUT = [
  /**
   * One branch alone, for the whole structure.
   *
   * @param {object} view What the map shows.
   * @returns {object|null} What it shows then, null where that is so already.
   */
  (view) => view.only === null ? null : { ...view, only: null }
];
const viewFor = /* @__PURE__ */ __name((view, shows) => {
  let now = view;
  while (now !== null && !shows(now)) {
    const from = now;
    now = WAYS_OUT.map((out) => out(from)).find((next) => next !== null) ?? null;
  }
  return now;
}, "viewFor");
export {
  ARRANGEMENTS,
  hasCard,
  isArrangement,
  mapItems,
  viewFor
};
//# sourceMappingURL=mapview.dev.js.map
