var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The cards as React Flow takes them, from the graph's: once it measured one, or in a large map before that, with its size told. A
 * card is as large as its box, so that is what is told: the same card is another size as the map is arranged in another way, and
 * would have the old one until it is measured again.
 *
 * Of a large map the library makes only the cards in sight. One it has no measure of it makes all the same, to measure it: 2,000
 * cards that would each be there once. So each is told its size, which is its box's, and where its lines end, which is what the
 * library measures besides. Those that stay whatever is in sight (keepdrawn.ts) are said to be dragged: the library makes a card
 * that is, wherever it stands, and reads that in no other place the hub uses. It is a detail of the version that ships with the
 * plugin, which hub_workspace_contract_test.php looks for in its file. They are said to be on a small map as well: as one more
 * card makes it a large one the library chooses at once, by the cards it was told of before that.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapnodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isNamedFar, withEnter } from "./graph";
import { isMany } from "./mapsize";
const DEEP = 4;
const isAlike = /* @__PURE__ */ __name((one, other, deep = DEEP) => {
  if (Object.is(one, other)) {
    return true;
  }
  if (deep === 0 || typeof one !== "object" || typeof other !== "object" || one === null || other === null) {
    return false;
  }
  const [had, has] = [one, other];
  const keys = Object.keys(had);
  return keys.length === Object.keys(has).length && keys.every((key) => key in has && isAlike(had[key], has[key], deep - 1));
}, "isAlike");
const sameNodes = /* @__PURE__ */ __name((nodes, before) => {
  const had = new Map(before.map((node) => [node.id, node]));
  const now = nodes.map((node) => {
    const was = had.get(node.id);
    return was && isAlike(was, node) ? was : node;
  });
  return now.length === before.length && now.every((node, at) => node === before[at]) ? before : now;
}, "sameNodes");
const HANDLE = { size: 1, off: 0.5 };
const handlesOf = /* @__PURE__ */ __name(({ width = 0, height = 0, data }, rtl) => {
  const at = { y: height / 2 - HANDLE.off, width: HANDLE.size, height: HANDLE.size };
  const left = { ...at, position: "left", x: 0 - HANDLE.off };
  const right = { ...at, position: "right", x: width - HANDLE.off };
  const target = { ...rtl ? right : left, type: "target" };
  return data.kind === "more" ? [target] : [target, { ...rtl ? left : right, type: "source" }];
}, "handlesOf");
const sizedNodes = /* @__PURE__ */ __name((nodes, measured, rtl) => isMany(nodes.length) ? nodes.map((node) => ({ ...node, measured: { width: node.width, height: node.height }, handles: handlesOf(node, rtl) })) : nodes.map((node) => measured[node.id] ? { ...node, measured: {
  width: node.width ?? measured[node.id].width,
  height: node.height ?? measured[node.id].height
} } : node), "sizedNodes");
const FAR = "local-dimensions-hubv2-nodefar";
const farNodes = /* @__PURE__ */ __name((nodes, step) => step === "blocks" ? nodes.map((node) => isNamedFar(node.data) ? { ...node, className: FAR } : node) : nodes, "farNodes");
const toldNodes = /* @__PURE__ */ __name((nodes, { stop, standing, kept, fingers }) => nodes.map((node) => {
  const held = fingers.get(node.id);
  const stays = kept.has(node.id) ? { ...node, dragging: true, data: held ? { ...node.data, held } : node.data } : node;
  return node.id === stop ? {
    ...withEnter(stays),
    domAttributes: { ...stays.domAttributes, tabIndex: 0 },
    data: standing ? { ...stays.data, standing } : stays.data
  } : stays;
}), "toldNodes");
export {
  farNodes,
  sameNodes,
  sizedNodes,
  toldNodes
};
//# sourceMappingURL=mapnodes.dev.js.map
