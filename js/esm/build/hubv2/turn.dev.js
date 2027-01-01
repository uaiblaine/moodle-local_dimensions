var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What becomes of the focus, and of what is open, as the workspace turns narrow or wide: the one table.
 *
 * A width that changes takes away panes, buttons and lists, with the focus that was in them, and the browser gives it to the
 * page's body, where no key of the workspace is heard. So each place has the one that stands for it on the other side. What is
 * still drawn keeps the focus, and is not asked about.
 *
 * A list of the bar that lost its button is closed: nothing would hold it, and the workspace would believe that something is open.
 *
 * Pure: Jest pins it without a page.
 *
 * @module     local_dimensions/hubv2/turn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CAPSULE } from "./focusreturn";
const SPOTS = [
  ["sheet", '[data-region="panel-sheet"]'],
  ["peek", '[data-region="peek"]'],
  ["panel", '#local-dimensions-hubv2-panel, [data-region="panel-divider"], [data-action="show-panel"]'],
  ["viewmenu", '[data-action="view-options"], [data-menu="view"]'],
  ["views", ".local-dimensions-central-viewswitch-cell"],
  ["tools", '.local-dimensions-hubv2-ohead, [data-menu="display"], [data-menu="lens"], .local-dimensions-hubv2-bartools, .local-dimensions-hubv2-bar-context, [data-region="context-picker"]'],
  // Its buttons are others on each side, and the one that was pressed last may be on both.
  ["maptools", ".local-dimensions-hubv2-maptools"],
  ["legend", ".local-dimensions-hubv2-legend"],
  // Over the map, over both panes, or at the workspace's foot.
  ["link", `${CAPSULE}, [data-region="link-search"], [data-region="made-list"], [data-region="sim-list"]`],
  // It stands on the map or at its foot, and its list in a layer of its own.
  ["line", '[data-region="line-tools"], [data-region="line-list"]'],
  // The toolbar of an item too, which has fewer buttons on a narrow page, and is at the map's foot there.
  ["pane", ".local-dimensions-hubv2-outline, .local-dimensions-hubv2-canvas, .local-dimensions-hubv2-splitter"]
];
const spotOf = /* @__PURE__ */ __name((element) => SPOTS.find(([, selector]) => element?.closest(selector))?.[0] ?? "other", "spotOf");
const FOOT_BUTTON = '[data-action="see-details"], [data-action="list-picks"], [data-action="end-picking"], [data-action="link-done"]';
const LINK_DONE = '[data-action="link-done"]';
const LINK_SEARCH = '[data-region="link-search"]';
const LINK_FIELD = `${LINK_SEARCH} input`;
const MAP_TOOL = '.local-dimensions-hubv2-maptools [data-tool][tabindex="0"]';
const LINE_TOOL = '[data-region="line-tools"] [data-tool][tabindex="0"]';
const FOCUS = {
  pane: { narrow: "item", wide: "item" },
  link: { narrow: "link", wide: "link" },
  line: { narrow: "line", wide: "line" },
  maptools: { narrow: "maptools", wide: "maptools" },
  legend: { narrow: "legend", wide: "legend" },
  panel: { narrow: "foot", wide: null },
  sheet: { narrow: null, wide: "panel" },
  peek: { narrow: null, wide: "panel" },
  // The tree's three and the bar's are in the view options there.
  tools: { narrow: "view", wide: "tools" },
  viewmenu: { narrow: null, wide: "tools" },
  views: { narrow: "cell", wide: "cell" },
  other: { narrow: null, wide: null }
};
const afterTurn = /* @__PURE__ */ __name((spot, stacked) => FOCUS[spot][stacked ? "narrow" : "wide"], "afterTurn");
const LAYERS = {
  structure: { narrow: "stays", wide: "stays" },
  menu: { narrow: "stays", wide: "stays" },
  // The bar closes it itself once the field is there (Bar.tsx), and the dock its own menu (Dock.tsx).
  search: { narrow: "stays", wide: "stays" },
  dock: { narrow: "stays", wide: "stays" },
  context: { narrow: "view", wide: "context" },
  view: { narrow: "stays", wide: "tools" }
};
const layerAfterTurn = /* @__PURE__ */ __name((layer, stacked) => layer === null ? "stays" : LAYERS[layer][stacked ? "narrow" : "wide"], "layerAfterTurn");
const menuAfterTurn = /* @__PURE__ */ __name((menu) => menu === null || menu.drawn && menu.holds ? null : menu.key, "menuAfterTurn");
const focusFirst = /* @__PURE__ */ __name((places) => {
  places.some((place) => {
    if (typeof place === "function") {
      place();
    } else {
      place?.focus({ preventScroll: true });
    }
    return place && document.activeElement !== null && document.activeElement !== document.body;
  });
}, "focusFirst");
export {
  FOOT_BUTTON,
  LINE_TOOL,
  LINK_DONE,
  LINK_FIELD,
  LINK_SEARCH,
  MAP_TOOL,
  afterTurn,
  focusFirst,
  layerAfterTurn,
  menuAfterTurn,
  spotOf
};
//# sourceMappingURL=turn.dev.js.map
