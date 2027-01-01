var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What an item's own toolbar holds, and in which pane the selected item's is pinned (Toolbar.tsx draws it).
 *
 * Hovering a card or a row offers its first two actions and "More", the item's menu; on the selected item they
 * stay, and where there is width (a card, or a row when the tree has the whole workspace) two more join them and
 * the first takes its word. How much of that a row has room for beside its name is decided for each row
 * (outlinewidth.rowTools). On a narrow workspace a row has its first action and "More", the framework's the "+" it always has and
 * "More", and a card its first two, the first with its word. Every action passes through the registry's decision
 * (commands.actionState), so the toolbar offers nothing the menu refuses, a reader none of it, and none is drawn during a move,
 * while the bulk dock acts or while a press picks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/itemtools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { actionState, specOf } from "./commands";
import { drawnPane } from "./focusreturn";
const NODE_TOOLS = ["edit", "addchild"];
const NODE_EXTRAS = ["links", "rule"];
const ROOT_TOOLS = ["fwedit", "addtop"];
const toolbarHome = /* @__PURE__ */ __name((acted, over, selected, panes) => drawnPane(over && over.id === selected && panes[over.pane] ? over.pane : acted, panes), "toolbarHome");
const wanted = /* @__PURE__ */ __name((root, shown, wide, pane) => {
  if (root) {
    const rest = pane === "outline" ? ["addtop"] : [];
    return shown ? ROOT_TOOLS : rest;
  }
  if (!shown) {
    return [];
  }
  return wide ? [...NODE_TOOLS, ...NODE_EXTRAS] : NODE_TOOLS;
}, "wanted");
const primaryOf = /* @__PURE__ */ __name((actions, context, pane) => {
  if (context.node === null && context.empty) {
    return pane === "map" ? "addtop" : null;
  }
  return actions[0].spec.id;
}, "primaryOf");
const isPointed = /* @__PURE__ */ __name(({ hovered, touch, open, selected }) => !selected && (hovered && !touch || open === true), "isPointed");
const itemTools = /* @__PURE__ */ __name((context, ask) => {
  if ((context.picked ?? 0) > 0 || context.several || context.simulating) {
    return null;
  }
  const pinned = ask.selected && ask.home === ask.pane;
  const shown = pinned || isPointed(ask);
  const room = ask.room ?? "all";
  const wide = pinned && room === "all" && (ask.pane === "map" || context.layout === "outline");
  const root = context.node === null;
  const held = wanted(root, shown, wide && !context.stacked, ask.pane);
  const actions = (room === "two" && !root ? held.slice(0, 1) : held).map((id) => ({ spec: specOf(id), state: actionState(id, context) })).filter((view) => view.state !== "hidden");
  if (actions.length === 0) {
    return null;
  }
  if (room === "more" || room === "two" && root) {
    return { actions: actions.filter((view) => view.spec.id === "addtop"), primary: null, replaces: shown };
  }
  return { actions, primary: wide ? primaryOf(actions, context, ask.pane) : null, replaces: shown };
}, "itemTools");
const fewTools = /* @__PURE__ */ __name((tools, opens) => ({ ...tools, actions: tools.actions.slice(0, opens ? 1 : 2) }), "fewTools");
export {
  fewTools,
  itemTools,
  toolbarHome
};
//# sourceMappingURL=itemtools.dev.js.map
