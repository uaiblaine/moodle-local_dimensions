var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the appearance window decides of what was chosen in it: what is sent, what each competency has now, what a choice writes
 * over, and the colours that are measured.
 *
 * Only what was changed is sent (bulk.appearancePayload()), so a field nobody touched keeps the value each competency has, one
 * that somebody else gives it meanwhile too. Of one competency, a field that says again what it has is no change either.
 *
 * What is measured is each competency as it would be saved. All of it comes from the tree's own nodes, so nothing is asked of the
 * server.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearancechoice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { APPEARANCE_FIELDS, COLOUR_FIELDS, appearancePayload } from "./bulk";
import { contrastRatio, normalise } from "./contrast";
const KEEP_ALL = Object.fromEntries(APPEARANCE_FIELDS.map((name) => [name, { mode: "keep" }]));
const PART_FIELDS = { background: "bgcolor", text: "textcolor" };
const valueOf = /* @__PURE__ */ __name((node, name) => COLOUR_FIELDS.includes(name) ? normalise(node[name]) : node[name], "valueOf");
const chosenValue = /* @__PURE__ */ __name((name, choice, options) => {
  if (choice.mode === "set") {
    return COLOUR_FIELDS.includes(name) ? normalise(choice.value) || null : options[name][Number(choice.value) - 1] ?? null;
  }
  return choice.mode === "clear" ? "" : null;
}, "chosenValue");
const changesOf = /* @__PURE__ */ __name((choices, node, options) => {
  const entries = appearancePayload(choices);
  return node && entries ? entries.filter(({ name }) => {
    const [value, known] = [chosenValue(name, choices[name], options), valueOf(node, name)];
    return COLOUR_FIELDS.includes(name) ? value?.toLowerCase() !== known.toLowerCase() : value !== known;
  }) : entries;
}, "changesOf");
const nowOf = /* @__PURE__ */ __name((nodes, name) => {
  const counts = /* @__PURE__ */ new Map();
  nodes.forEach((node) => {
    const value = valueOf(node, name);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  });
  const none = counts.get("") ?? 0;
  counts.delete("");
  const values = [...counts].map(([value, count]) => ({ value, count }));
  return { values: values.sort((a, b) => b.count - a.count), none };
}, "nowOf");
const writesOver = /* @__PURE__ */ __name((nodes, name, value) => value === null ? 0 : nodes.filter((node) => {
  const known = valueOf(node, name);
  return known !== "" && known.toLowerCase() !== value.toLowerCase();
}).length, "writesOver");
const measuredOf = /* @__PURE__ */ __name((nodes, given) => {
  const measured = [];
  const unmeasured = [];
  nodes.forEach((node) => {
    const pair = { background: given.background ?? valueOf(node, "bgcolor"), text: given.text ?? valueOf(node, "textcolor") };
    if (pair.background && pair.text) {
      measured.push({ node, pair });
    } else {
      unmeasured.push(node);
    }
  });
  return { measured, unmeasured };
}, "measuredOf");
const orderOf = /* @__PURE__ */ __name((measured) => measured.map(({ node, pair }) => ({ id: node.id, ratio: contrastRatio(pair.background, pair.text) ?? 0 })).sort((a, b) => a.ratio - b.ratio).map(({ id }) => id), "orderOf");
const inOrder = /* @__PURE__ */ __name((measured, order) => {
  const places = new Map(order.map((id, index) => [id, index]));
  return [...measured].sort((a, b) => (places.get(a.node.id) ?? order.length) - (places.get(b.node.id) ?? order.length));
}, "inOrder");
const optionsOfOne = /* @__PURE__ */ __name((options, known, nothing) => [
  { key: "keep", label: known || nothing },
  ...known ? [{ key: "clear", label: nothing }] : [],
  ...options.map((label, index) => ({ key: `o${index + 1}`, label })).filter(({ label }) => label !== known)
], "optionsOfOne");
export {
  KEEP_ALL,
  PART_FIELDS,
  changesOf,
  chosenValue,
  inOrder,
  measuredOf,
  nowOf,
  optionsOfOne,
  orderOf,
  valueOf,
  writesOver
};
//# sourceMappingURL=appearancechoice.dev.js.map
