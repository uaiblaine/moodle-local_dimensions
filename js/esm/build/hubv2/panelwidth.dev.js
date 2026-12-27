var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The panel's width beside the panes, and when there is no room beside them: the workspace then shows one pane at a time, and the
 * panel is a sheet.
 *
 * What decides is the workspace's own width and never the window's, since the theme's drawers take their part of it. In the
 * Both layout the panel has a softer bound (panewidth.ts): the width at which the outline would be drawn too narrow for its
 * rows' toolbar, or narrower than the viewer made it. Until the viewer gives the panel a width, it opens narrower than its
 * first one where that leaves the outline its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panelwidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { MAP_RESERVE, OUTLINE_WIDTH, WHOLE_TOOLBAR } from "./outlinewidth";
import { firstWidth } from "./panewidth";
const PANEL_WIDTH = { initial: 360, minimum: 280, maximum: 640, step: 24 };
const DIVIDER = 8;
const BOXES_FIT = 330;
const TABLE_FITS = 480;
const STACK_BELOW = PANEL_WIDTH.minimum + DIVIDER + OUTLINE_WIDTH.minimum + DIVIDER + MAP_RESERVE;
const isStacked = /* @__PURE__ */ __name((workspace) => workspace > 0 && workspace < STACK_BELOW, "isStacked");
const panelBounds = /* @__PURE__ */ __name((workspace, layout, outline) => {
  const beside = Math.max(0, workspace - DIVIDER - MAP_RESERVE);
  if (layout !== "both") {
    return { ...PANEL_WIDTH, room: beside };
  }
  const room = Math.max(0, beside - DIVIDER - OUTLINE_WIDTH.minimum);
  return workspace > 0 ? { ...PANEL_WIDTH, room, soft: beside - DIVIDER - Math.min(WHOLE_TOOLBAR, outline) } : { ...PANEL_WIDTH, room };
}, "panelBounds");
const openingWidth = /* @__PURE__ */ __name((workspace, layout, outline) => {
  const bounds = panelBounds(workspace, layout, outline);
  if (layout !== "both" || workspace === 0) {
    return firstWidth(bounds);
  }
  const left = workspace - 2 * DIVIDER - MAP_RESERVE - OUTLINE_WIDTH.initial;
  return firstWidth({ ...bounds, initial: Math.min(PANEL_WIDTH.initial, Math.max(BOXES_FIT, left)) });
}, "openingWidth");
const boxesAsRows = /* @__PURE__ */ __name((width) => width > 0 && width < BOXES_FIT, "boxesAsRows");
const listAsTable = /* @__PURE__ */ __name((width) => width >= TABLE_FITS, "listAsTable");
export {
  DIVIDER,
  PANEL_WIDTH,
  STACK_BELOW,
  boxesAsRows,
  isStacked,
  listAsTable,
  openingWidth,
  panelBounds
};
//# sourceMappingURL=panelwidth.dev.js.map
