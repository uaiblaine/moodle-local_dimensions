var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The outline's width in the Both layout, and the width under which its rows shrink their toolbar.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const OUTLINE_WIDTH = { initial: 264, minimum: 200, maximum: 560, step: 24 };
const MAP_RESERVE = 320;
const WHOLE_TOOLBAR = OUTLINE_WIDTH.initial - OUTLINE_WIDTH.step;
const COARSE_EXTRA = 72;
const STORAGE_KEY = "local_dimensions_hubv2_outline_width";
const outlineBounds = /* @__PURE__ */ __name((panes) => ({ ...OUTLINE_WIDTH, room: Math.max(0, panes - MAP_RESERVE) }), "outlineBounds");
const isNarrow = /* @__PURE__ */ __name((width, coarse) => width > 0 && Math.round(width) < WHOLE_TOOLBAR + (coarse ? COARSE_EXTRA : 0), "isNarrow");
const takeStoredWidth = /* @__PURE__ */ __name(() => {
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY));
    window.localStorage.removeItem(STORAGE_KEY);
    return Number.isInteger(stored) && stored >= OUTLINE_WIDTH.minimum && stored <= OUTLINE_WIDTH.maximum ? stored : 0;
  } catch {
    return 0;
  }
}, "takeStoredWidth");
export {
  MAP_RESERVE,
  OUTLINE_WIDTH,
  STORAGE_KEY,
  WHOLE_TOOLBAR,
  isNarrow,
  outlineBounds,
  takeStoredWidth
};
//# sourceMappingURL=outlinewidth.dev.js.map
