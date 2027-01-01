var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the map of a narrow workspace, or of a low window, opens: over one column, at a size that can be read. The whole tree would
 * be a third of its size there, or a fifth, and tell nobody where they are.
 *
 * The column is that of the current competency, or the first level while none is; the lines from its parents are seen before it.
 * Down, it begins at its top, under the headings and with the room of a toolbar over the first card, which a press may give one,
 * and goes on by the least that has the current card in sight with its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/openingview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { branchTarget, underLine } from "./keynav";
import { TOOLS_ZOOM } from "./toolgroups";
const START = 64;
const MARGIN = 16;
const TOOLBAR_RISES = 48;
const ROOMY = 320;
const opensOnColumn = /* @__PURE__ */ __name(({ stacked, low, empty }) => stacked || low || empty, "opensOnColumn");
const openingColumn = /* @__PURE__ */ __name((boxes, root, key) => {
  const from = boxes[root];
  if (!from) {
    return null;
  }
  const all = Object.values(boxes);
  const current = key === null ? null : boxes[key] ?? null;
  const [nearest] = all.map(({ x: x2 }) => x2).filter((x2) => x2 !== from.x).sort((a, b) => Math.abs(a - from.x) - Math.abs(b - from.x));
  const x = current?.x ?? nearest ?? from.x;
  return { top: all.filter((box) => box.x === x).reduce((high, box) => box.y < high.y ? box : high), current };
}, "openingColumn");
const openingView = /* @__PURE__ */ __name(({ top, current }, map, rtl) => {
  const { view, obstacles } = map;
  const zoom = Math.max(TOOLS_ZOOM, Math.min(1, Math.floor((view.width - START - MARGIN) / top.width * 1e3) / 1e3));
  const width = top.width * zoom;
  const start = START + width + MARGIN <= view.width ? START : MARGIN;
  const opened = {
    x: Math.round((rtl ? view.width - start - width : start) - top.x * zoom),
    y: Math.round(underLine(map, MARGIN, top.height * zoom) + (view.height < ROOMY ? 0 : TOOLBAR_RISES) - top.y * zoom),
    zoom
  };
  if (!current) {
    return opened;
  }
  const seen = /* @__PURE__ */ __name((rises) => {
    const over = rises / zoom;
    const box = { ...current, y: current.y - over, height: current.height + over };
    const target = branchTarget(box, [], opened, view, obstacles, rtl);
    return target ? { ...opened, y: Math.round(view.height / 2 - target.y * zoom) } : opened;
  }, "seen");
  const roomy = seen(TOOLBAR_RISES);
  const inner = { x: current.x + 1, y: current.y + 1, width: current.width - 2, height: current.height - 2 };
  return branchTarget(inner, [], roomy, view, obstacles, rtl) ? seen(0) : roomy;
}, "openingView");
export {
  openingColumn,
  openingView,
  opensOnColumn
};
//# sourceMappingURL=openingview.dev.js.map
