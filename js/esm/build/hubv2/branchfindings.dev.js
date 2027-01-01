var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The walk of the findings while one branch stands alone on the map: those of the branch first, in their order, and then the next
 * of the others, which leads out of it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchfindings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { stepFinding } from "./findings";
import { ROOT, ancestors, isWithin } from "./tree";
const isInBranch = /* @__PURE__ */ __name((tree, { competencyid: id, branchid }, only, pathOf) => {
  if (id === ROOT) {
    return false;
  }
  if (tree.nodes[id]) {
    return isWithin(tree, id, only);
  }
  const first = ancestors(tree, only)[0] ?? only;
  if (branchid !== first) {
    return false;
  }
  return only === first ? true : pathOf(id)?.includes(only) ?? null;
}, "isInBranch");
const stepInBranch = /* @__PURE__ */ __name((count, place, forward, inside) => {
  const next = stepFinding(count, place, forward);
  if (next === null || inside.size === 0 || inside.size === count) {
    return next;
  }
  const way = Array.from({ length: count }, (nothing, step) => (next + (forward ? step : count - step)) % count);
  if (place === null || !place.on || !inside.has(place.at)) {
    return way.find((at) => inside.has(at)) ?? next;
  }
  const ahead = way.filter((at) => forward ? at > place.at : at < place.at);
  return ahead.find((at) => inside.has(at)) ?? way.find((at) => !inside.has(at)) ?? next;
}, "stepInBranch");
export {
  isInBranch,
  stepInBranch
};
//# sourceMappingURL=branchfindings.dev.js.map
