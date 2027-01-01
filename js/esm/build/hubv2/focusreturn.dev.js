var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where the focus goes when one of the workspace's layers closes (a node's menu, the palette, "Move to"),
 * so it never falls to the page's body.
 *
 * A layer opened on an item (a row or a node, by a key, a right click or its toolbar) gives the focus back
 * to that item, in its pane, which owns the Tab stop: the toolbar is out of the Tab order and may be gone by
 * then. A layer opened by another layer that has since closed (the palette or a menu running "Move to") gives
 * it to the selected item of the pane that last had the focus, or of the pane still drawn.
 *
 * What comes with an answer (a move that ended) takes the focus only where it left it: a person who went on to the search or
 * the panel meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/focusreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isTextField } from "./gestures";
const PLACES = [
  ["toast", '[data-region="move-toast"]'],
  ["tree", ".local-dimensions-hubv2-tree"],
  ["map", ".local-dimensions-hubv2-canvas"]
];
const CAPSULE = '[data-region="link-capsule"], [data-region="sim-capsule"]';
const LIST = `[data-region="line-list"], [data-region="made-list"], ${CAPSULE}, [data-region="link-search"], [data-region="sim-list"]`;
const drawnPane = /* @__PURE__ */ __name((wanted, panes) => {
  if (wanted && panes[wanted]) {
    return wanted;
  }
  if (panes.outline) {
    return "outline";
  }
  return panes.map ? "map" : null;
}, "drawnPane");
const focusReturn = /* @__PURE__ */ __name((origin, lastpane, panes) => {
  const pane = drawnPane(origin.kind === "item" ? origin.pane : lastpane, panes);
  return pane ? { kind: "item", pane } : { kind: "none" };
}, "focusReturn");
const focusPlace = /* @__PURE__ */ __name((active, workspace) => {
  if (active === null || active === document.body) {
    return "nothing";
  }
  if (isTextField(active)) {
    return "field";
  }
  if (active.closest(LIST) !== null) {
    return "list";
  }
  const place = workspace?.contains(active) ? PLACES.find(([, selector]) => active.closest(selector) !== null) : void 0;
  return place ? place[0] : "elsewhere";
}, "focusPlace");
const mayTakeFocus = /* @__PURE__ */ __name((active, workspace) => !["field", "list", "elsewhere"].includes(focusPlace(active, workspace)), "mayTakeFocus");
const stayedPut = /* @__PURE__ */ __name((had, active) => active === had || active === null || active === document.body || had?.isConnected === false, "stayedPut");
const textOf = /* @__PURE__ */ __name((element) => element?.value ?? "", "textOf");
const askedFrom = /* @__PURE__ */ __name((active) => ({ had: active, text: textOf(active) }), "askedFrom");
const stillAt = /* @__PURE__ */ __name(({ had, text }, active) => active !== null && active === had && textOf(active) === text, "stillAt");
const mayLand = /* @__PURE__ */ __name(({ had, sheet }, active, handed = null) => sheet === null ? stayedPut(had, active) || handed !== null && handed.from === had && handed.to === active : active === null || active === document.body || sheet.contains(active), "mayLand");
export {
  CAPSULE,
  askedFrom,
  drawnPane,
  focusPlace,
  focusReturn,
  mayLand,
  mayTakeFocus,
  stayedPut,
  stillAt
};
//# sourceMappingURL=focusreturn.dev.js.map
