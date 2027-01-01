var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Asks what became of the competencies that are marked and not in the tree any more, while a rule is simulated: a mark goes with a
 * competency that is gone for good, whatever took it out of the tree, and stays with one that was only moved (Z9 of S10).
 *
 * Each is asked about once, as it is found missing. One that is still somewhere is asked about again once the branch the server
 * told it in is read whole and does not have it. A question nobody answers changes nothing, and is asked again as the tree changes.
 *
 * @module     local_dimensions/hubv2/useawaymarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { ROOT } from "./tree";
const isAsked = /* @__PURE__ */ __name((tree, told) => {
  if (!told) {
    return told === void 0;
  }
  const branch = tree.branches[told.parent];
  return branch !== void 0 && branch !== told.branch && branch.ids.length >= branch.total;
}, "isAsked");
const NO_MARKS = [];
const useAwayMarks = /* @__PURE__ */ __name((mode, tree, host) => {
  const marks = mode?.marks ?? NO_MARKS;
  const told = useRef(/* @__PURE__ */ new Map());
  const latest = useRef({ tree, host });
  latest.current = { tree, host };
  useEffect(() => {
    const known = told.current;
    const away = marks.filter((id) => !tree.nodes[id]);
    [...known.keys()].filter((id) => !away.includes(id)).forEach((id) => known.delete(id));
    const ask = away.filter((id) => isAsked(tree, known.get(id)));
    if (ask.length === 0) {
      return;
    }
    ask.forEach((id) => known.set(id, null));
    latest.current.host.find(ask).then((paths) => {
      const { tree: now, host: { gone } } = latest.current;
      ask.forEach((id, at) => {
        const path = paths[at];
        if (path && known.has(id)) {
          const parent = path[path.length - 1] ?? ROOT;
          known.set(id, { parent, branch: now.branches[parent] });
        }
      });
      const lost = ask.filter((id, at) => paths[at] === null);
      if (lost.length > 0) {
        gone(lost);
      }
      return null;
    }).catch(() => ask.forEach((id) => known.delete(id)));
  }, [marks, tree]);
}, "useAwayMarks");
export {
  useAwayMarks
};
//# sourceMappingURL=useawaymarks.dev.js.map
