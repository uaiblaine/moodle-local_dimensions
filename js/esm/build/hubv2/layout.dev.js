var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A left-to-right tidy tree: the root at the left, one column per depth.
 *
 * Every leaf takes the next row, in the order given, and every parent sits level with the middle
 * of its first and last child, so subtrees never overlap and siblings keep the server's order. A
 * gap after each top-level subtree that has children keeps the framework's areas apart. In a language
 * written right to left the same tree is mirrored, root at the right ({@see mirrorLayout()}). Pure: no
 * library and no DOM, so Jest pins it.
 *
 * What it answers is a box for each item, its top left corner (which React Flow places nodes by) with its size: whoever asks where
 * a card is reads how large it is from the same box, and adds no size of its own.
 *
 * @module     local_dimensions/hubv2/layout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const CARD = { width: 232, height: 72 };
const GRID = { columnWidth: 300, rowHeight: 100, groupGap: 40 };
const layoutTree = /* @__PURE__ */ __name((items, options = GRID) => {
  const keys = new Set(items.map((item) => item.key));
  const children = {};
  const roots = [];
  items.forEach((item) => {
    if (item.parent === null || !keys.has(item.parent)) {
      roots.push(item.key);
      return;
    }
    (children[item.parent] ??= []).push(item.key);
  });
  const boxes = {};
  let cursor = 0;
  const place = /* @__PURE__ */ __name((key, depth) => {
    const kids = children[key] ?? [];
    if (kids.length === 0) {
      boxes[key] = { x: depth * options.columnWidth, y: cursor, ...CARD };
      cursor += options.rowHeight;
      return;
    }
    kids.forEach((kid) => {
      place(kid, depth + 1);
      if (depth === 0 && (children[kid] ?? []).length > 0) {
        cursor += options.groupGap;
      }
    });
    const first = boxes[kids[0]].y;
    const last = boxes[kids[kids.length - 1]].y;
    boxes[key] = { x: depth * options.columnWidth, y: (first + last) / 2, ...CARD };
  }, "place");
  roots.forEach((root) => place(root, 0));
  return boxes;
}, "layoutTree");
const mirrorLayout = /* @__PURE__ */ __name((boxes) => {
  const mirrored = {};
  Object.entries(boxes).forEach(([key, box]) => {
    mirrored[key] = { ...box, x: CARD.width - box.x - box.width };
  });
  return mirrored;
}, "mirrorLayout");
export {
  CARD,
  GRID,
  layoutTree,
  mirrorLayout
};
//# sourceMappingURL=layout.dev.js.map
