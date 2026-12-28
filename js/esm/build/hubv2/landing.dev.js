var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The tree as a move leaves it, with whoever is still wanted below the one that moved.
 *
 * The branch a competency left forgets what was known below it (tree.settleMove()), since its depth, and so its taxonomy, changed.
 * One of those may be chosen for another parent by then, or wait for its own move: forgotten, it has no name, no place and no
 * parent to tell. So the branches down to it are read before anything is drawn, and it goes along in one change.
 *
 * @module     local_dimensions/hubv2/landing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ancestors, expandPath, insertChildren, settleMove } from "./tree";
const missingIn = /* @__PURE__ */ __name((chain, read) => {
  for (let index = 0; index + 1 < chain.length; index++) {
    const known = read.get(chain[index]);
    if (!known?.page.items.some((item) => item.id === chain[index + 1])) {
      return known?.whole ? null : chain[index];
    }
  }
  return null;
}, "missingIn");
const landing = /* @__PURE__ */ __name(async (treeNow, placed, wanted, browse) => {
  const { id } = placed.node;
  const read = /* @__PURE__ */ new Map();
  for (; ; ) {
    const before = treeNow();
    const settled = settleMove(before, placed);
    const chains = Object.keys(before.nodes).map(Number).filter((other) => other !== id && !settled.nodes[other] && wanted(other)).map((other) => [...ancestors(before, other), other]).filter((chain) => chain.includes(id)).map((chain) => chain.slice(chain.indexOf(id)));
    const next = chains.map((chain) => missingIn(chain, read)).find((parent) => parent !== null) ?? null;
    if (next === null) {
      const tree = chains.reduce((current, chain) => expandPath(chain.slice(0, -1).reduce((filled, parent) => {
        const known = read.get(parent);
        return known && filled.nodes[parent] ? insertChildren(filled, parent, known.page) : filled;
      }, current), chain.slice(0, -1)), settled);
      return { tree, lost: chains.map((chain) => chain[chain.length - 1]).filter((other) => !tree.nodes[other]) };
    }
    const items = read.get(next)?.page.items ?? [];
    try {
      const page = await browse(next, items.length);
      const all = [...items, ...page.items];
      read.set(next, { page: { items: all, total: page.total }, whole: page.items.length === 0 || all.length >= page.total });
    } catch {
      read.set(next, { page: { items, total: items.length }, whole: true });
    }
  }
}, "landing");
export {
  landing
};
//# sourceMappingURL=landing.dev.js.map
