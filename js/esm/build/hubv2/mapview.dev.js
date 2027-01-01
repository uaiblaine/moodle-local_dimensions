var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map shows: how it is arranged, and from which competency down; which items that is; and where somebody is taken who is
 * led to one that has no card there.
 *
 * The map's list is its own and not what the tree has open. In Columns the two are the same. On the board every branch that was
 * read is drawn, whatever the tree beside has open, so nothing closes there and the tree is never opened for it. The map's walk,
 * its cards, its lines and its picking by area all read this list.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { FRAMEWORK_ID, competencyKey, competencyOf } from "./graph";
import { ROOT, ancestors, visibleItems } from "./tree";
const ARRANGEMENTS = ["columns", "board"];
const isArrangement = /* @__PURE__ */ __name((value) => ARRANGEMENTS.includes(value), "isArrangement");
const mapItems = /* @__PURE__ */ __name((tree, { arrangement, only }, lost) => ({
  root: only === null ? FRAMEWORK_ID : competencyKey(only),
  items: visibleItems(tree, {
    from: only ?? ROOT,
    ...arrangement === "board" ? { all: true, lost } : {},
    // A branch alone is open by itself, so what was lost of it has its place there too, whatever the tree has open.
    ...only !== null && arrangement !== "board" && lost?.has(only) ? { lost: /* @__PURE__ */ new Set([only]) } : {}
  })
}), "mapItems");
const hasCard = /* @__PURE__ */ __name(({ root, items }, id) => id === ROOT ? root === FRAMEWORK_ID : competencyOf(root) === id || items.some((item) => item.kind === "competency" && item.id === id), "hasCard");
const shapeOf = /* @__PURE__ */ __name(({ arrangement, only }) => only === null ? arrangement : `${arrangement}:${only}`, "shapeOf");
const topLevel = /* @__PURE__ */ __name((tree, only) => only === null ? 0 : ancestors(tree, only).length + 1, "topLevel");
const viewFor = /* @__PURE__ */ __name((view, target, { kept, shows }) => {
  const [network, alone] = [view.arrangement === "network", view.only !== null];
  const round = network && view.centre !== void 0 ? { ...view, centre: target } : view;
  const ways = [
    [true, { view, why: [] }],
    [round !== view, { view: round, why: [] }],
    [alone, { view: { ...round, only: null }, why: ["branch"] }],
    [network, { view: { arrangement: kept, only: view.only }, why: ["network"] }],
    [network && alone, { view: { arrangement: kept, only: null }, why: ["branch", "network"] }]
  ];
  return ways.find(([there, led]) => there && shows(led.view))?.[1] ?? null;
}, "viewFor");
export {
  ARRANGEMENTS,
  hasCard,
  isArrangement,
  mapItems,
  shapeOf,
  topLevel,
  viewFor
};
//# sourceMappingURL=mapview.dev.js.map
