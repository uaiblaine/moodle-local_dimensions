var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the workspace keeps across a reload of its pane: the branches the viewer opened, the selection and the picks.
 *
 * An edit of the framework (its name, its taxonomies, its scale) and "Refresh" reload the Competencies tab's pane, so the bar,
 * the root node and every competency's taxonomy are the server's again; the workspace is mounted afresh. Before the reload the
 * workspace holds what the viewer had opened, and the new mount takes it back when it shows the same framework, opening the same
 * branches (as many children loaded as before), selecting the same item, picking the same ones, in closed branches too
 * (pickreturn.ts), with the map showing what it did, whatever is saved, and giving the focus back to the item acted on, which the
 * reload took away. Another framework takes nothing.
 *
 * Node-local by nature: it lives in this page's module, for one reload. The tree is pure (tree.ts), so Jest pins
 * what is held without a DOM, and that only a mount takes it with a component that is drawn again.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useState } from "react";
import { keptOf } from "./pickreturn";
import { ROOT, ancestors } from "./tree";
const carriedBranch = /* @__PURE__ */ __name((carry) => carry?.only ?? (carry?.view?.only ? { id: carry.view.only, name: "" } : null), "carriedBranch");
let held = null;
const carryOf = /* @__PURE__ */ __name((frameworkid, tree, selected, pane = null, picked = [], several = false, view) => {
  const expanded = tree.expanded.filter((id) => tree.nodes[id] !== void 0).map((id) => ({ id, pathids: ancestors(tree, id) })).sort((one, other) => one.pathids.length - other.pathids.length);
  const loaded = {};
  Object.entries(tree.branches).forEach(([parent, branch]) => {
    loaded[Number(parent)] = branch.ids.length;
  });
  const alone = view?.only ?? null;
  return {
    frameworkid,
    expanded,
    loaded,
    selected: selected !== null && selected !== ROOT && tree.nodes[selected] ? { id: selected, pathids: ancestors(tree, selected) } : null,
    pane,
    picked: keptOf(tree, picked),
    several,
    ...view ? { view } : {},
    ...alone !== null && tree.nodes[alone] ? { only: { id: alone, pathids: ancestors(tree, alone), name: tree.nodes[alone].shortname } } : {}
  };
}, "carryOf");
const focusIsFree = /* @__PURE__ */ __name((active, workspace) => active === null || active === document.body || active !== workspace && workspace !== null && active.contains(workspace), "focusIsFree");
const hold = /* @__PURE__ */ __name((carry) => {
  held = carry;
}, "hold");
const take = /* @__PURE__ */ __name((frameworkid) => {
  const carry = held;
  held = null;
  return carry && carry.frameworkid === frameworkid ? carry : null;
}, "take");
const useCarried = /* @__PURE__ */ __name((frameworkid) => {
  const [box] = useState(() => ({ current: take(frameworkid) }));
  return box;
}, "useCarried");
export {
  carriedBranch,
  carryOf,
  focusIsFree,
  hold,
  take,
  useCarried
};
//# sourceMappingURL=carry.dev.js.map
