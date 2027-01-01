var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What of the structure the board reads next.
 *
 * A board says which domain is thin, so it is read a level at a time and never half of one: a level is asked for when all of it
 * fits under the bound with what is read already, and not at all where it does not. How many children each has is known before
 * they are read, so nothing is asked to find out. What does not fit is read a branch at a time, by whoever asks for it on the
 * board.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardreads
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ROOT, ancestors, childrenOf, visibleItems } from "./tree";
const PAGES_A_REQUEST = 25;
const boardStep = /* @__PURE__ */ __name((tree, bound, pagesize, left, from = ROOT) => {
  if (from !== ROOT && !tree.nodes[from]?.haschildren) {
    return { pages: [], held: false };
  }
  const drawn = visibleItems(tree, { from, all: true }).flatMap((item) => item.kind === "competency" ? [item] : []);
  const above = from === ROOT ? 0 : ancestors(tree, from).length + 1;
  const parents = [{ id: from, depth: above }, ...drawn.filter(({ id }) => tree.nodes[id].haschildren)];
  const short = parents.filter(({ id }) => !left.has(id)).map(({ id, depth }) => ({ id, depth, read: tree.branches[id]?.ids.length ?? 0, total: childrenOf(tree, id) })).filter(({ id, read, total }) => tree.branches[id] === void 0 || total !== null && read < total);
  if (short.length === 0) {
    return { pages: [], held: false };
  }
  const next = Math.min(...short.map(({ depth }) => depth));
  const level = short.filter(({ depth }) => depth === next).map((one) => ({ ...one, total: one.total || one.read + pagesize }));
  if (drawn.length + level.reduce((sum, { read, total }) => sum + total - read, 0) > bound) {
    return { pages: [], held: true };
  }
  return {
    pages: level.flatMap(({ id, read, total }) => Array.from(
      { length: Math.ceil((total - read) / pagesize) },
      (nothing, index) => ({ parent: id, from: read + index * pagesize })
    )),
    held: false
  };
}, "boardStep");
export {
  PAGES_A_REQUEST,
  boardStep
};
//# sourceMappingURL=boardreads.dev.js.map
