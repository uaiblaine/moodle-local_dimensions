var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace's keyboard, shared by the outline and the map: which item a key moves to, what a
 * map node is called, where a letter typed in the outline jumps, and when the map pans.
 *
 * Each pane is one Tab stop (a roving tabindex): the active item carries tabindex 0, every other
 * one -1, and the arrow keys walk the tree's structure with the keys of the W3C APG Tree View
 * pattern and of core's own core/tree (lib/amd/src/tree.js, handleKeyDown): Right opens a closed
 * parent or moves to its first child, Left closes an open parent or moves to its parent, Up and
 * Down move through the visible items in tree order, Home and End to the first and last, Enter
 * and Space select (a "load more" item loads its page instead). In a right-to-left language Left
 * and Right swap, as core/tree swaps them: the outline is mirrored by the page's direction and the
 * map by its layout (layout.ts mirrorLayout), so the key towards the children is the key that opens.
 *
 * Each pane walks what it draws, the framework first (navOrder() for the outline, mapOrder() for the map): in Columns that is the
 * same. Both say a competency's level as the screen has it over its column (columns.ts), 1 for the first level; the outline's
 * aria-level is one more, since the framework is the root of that tree. On the map alone Page Down and Page Up go from one
 * first-level competency to the next, which is as many Downs away as it has rows on a board. There nothing closes: Right reads what
 * is not read yet, and Left goes to the parent. The network has no parents: its order and its sides are networkview.ts's.
 *
 * Pure: the functions read the tree and return what to do; the workspace does it.
 *
 * @module     local_dimensions/hubv2/keynav
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { FRAMEWORK_ID, competencyKey, competencyOf, moreKey, parentKey } from "./graph";
import { fill, fillCount, fillObject } from "./strings";
import { ROOT, ancestors, isExpanded, openParents, visibleItems } from "./tree";
const WALK_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "];
const FRAMEWORK_STOP = { key: FRAMEWORK_ID, parent: null, kind: "framework", id: ROOT, expandable: true, expanded: true };
const stopOf = /* @__PURE__ */ __name((tree, item) => item.kind === "more" ? { key: moreKey(item.parent), parent: parentKey(item.parent), kind: "more", id: item.parent, expandable: false, expanded: false } : {
  key: competencyKey(item.id),
  parent: parentKey(item.parent),
  kind: "competency",
  id: item.id,
  expandable: !!tree.nodes[item.id]?.haschildren,
  expanded: isExpanded(tree, item.id)
}, "stopOf");
const navOrder = /* @__PURE__ */ __name((tree) => [FRAMEWORK_STOP, ...visibleItems(tree).map((item) => stopOf(tree, item))], "navOrder");
const mapOrder = /* @__PURE__ */ __name((tree, { root, items }, heads) => {
  const only = tree.nodes[competencyOf(root) ?? ROOT];
  const open = heads ? openParents(items) : null;
  const first = only ? {
    key: root,
    parent: null,
    kind: "competency",
    id: only.id,
    expandable: only.haschildren,
    expanded: true,
    stays: true
  } : FRAMEWORK_STOP;
  return [first, ...items.map((item) => {
    const stop = stopOf(tree, item);
    const block = heads && stop.kind === "competency" ? heads.has(stop.key) : stop.parent === root;
    return {
      ...stop,
      ...open && stop.kind === "competency" ? { expanded: open.has(stop.id), stays: true } : {},
      ...block ? { block } : {}
    };
  })];
}, "mapOrder");
const isModified = /* @__PURE__ */ __name((key) => !!(key.altKey || key.ctrlKey || key.metaKey || key.shiftKey), "isModified");
const intoChildren = /* @__PURE__ */ __name((order, index) => {
  const item = order[index];
  if (!item.expandable) {
    return { type: "none" };
  }
  if (!item.expanded) {
    return { type: "expand", id: item.id };
  }
  const next = order[index + 1];
  return next && next.parent === item.key ? { type: "focus", key: next.key } : { type: "none" };
}, "intoChildren");
const towardsRoot = /* @__PURE__ */ __name((item) => {
  if (item.kind === "competency" && item.expandable && item.expanded && !item.stays) {
    return { type: "collapse", id: item.id };
  }
  return item.parent !== null ? { type: "focus", key: item.parent } : { type: "none" };
}, "towardsRoot");
const alongOrder = /* @__PURE__ */ __name((order, index, key) => {
  const targets = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: order.length - 1 };
  if (!(key in targets)) {
    return null;
  }
  const target = order[targets[key]];
  return target ? { type: "focus", key: target.key } : { type: "none" };
}, "alongOrder");
const alongBlocks = /* @__PURE__ */ __name((order, index, key) => {
  if (key !== "PageDown" && key !== "PageUp" || !order.some(({ block }) => block)) {
    return null;
  }
  const target = key === "PageDown" ? order.slice(index + 1).find(({ block }) => block) : order.slice(0, index).reverse().find(({ block }) => block);
  return target ? { type: "focus", key: target.key } : { type: "none" };
}, "alongBlocks");
const keyAction = /* @__PURE__ */ __name((order, current, key, rtl = false) => {
  if (isModified(key) || order.length === 0) {
    return null;
  }
  const index = order.findIndex((item2) => item2.key === current);
  if (index < 0) {
    return WALK_KEYS.includes(key.key) ? { type: "focus", key: order[0].key } : null;
  }
  const item = order[index];
  if (key.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
    return intoChildren(order, index);
  }
  if (key.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
    return towardsRoot(item);
  }
  if (key.key === "Enter" || key.key === " ") {
    return item.kind === "more" ? { type: "loadmore", parent: item.id } : { type: "select", id: item.id };
  }
  return alongBlocks(order, index, key.key) ?? alongOrder(order, index, key.key);
}, "keyAction");
const isTypeAheadKey = /* @__PURE__ */ __name((key) => key.key.length === 1 && key.key !== " " && !key.altKey && !key.ctrlKey && !key.metaKey, "isTypeAheadKey");
const typeAhead = /* @__PURE__ */ __name((names, current, query) => {
  if (query === "" || names.length === 0) {
    return null;
  }
  const lower = query.toLocaleLowerCase();
  const repeated = [...lower].every((character) => character === lower[0]);
  const prefix = repeated ? lower[0] : lower;
  const index = names.findIndex((item) => item.key === current);
  const start = index < 0 ? 0 : index + (repeated ? 1 : 0);
  for (let step = 0; step < names.length; step++) {
    const item = names[(start + step) % names.length];
    if (item.name !== "" && item.name.toLocaleLowerCase().startsWith(prefix)) {
      return item.key;
    }
  }
  return null;
}, "typeAhead");
const entryKey = /* @__PURE__ */ __name((tree, order, selected) => {
  const first = order[0]?.key ?? FRAMEWORK_ID;
  if (selected === null) {
    return first;
  }
  const keys = new Set(order.map((item) => item.key));
  const chain = [...ancestors(tree, selected), selected].reverse();
  return chain.map(competencyKey).find((key) => keys.has(key)) ?? first;
}, "entryKey");
const survivorKey = /* @__PURE__ */ __name((before, after, lost) => {
  const keys = new Set(after.map((item) => item.key));
  const parents = new Map(before.map((item) => [item.key, item.parent]));
  const gone = before.find((item) => item.key === lost && item.kind === "more" && !keys.has(lost));
  const brought = gone && after.find((item) => item.parent === gone.parent && !parents.has(item.key));
  if (brought) {
    return brought.key;
  }
  const related = before.find((item) => item.key === lost)?.beside?.find((other) => keys.has(other));
  if (related !== void 0) {
    return related;
  }
  let key = lost;
  const seen = /* @__PURE__ */ new Set();
  while (key && !seen.has(key)) {
    if (keys.has(key)) {
      return key;
    }
    seen.add(key);
    key = parents.get(key);
  }
  return after[0]?.key ?? FRAMEWORK_ID;
}, "survivorKey");
const placeParts = /* @__PURE__ */ __name((labels, info) => {
  const idnumber = info.idnumber ? [`${labels["core:idnumber"]} ${info.idnumber}`] : [];
  if (info.network) {
    const { domain, where, related, group } = info.network;
    return [...idnumber, domain, where, related, group];
  }
  const children = info.children === null ? [] : [fillCount(labels, "hubv2_children", info.children)];
  return [
    fill(labels.hubv2_a11y_level, String(info.level)),
    fillObject(labels.hubv2_a11y_position, { position: String(info.position), total: String(info.total) }),
    ...idnumber,
    ...info.expandable ? [labels[info.expanded ? "hubv2_a11y_expanded" : "hubv2_a11y_collapsed"], ...children] : []
  ];
}, "placeParts");
const nodeName = /* @__PURE__ */ __name((labels, info) => {
  const parts = [info.name, ...placeParts(labels, info)];
  if (info.rule) {
    parts.push(fill(labels.hubv2_a11y_rule, info.rule));
  }
  parts.push(info.network ? "" : info.related ?? "");
  if (info.relatedto && !info.network) {
    parts.push(fill(labels.hubv2_a11y_related, info.relatedto));
  }
  parts.push(info.picked ?? "", info.lens ?? "", info.findings ?? "");
  return parts.filter((part) => part !== "").join(", ");
}, "nodeName");
const overlaps = /* @__PURE__ */ __name((a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, "overlaps");
const roomTop = /* @__PURE__ */ __name((obstacles, view, margin) => Math.max((view.from ?? 0) + margin, ...obstacles.filter((obstacle) => obstacle.y <= 0 && obstacle.width >= view.width && obstacle.height < view.height / 2).map((strip) => strip.y + strip.height + margin / 2)), "roomTop");
const FOOT_MARGIN = 16;
const UNDER = { most: 12, least: 4 };
const underLine = /* @__PURE__ */ __name(({ view, obstacles, foot = 0, line = 0 }, margin, need) => {
  const roof = roomTop(obstacles, view, margin);
  const spare = (Math.min((view.to ?? view.height) - margin, view.height - foot - FOOT_MARGIN) - line - need) / 2;
  return line === 0 || spare < UNDER.least ? roof : Math.max(roof, line + Math.min(UNDER.most, spare));
}, "underLine");
const isClear = /* @__PURE__ */ __name((box, { view, obstacles, margin }) => box.x >= margin && box.y >= roomTop(obstacles, view, margin) && box.x + box.width <= view.width - margin && box.y + box.height <= (view.to ?? view.height) - margin && !obstacles.some((obstacle) => overlaps(box, obstacle)), "isClear");
const middleTarget = /* @__PURE__ */ __name((node, zoom, view, obstacles, margin = 16, bare = null) => {
  const width = node.width * zoom;
  const height = node.height * zoom;
  const roof = roomTop(obstacles, view, margin);
  const middlex = (view.width - width) / 2;
  const middley = ((view.from ?? 0) + (view.to ?? view.height) - height) / 2;
  const spots = [[middlex, middley], [middlex, roof], [margin, middley], [margin, roof]];
  const spot = spots.find(([x, y]) => isClear({ x, y, width, height }, { view, obstacles, margin }));
  if (!spot && bare) {
    return middleTarget(bare, zoom, view, obstacles, margin);
  }
  const [left, top] = spot ?? [margin, roof];
  return { x: node.x + (view.width / 2 - left) / zoom, y: node.y + (view.height / 2 - top) / zoom };
}, "middleTarget");
const panTarget = /* @__PURE__ */ __name((node, viewport, view, obstacles, margin = 16, bare = null) => {
  const { zoom } = viewport;
  const box = {
    x: node.x * zoom + viewport.x,
    y: node.y * zoom + viewport.y,
    width: node.width * zoom,
    height: node.height * zoom
  };
  return isClear(box, { view, obstacles, margin }) ? null : middleTarget(node, zoom, view, obstacles, margin, bare);
}, "panTarget");
const shifted = /* @__PURE__ */ __name((rect, dx, dy) => ({ ...rect, x: rect.x + dx, y: rect.y + dy }), "shifted");
const onCanvas = /* @__PURE__ */ __name((rect, { x, y, zoom }) => ({ x: rect.x * zoom + x, y: rect.y * zoom + y, width: rect.width * zoom, height: rect.height * zoom }), "onCanvas");
const union = /* @__PURE__ */ __name((a, b) => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
}, "union");
const fitAxis = /* @__PURE__ */ __name((start, size, low, high, keepend) => {
  if (size > high - low) {
    return keepend ? high - (start + size) : low - start;
  }
  if (start < low) {
    return low - start;
  }
  return start + size > high ? high - (start + size) : 0;
}, "fitAxis");
const branchTarget = /* @__PURE__ */ __name((parent, children, viewport, view, obstacles, rtl = false, margin = 16) => {
  const { zoom } = viewport;
  const roof = roomTop(obstacles, view, margin);
  const floor = (view.to ?? view.height) - margin;
  const screen = /* @__PURE__ */ __name((rect) => ({
    x: rect.x * zoom + viewport.x,
    y: rect.y * zoom + viewport.y,
    width: rect.width * zoom,
    height: rect.height * zoom
  }), "screen");
  const middle = /* @__PURE__ */ __name((rect) => rect.y + rect.height / 2, "middle");
  const top = screen(parent);
  const nearest = children.map(screen).sort((a, b) => Math.abs(middle(a) - middle(top)) - Math.abs(middle(b) - middle(top)));
  let box = top;
  nearest.forEach((child) => {
    const grown = union(box, child);
    if (grown.height <= floor - roof) {
      box = grown;
    }
  });
  if (nearest.length > 0) {
    box = union(box, { ...nearest[0], y: box.y, height: box.height });
  }
  if (isClear(box, { view, obstacles, margin })) {
    return null;
  }
  let dx = fitAxis(box.x, box.width, margin, view.width - margin, rtl);
  let dy = fitAxis(box.y, box.height, roof, floor, false);
  obstacles.forEach((obstacle) => {
    const moved = shifted(box, dx, dy);
    if (!overlaps(moved, obstacle)) {
      return;
    }
    const up = obstacle.y - (moved.y + moved.height);
    if (moved.y + up >= roof) {
      dy += up;
      return;
    }
    const left = obstacle.x - (moved.x + moved.width);
    const right = obstacle.x + obstacle.width - moved.x;
    const down = obstacle.y + obstacle.height - moved.y;
    if (moved.x + left >= margin) {
      dx += left;
    } else if (moved.x + moved.width + right <= view.width - margin) {
      dx += right;
    } else if (moved.y + moved.height + down <= floor) {
      dy += down;
    }
  });
  if (dx === 0 && dy === 0) {
    return null;
  }
  return { x: (view.width / 2 - viewport.x - dx) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom };
}, "branchTarget");
const FIRST = 3;
const underTarget = /* @__PURE__ */ __name((parent, children, viewport, view, obstacles) => {
  const { zoom } = viewport;
  const margin = 16;
  const box = onCanvas(parent, viewport);
  const [from, to] = [view.from ?? 0, view.to ?? view.height];
  const [roof, floor] = obstacles.filter(({ x, width }) => x < box.x + box.width && box.x < x + width).reduce(
    ([high, low], { y, height }) => y + height / 2 < (from + to) / 2 ? [Math.max(high, y + height + margin / 2), low] : [high, Math.min(low, y - margin / 2)],
    [roomTop(obstacles, view, margin), to - margin]
  );
  const under = children.filter(({ x, width }) => x < parent.x + parent.width && parent.x < x + width).slice(0, FIRST).map((child) => onCanvas(child, viewport));
  let all = box;
  let inside = true;
  for (const child of under) {
    const grown = union(all, child);
    if (grown.height > floor - roof) {
      break;
    }
    all = grown;
    inside = inside && child.y >= roof && child.y + child.height <= floor;
  }
  if (inside) {
    return null;
  }
  const dy = fitAxis(all.y, all.height, roof, floor, false);
  return { x: (view.width / 2 - viewport.x) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom };
}, "underTarget");
const BLOCK_HEAD = 12;
const blockTarget = /* @__PURE__ */ __name((block, viewport, view, obstacles, rtl = false) => {
  const { zoom } = viewport;
  const box = onCanvas(block, viewport);
  if (isClear(box, { view, obstacles, margin: BLOCK_HEAD })) {
    return null;
  }
  const dx = fitAxis(box.x, box.width, BLOCK_HEAD, view.width - BLOCK_HEAD, rtl);
  const dy = roomTop(obstacles, view, BLOCK_HEAD) - box.y;
  return dx === 0 && Math.abs(dy) < 1 ? null : { x: (view.width / 2 - viewport.x - dx) / zoom, y: (view.height / 2 - viewport.y - dy) / zoom };
}, "blockTarget");
const lostTarget = /* @__PURE__ */ __name((parent, cards, viewport, view, obstacles, rtl = false) => cards.length === 0 ? null : branchTarget(cards[0], [parent], viewport, view, obstacles, !rtl), "lostTarget");
export {
  blockTarget,
  branchTarget,
  entryKey,
  isModified,
  isTypeAheadKey,
  keyAction,
  lostTarget,
  mapOrder,
  middleTarget,
  navOrder,
  nodeName,
  overlaps,
  panTarget,
  roomTop,
  survivorKey,
  typeAhead,
  underLine,
  underTarget
};
//# sourceMappingURL=keynav.dev.js.map
