var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The lazily loaded tree the canvas draws: which competencies are known, which branches are loaded
 * and which are open.
 *
 * Pure and immutable: every function returns a new tree and leaves its argument alone, so React
 * state holds it as it is and Jest reads it without a DOM. A branch is the loaded part of a
 * parent's direct children, in the server's sort order, with the parent's total beside it: fewer
 * ids than the total means more pages to load. A page that was asked for and never came is noted beside the branches and
 * makes none: a branch says what is known of a parent's children, and whoever finds one asks nothing more.
 *
 * @module     local_dimensions/hubv2/tree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const ROOT = 0;
const copy = /* @__PURE__ */ __name((tree) => ({
  nodes: { ...tree.nodes },
  branches: { ...tree.branches },
  expanded: [...tree.expanded],
  failed: tree.failed
}), "copy");
const forgive = /* @__PURE__ */ __name((tree, id) => {
  tree.failed = tree.failed.filter((parent) => parent !== id);
}, "forgive");
const pruneBelow = /* @__PURE__ */ __name((tree, id) => {
  forgive(tree, id);
  const branch = tree.branches[id];
  if (!branch) {
    return;
  }
  branch.ids.forEach((child) => {
    pruneBelow(tree, child);
    delete tree.nodes[child];
    tree.expanded = tree.expanded.filter((open) => open !== child);
  });
  delete tree.branches[id];
}, "pruneBelow");
const createTree = /* @__PURE__ */ __name((roots) => insertChildren({ nodes: {}, branches: {}, expanded: [], failed: [] }, ROOT, roots), "createTree");
const newerOf = /* @__PURE__ */ __name((known, item) => known && known.parentid === item.parentid && (known.readat ?? 0) > (item.readat ?? 0) ? known : item, "newerOf");
const insertChildren = /* @__PURE__ */ __name((tree, parentid, page, append = false) => {
  const next = copy(tree);
  forgive(next, parentid);
  const incoming = page.items.map((item) => item.id);
  const had = next.branches[parentid];
  const previous = had?.ids ?? [];
  if (!append) {
    previous.filter((id) => !incoming.includes(id)).forEach((gone) => {
      pruneBelow(next, gone);
      delete next.nodes[gone];
      next.expanded = next.expanded.filter((open) => open !== gone);
    });
  }
  const kept = append ? previous.filter((id) => !incoming.includes(id)) : [];
  next.branches[parentid] = { ids: [...kept, ...incoming], total: page.total, ...append && had?.stale ? { stale: true } : {} };
  page.items.forEach((item) => {
    next.nodes[item.id] = newerOf(next.nodes[item.id], item);
  });
  return next;
}, "insertChildren");
const joinPage = /* @__PURE__ */ __name((tree, parent, page, from) => {
  const there = hasBranch(tree, parent);
  return parent !== ROOT && !tree.nodes[parent] || there === (from === 0) ? tree : insertChildren(tree, parent, page, there);
}, "joinPage");
const isExpanded = /* @__PURE__ */ __name((tree, id) => id === ROOT || tree.expanded.includes(id), "isExpanded");
const hasBranch = /* @__PURE__ */ __name((tree, id) => tree.branches[id] !== void 0, "hasBranch");
const failBranch = /* @__PURE__ */ __name((tree, id) => {
  if (id !== ROOT && !tree.nodes[id]?.haschildren) {
    return tree;
  }
  const next = copy(setExpanded(tree, id, true));
  forgive(next, id);
  next.failed = [...next.failed, id];
  return next;
}, "failBranch");
const childrenOf = /* @__PURE__ */ __name((tree, id) => tree.branches[id]?.total ?? tree.nodes[id]?.childcount ?? null, "childrenOf");
const unreadOf = /* @__PURE__ */ __name((tree, id) => Math.max(0, (childrenOf(tree, id) ?? 0) - (tree.branches[id]?.ids.length ?? 0)), "unreadOf");
const knownCount = /* @__PURE__ */ __name((tree) => [ROOT, ...Object.keys(tree.nodes).map(Number)].reduce((sum, id) => sum + (childrenOf(tree, id) ?? 0), 0), "knownCount");
const branchCount = /* @__PURE__ */ __name((tree, id) => {
  const branch = tree.branches[id];
  if (!tree.nodes[id] || (branch ? branch.ids.length < branch.total : tree.nodes[id].haschildren)) {
    return null;
  }
  return (branch?.ids ?? []).reduce((sum, child) => {
    const below = sum === null ? null : branchCount(tree, child);
    return sum === null || below === null ? null : sum + below;
  }, 1);
}, "branchCount");
const countOn = /* @__PURE__ */ __name((tree, only, count) => only === null ? count : branchCount(tree, only), "countOn");
const setExpanded = /* @__PURE__ */ __name((tree, id, open) => {
  if (id === ROOT || isExpanded(tree, id) === open) {
    return tree;
  }
  const next = copy(tree);
  next.expanded = open ? [...next.expanded, id] : next.expanded.filter((other) => other !== id);
  if (!open) {
    forgive(next, id);
  }
  return next;
}, "setExpanded");
const replaceNode = /* @__PURE__ */ __name((tree, node) => {
  const next = copy(tree);
  next.nodes[node.id] = node;
  if (!node.haschildren) {
    pruneBelow(next, node.id);
    next.expanded = next.expanded.filter((open) => open !== node.id);
  }
  return next;
}, "replaceNode");
const isBranchOld = /* @__PURE__ */ __name((tree, fresh) => {
  const branch = tree.branches[fresh.id];
  return branch !== void 0 && fresh.childcount !== void 0 && (branch.stale === true || fresh.childcount !== branch.total);
}, "isBranchOld");
const putFresh = /* @__PURE__ */ __name((tree, fresh) => {
  const next = replaceNode(tree, fresh);
  const branch = next.branches[fresh.id];
  return branch && isBranchOld(tree, fresh) ? { ...next, branches: {
    ...next.branches,
    [fresh.id]: { ...branch, total: fresh.childcount ?? branch.total, stale: true }
  } } : next;
}, "putFresh");
const forgetBranch = /* @__PURE__ */ __name((tree, id) => {
  const next = copy(tree);
  pruneBelow(next, id);
  next.expanded = next.expanded.filter((open) => open !== id);
  return next;
}, "forgetBranch");
const settleMove = /* @__PURE__ */ __name((tree, placed) => {
  const { node, pathids, parents, branches } = placed;
  const left = branches.filter((branch) => branch.parent !== node.parentid).map(({ parent, page }) => ({ parent, page: { ...page, items: page.items.filter((item) => item.id !== node.id) } }));
  const fresh = [...parents, node].reduce((current, item) => replaceNode(current, item), tree);
  const settled = [...left, ...branches.filter((branch) => branch.parent === node.parentid)].filter(({ parent, page }) => page.items.length > 0 || hasBranch(fresh, parent)).reduce((current, { parent, page }) => insertChildren(current, parent, page), fresh);
  return expandPath(settled, pathids.filter((id) => hasBranch(settled, id)));
}, "settleMove");
const removeNode = /* @__PURE__ */ __name((tree, id) => {
  const node = tree.nodes[id];
  if (!node) {
    return tree;
  }
  const next = copy(tree);
  pruneBelow(next, id);
  delete next.nodes[id];
  next.expanded = next.expanded.filter((open) => open !== id);
  const branch = next.branches[node.parentid];
  if (branch) {
    next.branches[node.parentid] = {
      ...branch,
      ids: branch.ids.filter((other) => other !== id),
      total: Math.max(0, branch.total - 1)
    };
  }
  return next;
}, "removeNode");
const followMove = /* @__PURE__ */ __name((tree, node) => {
  const { id, parentid } = node;
  const known = tree.nodes[id];
  if (!known || known.parentid === parentid) {
    return tree;
  }
  const next = removeNode(tree, id);
  const branch = next.branches[parentid];
  if (branch) {
    next.branches[parentid] = { ...branch, ids: [...branch.ids, id], total: branch.total + 1 };
    next.nodes[id] = node;
  }
  return next;
}, "followMove");
const ancestors = /* @__PURE__ */ __name((tree, id) => {
  const chain = [];
  let parent = tree.nodes[id]?.parentid ?? ROOT;
  while (parent !== ROOT && tree.nodes[parent] && !chain.includes(parent)) {
    chain.unshift(parent);
    parent = tree.nodes[parent].parentid;
  }
  return chain;
}, "ancestors");
const isWithin = /* @__PURE__ */ __name((tree, id, ancestorid) => id === ancestorid || ancestors(tree, id).includes(ancestorid), "isWithin");
const neighbourOf = /* @__PURE__ */ __name((tree, id, going = []) => {
  const parent = tree.nodes[id]?.parentid ?? ROOT;
  const siblings = tree.branches[parent]?.ids ?? [];
  const at = siblings.indexOf(id);
  if (at < 0) {
    return parent;
  }
  return [...siblings.slice(at + 1), ...siblings.slice(0, at).reverse()].find((other) => !going.includes(other)) ?? parent;
}, "neighbourOf");
const missingBranches = /* @__PURE__ */ __name((tree, pathids) => [ROOT, ...pathids].filter((id) => !hasBranch(tree, id)), "missingBranches");
const expandPath = /* @__PURE__ */ __name((tree, pathids) => pathids.reduce((current, id) => setExpanded(current, id, true), tree), "expandPath");
const branchHas = /* @__PURE__ */ __name((tree, parentid, id) => tree.branches[parentid]?.ids.includes(id) ?? false, "branchHas");
const NO_LOSS = /* @__PURE__ */ new Set();
const visibleItems = /* @__PURE__ */ __name((tree, { from = ROOT, all = false, lost = NO_LOSS } = {}) => {
  const items = [];
  const walk = /* @__PURE__ */ __name((parent, depth) => {
    const branch = tree.branches[parent];
    const failed = tree.failed.includes(parent) || lost.has(parent);
    if (!all && parent !== from && !isExpanded(tree, parent)) {
      return;
    }
    if (!branch) {
      if (failed) {
        items.push({ kind: "more", parent, depth, remaining: 0, failed });
      }
      return;
    }
    branch.ids.forEach((id) => {
      if (!tree.nodes[id]) {
        return;
      }
      items.push({ kind: "competency", id, parent, depth });
      walk(id, depth + 1);
    });
    if (branch.ids.length < branch.total || failed && branch.stale) {
      items.push({ kind: "more", parent, depth, remaining: Math.max(0, branch.total - branch.ids.length), failed });
    }
  }, "walk");
  walk(from, from === ROOT ? 1 : ancestors(tree, from).length + 2);
  return items;
}, "visibleItems");
const openParents = /* @__PURE__ */ __name((items) => new Set(items.map(({ parent }) => parent)), "openParents");
export {
  ROOT,
  ancestors,
  branchCount,
  branchHas,
  childrenOf,
  countOn,
  createTree,
  expandPath,
  failBranch,
  followMove,
  forgetBranch,
  hasBranch,
  insertChildren,
  isBranchOld,
  isExpanded,
  isWithin,
  joinPage,
  knownCount,
  missingBranches,
  neighbourOf,
  openParents,
  putFresh,
  removeNode,
  replaceNode,
  setExpanded,
  settleMove,
  unreadOf,
  visibleItems
};
//# sourceMappingURL=tree.dev.js.map
