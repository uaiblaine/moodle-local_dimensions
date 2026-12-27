var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The picks brought back: after the tab was drawn again, or by the command that picks the last set again.
 *
 * What is kept of a set is each competency with its path, and how many children of each parent on it were loaded. A competency in
 * a branch the tree has not read is found by reading that branch, which stays closed: up to PARENTS_MAX of them, since each is a
 * request. One that is not where it was may have been moved by somebody: the server is asked, and only what it no longer has is
 * told to be gone.
 *
 * The last set let go in each structure lives in this page's module, for as long as the page does.
 *
 * @module     local_dimensions/hubv2/pickreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { ROOT, ancestors } from "./tree";
const PARENTS_MAX = 20;
const FIND_BATCH = 50;
const keptOf = /* @__PURE__ */ __name((tree, ids) => {
  const placed = ids.filter((id) => tree.nodes[id] !== void 0).map((id) => ({ id, pathids: ancestors(tree, id) }));
  const loaded = {};
  placed.forEach(({ pathids }) => [ROOT, ...pathids].forEach((parent) => {
    loaded[parent] = tree.branches[parent]?.ids.length ?? 0;
  }));
  return { placed, loaded };
}, "keptOf");
const lastsets = /* @__PURE__ */ new Map();
const remember = /* @__PURE__ */ __name((frameworkid, kept) => {
  if (kept.placed.length > 0) {
    lastsets.set(frameworkid, kept);
  }
}, "remember");
const lastSet = /* @__PURE__ */ __name((frameworkid) => lastsets.get(frameworkid) ?? null, "lastSet");
const forget = /* @__PURE__ */ __name((frameworkid) => {
  lastsets.delete(frameworkid);
}, "forget");
const bring = /* @__PURE__ */ __name(async ({ placed, loaded }, host) => {
  const read = /* @__PURE__ */ new Set();
  const failed = /* @__PURE__ */ new Map();
  let left = 0;
  const readPath = /* @__PURE__ */ __name(async (pathids) => {
    const missing = [ROOT, ...pathids].filter((parent) => !read.has(parent) && host.loaded(parent) < Math.max(1, loaded[parent] ?? 1));
    if (read.size + missing.length > PARENTS_MAX) {
      return false;
    }
    for (const parent of missing) {
      if (parent !== ROOT && !host.has(parent)) {
        break;
      }
      read.add(parent);
      await host.read(parent, Math.max(1, loaded[parent] ?? 1)).catch((error) => failed.set(parent, error));
    }
    return true;
  }, "readPath");
  const elsewhere = [];
  for (const { id, pathids } of placed) {
    if (!host.has(id) && !await readPath(pathids)) {
      left++;
    } else if (!host.has(id) && ![ROOT, ...pathids].some((parent) => failed.has(parent))) {
      elsewhere.push(id);
    }
  }
  let gone = 0;
  for (let start = 0; start < elsewhere.length; start += FIND_BATCH) {
    const batch = elsewhere.slice(start, start + FIND_BATCH);
    const paths = await host.find(batch);
    for (const [index, id] of batch.entries()) {
      const path = paths[index];
      if (path === null) {
        gone++;
      } else if (!await readPath(path)) {
        left++;
      } else {
        await host.reach(path.at(-1) ?? ROOT, id);
        gone += host.has(id) ? 0 : 1;
      }
    }
  }
  if (failed.size > 0) {
    throw [...failed.values()][0];
  }
  return { back: placed.map(({ id }) => id).filter(host.has), gone, left };
}, "bring");
export {
  PARENTS_MAX,
  bring,
  forget,
  keptOf,
  lastSet,
  remember
};
//# sourceMappingURL=pickreturn.dev.js.map
