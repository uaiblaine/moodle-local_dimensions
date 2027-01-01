var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The board: every domain a column of its own, in a frame, with all that is below it under its card as rows.
 *
 * Domains stand in one line up to eight, and in more of about three to one from there on, by their number alone, so that no branch
 * that is read sends one to another line. A domain of many rows flows in columns inside its frame, which then widens, and those
 * after it move aside; nothing else moves a domain. Where the structure has one domain the columns are its competencies, and its
 * own card stands beside the structure's; with nothing below those, they are the rows of its one frame.
 *
 * In a language written right to left all of it is mirrored about the structure's card, as the columns are (layout.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardlayout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CARD, mirrorLayout } from "./layout";
const BOARD = {
  column: 296,
  pad: 14,
  headgap: 32,
  row: 48,
  gap: 6,
  indent: 18,
  deepest: 4,
  lines: 60,
  sub: 244,
  flow: 25,
  least: 12,
  above: 108
};
const ONE_LINE = 8;
const flowed = /* @__PURE__ */ __name((rows, most) => {
  const columns = [];
  rows.forEach((row) => {
    const last = columns[columns.length - 1];
    if (last && last.length < most) {
      last.push(row);
      return;
    }
    let stays = last?.length ?? 0;
    for (let next = row; stays > 1 && last[stays - 1].depth < next.depth; stays--) {
      next = last[stays - 1];
    }
    columns.push([...last?.splice(stays) ?? [], row]);
  });
  return columns;
}, "flowed");
const columnsUnder = /* @__PURE__ */ __name((items, parent) => {
  const columns = [];
  items.forEach((item) => {
    if (item.parent === parent) {
      columns.push({ head: item, framed: item.kind === "competency", rows: [] });
    } else {
      columns[columns.length - 1]?.rows.push(item);
    }
  });
  return columns;
}, "columnsUnder");
const boardLayout = /* @__PURE__ */ __name((root, items, rtl = false, top = null) => {
  const flat = top !== null && items.length > 0 && items.every((item) => item.parent === root && !item.haschildren);
  const domains = flat ? [{ head: { ...top, parent: "", kind: "competency", haschildren: true }, framed: true, rows: items }] : columnsUnder(items, root);
  const [first] = domains;
  const alone = domains.length === 1 && first.rows.length > 0;
  const parted = top === null && alone && first.rows.some((row) => row.parent === first.head.key && row.haschildren);
  const columns = parted ? columnsUnder(first.rows, first.head.key) : domains;
  const boxes = { [root]: { x: 0, y: -BOARD.above, ...CARD } };
  const frames = [];
  const rows = /* @__PURE__ */ new Set();
  if (parted) {
    boxes[first.head.key] = { x: BOARD.column, y: -BOARD.above, ...CARD };
  }
  const perline = columns.length <= ONE_LINE ? columns.length : Math.ceil(Math.sqrt(3 * columns.length));
  let [x, y, tall] = [0, 0, 0];
  columns.forEach(({ head, framed, rows: below }, index) => {
    if (index > 0 && index % perline === 0) {
      [x, y, tall] = [0, y + tall + BOARD.lines, 0];
    }
    const parts = flowed(below, alone && !parted ? Math.max(BOARD.least, Math.ceil(Math.sqrt(2 * below.length))) : BOARD.flow);
    const level = head.depth + 1;
    boxes[head.key] = { x, y, ...CARD };
    parts.forEach((part, across) => part.forEach((row, down) => {
      const inset = Math.min(row.depth - level, BOARD.deepest) * BOARD.indent;
      rows.add(row.key);
      boxes[row.key] = {
        x: x + across * BOARD.sub + inset,
        y: y + CARD.height + BOARD.headgap + down * (BOARD.row + BOARD.gap),
        width: CARD.width - inset,
        height: BOARD.row
      };
    }));
    const longest = Math.max(0, ...parts.map((part) => part.length));
    const wide = CARD.width + Math.max(0, parts.length - 1) * BOARD.sub;
    const height = CARD.height + (longest > 0 ? BOARD.headgap + longest * (BOARD.row + BOARD.gap) - BOARD.gap : 0);
    if (framed) {
      frames.push({
        key: head.key,
        x: x - BOARD.pad,
        y: y - BOARD.pad,
        width: wide + 2 * BOARD.pad,
        height: height + 2 * BOARD.pad
      });
    }
    tall = Math.max(tall, height + 2 * BOARD.pad);
    x += wide + BOARD.column - CARD.width;
  });
  const mirrored = rtl ? mirrorLayout(Object.fromEntries(frames.map((frame) => [frame.key, frame]))) : null;
  return {
    boxes: rtl ? mirrorLayout(boxes) : boxes,
    frames: mirrored ? frames.map((frame) => ({ ...frame, x: mirrored[frame.key].x })) : frames,
    heads: new Set(frames.map(({ key }) => key)),
    rows,
    onedomain: parted ? first.head.key : null
  };
}, "boardLayout");
export {
  BOARD,
  boardLayout
};
//# sourceMappingURL=boardlayout.dev.js.map
