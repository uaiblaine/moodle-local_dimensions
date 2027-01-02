var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The outline's width in the Both layout, and what of a row's toolbar has room beside its name.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const OUTLINE_WIDTH = { initial: 360, minimum: 200, maximum: 560, step: 24 };
const MAP_RESERVE = 320;
const WHOLE_TOOLBAR = 240;
const ROW_FRAME = 82;
const BAND_FRAME = 10;
const BOX_FRAME = 18;
const NAME_LEAST = 64;
const INDENT = { whole: 1, narrow: 0.625 };
const UNMEASURED = { width: 0, narrow: false, coarse: false };
const STORAGE_KEY = "local_dimensions_hubv2_outline_width";
const outlineBounds = /* @__PURE__ */ __name((panes) => ({ ...OUTLINE_WIDTH, room: Math.max(0, panes - MAP_RESERVE) }), "outlineBounds");
const indentOf = /* @__PURE__ */ __name((level, narrow) => Math.max(0, level - 2) * (narrow ? INDENT.narrow : INDENT.whole), "indentOf");
const toolsWidth = /* @__PURE__ */ __name((tools, coarse) => {
  const button = coarse ? 44 : 28;
  return 6 + { more: button, two: button * 2 + 2, three: button * 3 + 4, all: 112 + button * 3 + 15 }[tools];
}, "toolsWidth");
const nameRoom = /* @__PURE__ */ __name((room, level, tools) => room.width - ROW_FRAME + (room.boxless ? BOX_FRAME : 0) + (level === 1 ? BAND_FRAME : 0) - indentOf(level, room.narrow) * 16 - toolsWidth(tools, room.coarse), "nameRoom");
const rowTools = /* @__PURE__ */ __name((room, level) => {
  if (room.width === 0) {
    return "all";
  }
  const steps = room.stacked ? ["two"] : ["all", "three"];
  return steps.find((tools) => nameRoom(room, level, tools) >= NAME_LEAST && room.width - 16 - toolsWidth(tools, room.coarse) >= room.width / 2) ?? "more";
}, "rowTools");
const takeStoredWidth = /* @__PURE__ */ __name((key = STORAGE_KEY) => {
  try {
    const stored = Number(window.localStorage.getItem(key));
    window.localStorage.removeItem(key);
    return Number.isInteger(stored) && stored >= OUTLINE_WIDTH.minimum && stored <= OUTLINE_WIDTH.maximum ? stored : 0;
  } catch {
    return 0;
  }
}, "takeStoredWidth");
export {
  BAND_FRAME,
  BOX_FRAME,
  MAP_RESERVE,
  NAME_LEAST,
  OUTLINE_WIDTH,
  ROW_FRAME,
  STORAGE_KEY,
  UNMEASURED,
  WHOLE_TOOLBAR,
  indentOf,
  nameRoom,
  outlineBounds,
  rowTools,
  takeStoredWidth,
  toolsWidth
};
//# sourceMappingURL=outlinewidth.dev.js.map
